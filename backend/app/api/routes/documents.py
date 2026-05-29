"""Documents API endpoints for file upload and processing"""
import asyncio
import json
import uuid
import logging
from typing import Optional
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException, BackgroundTasks, Request
from fastapi.responses import StreamingResponse
from slowapi import Limiter
from slowapi.util import get_remote_address

from app.core.database import get_db, AsyncSession as DB
from app.core.config import settings
from app.core.security import get_current_user
from app.core.redis_client import redis_client
from app.models.user import User
from app.models.document import Document, ProcessingStatus
from app.schemas.document import (
    UploadResponse, DocumentOut, DocumentWithResult,
    JobStatusResponse, PipelineState
)
from app.services.pipeline import run_pipeline
import hashlib
import magic

limiter = Limiter(key_func=get_remote_address)

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/documents", tags=["documents"])

# File upload directory
UPLOAD_DIR = Path(settings.UPLOAD_DIR) if hasattr(settings, 'UPLOAD_DIR') else Path("/tmp/uploads")
UPLOAD_DIR.mkdir(exist_ok=True, parents=True)


def get_file_mime_type(file_content: bytes) -> str:
    """Detect MIME type using magic bytes"""
    try:
        mime = magic.from_buffer(file_content, mime=True)
        return mime
    except Exception:
        return "application/octet-stream"


def compute_file_hash(file_content: bytes) -> str:
    """Compute SHA-256 hash of file"""
    return hashlib.sha256(file_content).hexdigest()


@router.post("/upload", response_model=UploadResponse)
@limiter.limit("20/hour")
async def upload_document(
    request: Request,
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    background_tasks: BackgroundTasks = None,
):
    """
    Upload a document for processing.
    Returns job_id for tracking.
    """
    try:
        # Read file content
        content = await file.read()
        
        # Validate file size
        file_size_mb = len(content) / (1024 * 1024)
        if file_size_mb > settings.MAX_FILE_SIZE_MB:
            raise HTTPException(
                status_code=413,
                detail=f"File too large. Max {settings.MAX_FILE_SIZE_MB}MB"
            )
        
        # Detect MIME type
        mime_type = get_file_mime_type(content)
        
        # Validate file type
        allowed_types = [
            "application/pdf",
            "image/jpeg",
            "image/png",
            "image/tiff",
            "image/webp",
        ]
        if mime_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail=f"File type {mime_type} not supported"
            )
        
        # Compute file hash
        file_hash = compute_file_hash(content)
        
        # Check for deduplication
        stmt = select(Document).where(
            Document.file_hash == file_hash,
            Document.user_id == current_user.id
        )
        result = await db.execute(stmt)
        existing_doc = result.scalar_one_or_none()
        
        if existing_doc and existing_doc.status == ProcessingStatus.DONE:
            logger.info(f"File duplicate detected, returning cached result")
            return UploadResponse(
                job_id=str(existing_doc.id),
                status="cached",
                message="Duplicate file detected. Returning cached result.",
            )
        
        # Create unique filename
        file_ext = Path(file.filename).suffix or ".bin"
        stored_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = UPLOAD_DIR / stored_filename
        
        # Save file
        with open(file_path, "wb") as f:
            f.write(content)
        
        # Create database record
        doc = Document(
            id=uuid.uuid4(),
            user_id=current_user.id,
            original_filename=file.filename[:255],
            stored_filename=stored_filename,
            file_type=mime_type,
            file_size_bytes=len(content),
            file_hash=file_hash,
            status=ProcessingStatus.QUEUED,
        )
        
        db.add(doc)
        await db.commit()
        await db.refresh(doc)
        
        logger.info(f"Document {doc.id} uploaded by {current_user.id}")
        
        # Initialize Redis job state
        job_state = {
            "job_id": str(doc.id),
            "status": "processing",
            "stages": {
                "preprocessing": "pending",
                "ocr": "pending",
                "extracting": "pending",
                "scoring": "pending",
                "complete": "pending",
            },
            "current_stage": "preprocessing",
            "started_at": int(asyncio.get_event_loop().time()),
        }
        await redis_client.setex(
            f"job:{doc.id}",
            3600,  # 1 hour TTL
            json.dumps(job_state)
        )
        
        # Schedule background pipeline
        if background_tasks:
            background_tasks.add_task(
                run_pipeline,
                job_id=str(doc.id),
                file_path=str(file_path),
                mime_type=mime_type,
                file_hash=file_hash,
            )
        else:
            # Fallback to direct asyncio
            asyncio.create_task(
                run_pipeline(
                    job_id=str(doc.id),
                    file_path=str(file_path),
                    mime_type=mime_type,
                    file_hash=file_hash,
                )
            )
        
        return UploadResponse(
            job_id=str(doc.id),
            status="queued",
            message="Document queued for processing"
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail="Upload failed")


