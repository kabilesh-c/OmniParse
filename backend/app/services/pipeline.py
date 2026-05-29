"""Master pipeline orchestrator"""
import asyncio
import json
import time
import logging
from typing import Optional
from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.redis_client import redis_client
from app.services.preprocessing import preprocess_document
from app.services.ocr import run_paddleocr
from app.services.ocr.easyocr_engine import run_easyocr
from app.services.ocr.merger import merge_ocr_results
from app.services.classifier import classify_document
from app.services.llm.extractor import extract_with_llm
from app.services.confidence import calculate_confidence
from app.services.masking import mask_sensitive_fields
from app.models.document import Document
from app.core.database import get_async_session

logger = logging.getLogger(__name__)


async def update_stage(
    job_id: str,
    stage: str,
    status: str,
    extra: dict = None
):
    """Update Redis job state for a pipeline stage"""
    try:
        state_raw = await redis_client.get(f"job:{job_id}")
        if not state_raw:
            logger.error(f"Job {job_id} state not found in Redis")
            return
        
        state = json.loads(state_raw)
        state["stages"][stage] = status
        state["current_stage"] = stage
        
        if status == "complete" or status == "failed":
            if extra:
                state.update(extra)
        
        await redis_client.setex(f"job:{job_id}", 3600, json.dumps(state))
        logger.info(f"Job {job_id} stage {stage}: {status}")
    except Exception as e:
        logger.error(f"Failed to update stage: {e}")


