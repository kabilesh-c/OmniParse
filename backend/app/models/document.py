from sqlalchemy import Column, String, Integer, JSON, DateTime, ForeignKey, Enum, func, Index
from sqlalchemy.dialects.postgresql import UUID
import uuid
import enum
from app.core.database import Base

class ProcessingStatus(str, enum.Enum):
    QUEUED = "queued"
    PREPROCESSING = "preprocessing"
    OCR = "ocr"
    EXTRACTING = "extracting"
    DONE = "done"
    FAILED = "failed"

class Document(Base):
    __tablename__ = "documents"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False)
    file_type = Column(String(50), nullable=False)
    file_size_bytes = Column(Integer, nullable=False)
    file_hash = Column(String(64), unique=True, nullable=True)  # SHA-256 for deduplication
    doc_type = Column(String(100))
    status = Column(Enum(ProcessingStatus), default=ProcessingStatus.QUEUED, index=True)
    result = Column(JSON)
    error_message = Column(String(500))
    processing_time_ms = Column(Integer)
    confidence_score = Column(Integer, nullable=True)  # Average confidence 0-100
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), onupdate=func.now(), nullable=False)
    
    __table_args__ = (
        Index("idx_document_user_created", "user_id", "created_at"),
        Index("idx_document_status", "status"),
        Index("idx_document_file_hash", "file_hash"),
    )