@router.get("/{job_id}/stream")
async def stream_pipeline(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """
    Server-Sent Events stream for real-time pipeline updates
    """
    # Verify ownership
    stmt = select(Document).where(Document.id == job_id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    
    async def event_generator():
        import time
        start_time = time.time()
        MAX_DURATION = 300  # 5 minutes hard timeout
        last_sent_state = None
        
        while True:
            try:
                # Check timeout
                elapsed = time.time() - start_time
                if elapsed > MAX_DURATION:
                    yield f"event: timeout\ndata: {json.dumps({'error': 'Processing timed out after 5 minutes', 'elapsed': int(elapsed)})}\n\n"
                    break
                
                # Fetch job state
                job_state_raw = await redis_client.get(f"job:{job_id}")
                
                if not job_state_raw:
                    yield f"event: error\ndata: {json.dumps({'error': 'Job not found'})}\n\n"
                    break
                
                job_state = json.loads(job_state_raw)
                
                # Only emit if state actually changed
                if job_state != last_sent_state:
                    last_sent_state = job_state
                    yield f"event: stage_update\ndata: {json.dumps(job_state)}\n\n"
                
                # Emit LLM chunks if in extracting stage
                chunks = await redis_client.lrange(f"llm_chunks:{job_id}", 0, -1)
                if chunks:
                    for chunk in chunks:
                        yield f"event: llm_chunk\ndata: {json.dumps({'chunk': chunk})}\n\n"
                    # Delete chunks after sending so they're not re-sent
                    await redis_client.delete(f"llm_chunks:{job_id}")
                
                # Check completion
                if job_state.get("status") == "done":
                    result_raw = await redis_client.get(f"result:{job_id}")
                    if result_raw:
                        yield f"event: complete\ndata: {json.dumps({'status': 'DONE', 'result': json.loads(result_raw)})}\n\n"
                    else:
                        yield f"event: complete\ndata: {json.dumps({'status': 'DONE'})}\n\n"
                    break
                elif job_state.get("status") == "failed":
                    yield f"event: error\ndata: {json.dumps({'error': job_state.get('error', 'Processing failed')})}\n\n"
                    break
                
                await asyncio.sleep(0.5)  # Poll every 500ms
            
            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"SSE error: {e}", exc_info=True)
                yield f"event: error\ndata: {json.dumps({'error': str(e)})}\n\n"
                break
    
    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
            "Access-Control-Allow-Origin": "*",
            "Transfer-Encoding": "chunked",
        }
    )


@router.get("/{job_id}/status", response_model=JobStatusResponse)
async def get_job_status(
    job_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current job processing status (polling fallback)"""
    
    # Verify ownership
    stmt = select(Document).where(Document.id == job_id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    
    # Get Redis state
    job_state_raw = await redis_client.get(f"job:{job_id}")
    
    if not job_state_raw:
        job_state = {
            "status": "unknown",
            "stages": {},
            "current_stage": None,
        }
    else:
        job_state = json.loads(job_state_raw)
    
    return JobStatusResponse(
        job_id=job_id,
        status=job_state.get("status", "processing"),
        stages=job_state.get("stages", {}),
        current_stage=job_state.get("current_stage"),
        error=job_state.get("error"),
    )


@router.get("/{doc_id}/result", response_model=DocumentWithResult)
async def get_result(
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get extraction result for completed document"""
    
    stmt = select(Document).where(Document.id == doc_id)
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    
    if not doc or doc.user_id != current_user.id:
        raise HTTPException(status_code=404, detail="Document not found")
    
    if doc.status != ProcessingStatus.DONE:
        raise HTTPException(
            status_code=400,
            detail=f"Document processing not complete. Status: {doc.status}"
        )
    
    return DocumentWithResult(
        id=doc.id,
        original_filename=doc.original_filename,
        file_type=doc.file_type,
        file_size_bytes=doc.file_size_bytes,
        status=doc.status.value,
        doc_type=doc.doc_type,
        processing_time_ms=doc.processing_time_ms,
        confidence_score=doc.confidence_score,
        created_at=doc.created_at,
        result=doc.result,
    )


@router.get("/", response_model=list[DocumentOut])
async def list_documents(
    skip: int = 0,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """List user's documents with pagination"""
    
    stmt = (
        select(Document)
        .where(Document.user_id == current_user.id)
        .order_by(Document.created_at.desc())
        .offset(skip)
        .limit(limit)
    )
    
    result = await db.execute(stmt)
    docs = result.scalars().all()
    
    return [
        DocumentOut(
            id=doc.id,
            original_filename=doc.original_filename,
            file_type=doc.file_type,
            file_size_bytes=doc.file_size_bytes,
            status=doc.status.value,
            doc_type=doc.doc_type,
            processing_time_ms=doc.processing_time_ms,
            confidence_score=doc.confidence_score,
            created_at=doc.created_at,
        )
        for doc in docs
    ]


@router.delete("/documents/{doc_id}", status_code=204)
@limiter.limit("30/hour")
async def delete_document(
    request: Request,
    doc_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Delete a document and its results. Only owner can delete."""
    try:
        doc_uuid = uuid.UUID(doc_id)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid document ID format")
    
    stmt = select(Document).where(
        Document.id == doc_uuid,
        Document.user_id == current_user.id
    )
    result = await db.execute(stmt)
    doc = result.scalar_one_or_none()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or access denied")
    
    # Delete file from disk
    try:
        file_path = Path(settings.UPLOAD_DIR) / doc.stored_filename
        if file_path.exists():
            file_path.unlink()
            logger.info(f"Deleted file: {file_path}")
    except Exception as e:
        logger.error(f"Failed to delete file {doc.stored_filename}: {e}")
    
    # Delete Redis keys
    try:
        await redis_client.delete(f"job:{doc_id}")
        await redis_client.delete(f"result:{doc_id}")
        await redis_client.delete(f"llm_chunks:{doc_id}")
        logger.info(f"Deleted Redis keys for document {doc_id}")
    except Exception as e:
        logger.error(f"Failed to delete Redis keys for {doc_id}: {e}")
    
    # Delete from DB
    await db.delete(doc)
    await db.commit()
    logger.info(f"Document {doc_id} deleted by user {current_user.id}")
    
    return None