async def run_pipeline(
    job_id: str,
    file_path: str,
    mime_type: str,
    file_hash: str,
):
    """Full document processing pipeline"""
    start_time = time.time()
    db_session = None
    file_path_obj = Path(file_path)
    
    try:
        db_session = AsyncSession(bind=await get_async_session())
        
        # ────────────── STAGE: PREPROCESSING ──────────────
        logger.info(f"Starting preprocessing for job {job_id}")
        await update_stage(job_id, "preprocessing", "active")
        
        processed_images = await preprocess_document(file_path, mime_type)
        
        await update_stage(job_id, "preprocessing", "complete")
        logger.info(f"Preprocessing complete: {len(processed_images)} pages")
        
        # ────────────── STAGE: OCR (PARALLEL) ──────────────
        logger.info(f"Starting OCR engines for job {job_id}")
        await update_stage(job_id, "ocr", "active")
        
        all_page_results = []
        for page_idx, page_image in enumerate(processed_images):
            try:
                # Run both OCR engines in parallel
                paddle_result, easy_result = await asyncio.gather(
                    run_paddleocr(page_image),
                    run_easyocr(page_image),
                    return_exceptions=True,
                )
                
                # Handle failures gracefully
                if isinstance(paddle_result, Exception):
                    logger.warning(f"PaddleOCR failed on page {page_idx}: {paddle_result}")
                    paddle_result = {"lines": [], "text": "", "confidence": 0.0}
                
                if isinstance(easy_result, Exception):
                    logger.warning(f"EasyOCR failed on page {page_idx}: {easy_result}")
                    easy_result = {"lines": [], "text": "", "confidence": 0.0}
                
                # Merge results
                merged = merge_ocr_results(paddle_result, easy_result)
                all_page_results.append(merged)
                logger.info(f"Page {page_idx} OCR complete")
                
            except Exception as e:
                logger.error(f"OCR error on page {page_idx}: {e}")
                raise
        
        # Combine all pages
        combined_text = "\n\n--- PAGE BREAK ---\n\n".join(
            [r["text"] for r in all_page_results]
        )
        
        await update_stage(job_id, "ocr", "complete")
        logger.info(f"OCR complete: {len(combined_text)} chars extracted")
        
        # ────────────── CLASSIFY DOCUMENT ──────────────
        logger.info(f"Classifying document for job {job_id}")
        doc_type, doc_confidence = await classify_document(combined_text)
        logger.info(f"Document classified as: {doc_type} (confidence: {doc_confidence:.1f}%)")

        
        # ────────────── STAGE: LLM EXTRACTION ──────────────
        logger.info(f"Starting LLM extraction for job {job_id}")
        await update_stage(job_id, "extracting", "active")
        
        # Callback to stream LLM chunks to Redis
        async def on_llm_chunk(chunk: str):
            await redis_client.rpush(f"llm_chunks:{job_id}", chunk)
        
        extracted_data = await extract_with_llm(
            raw_text=combined_text,
            doc_type=doc_type,
            on_chunk=on_llm_chunk,
        )
        
        await update_stage(job_id, "extracting", "complete")
        # Set TTL on LLM chunks to 1 hour (they've been consumed by SSE)
        await redis_client.expire(f"llm_chunks:{job_id}", 3600)
        logger.info(f"LLM extraction complete")
        
        # ────────────── STAGE: CONFIDENCE SCORING ──────────────
        logger.info(f"Calculating confidence scores for job {job_id}")
        await update_stage(job_id, "scoring", "active")
        
        confidence_scores = calculate_confidence(extracted_data, all_page_results)
        
        await update_stage(job_id, "scoring", "complete")
        logger.info(f"Confidence scoring complete")
        
        # ────────────── BUILD FINAL RESULT ──────────────
        processing_time_ms = int((time.time() - start_time) * 1000)
        
        final_result = {
            "doc_type": doc_type,
            "holder": extracted_data.get("holder", {}),
            "credential": extracted_data.get("credential", {}),
            "issuer": extracted_data.get("issuer", {}),
            "dates": extracted_data.get("dates", {}),
            "additional": extracted_data.get("additional", {}),
            "confidence": confidence_scores,
            "corrections": extracted_data.get("corrections", []),
            "raw_text": combined_text,
            "page_count": len(processed_images),
            "processing_time_ms": processing_time_ms,
            "engines_used": ["paddleocr", "easyocr"],
            "llm_model": extracted_data.get("_meta", {}).get("model", "groq-llama"),
        }
        
        # Apply sensitive field masking BEFORE any storage
        final_result = mask_sensitive_fields(final_result)
        
        # ────────────── CACHE RESULT ──────────────
        # Cache by file hash (for deduplication)
        await redis_client.setex(
            f"result:{file_hash}",
            86400,  # 24 hours
            json.dumps(final_result)
        )
        
        # Cache by job ID
        await redis_client.setex(
            f"result:{job_id}",
            3600,
            json.dumps(final_result)
        )
        
        # ────────────── UPDATE DATABASE ──────────────
        stmt = select(Document).where(Document.id == job_id)
        result = await db_session.execute(stmt)
        doc = result.scalar_one_or_none()
        
        if doc:
            doc.status = "done"
            doc.result = final_result
            doc.doc_type = doc_type
            doc.processing_time_ms = processing_time_ms
            doc.confidence_score = int(confidence_scores.get("overall", 0))
            await db_session.commit()
            logger.info(f"Document {job_id} saved to database")
        
        # ────────────── FINAL STAGE UPDATE ──────────────
        state_raw = await redis_client.get(f"job:{job_id}")
        if state_raw:
            state = json.loads(state_raw)
            state["stages"]["complete"] = "complete"
            state["status"] = "done"
            await redis_client.setex(f"job:{job_id}", 3600, json.dumps(state))
        
        logger.info(f"Pipeline complete for job {job_id} in {processing_time_ms}ms")
        
    except Exception as e:
        logger.error(f"Pipeline failed for job {job_id}: {e}", exc_info=True)
        
        # Update job state
        state_raw = await redis_client.get(f"job:{job_id}")
        if state_raw:
            state = json.loads(state_raw)
            state["status"] = "failed"
            state["error"] = str(e)[:500]
            await redis_client.setex(f"job:{job_id}", 3600, json.dumps(state))
        
        # Update database
        if db_session:
            try:
                stmt = select(Document).where(Document.id == job_id)
                result = await db_session.execute(stmt)
                doc = result.scalar_one_or_none()
                
                if doc:
                    doc.status = "failed"
                    doc.error_message = str(e)[:500]
                    await db_session.commit()
            except Exception as db_error:
                logger.error(f"Failed to update document status: {db_error}")
    
    finally:
        # Always cleanup temp file regardless of success or failure
        try:
            if file_path_obj.exists():
                file_path_obj.unlink()
                logger.info(f"Cleaned up temp file: {file_path}")
        except Exception as cleanup_error:
            logger.warning(f"Failed to clean up {file_path}: {cleanup_error}")
        
        # Close database session
        if db_session:
            await db_session.close()
