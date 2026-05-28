"""Pydantic schemas for document endpoints"""
from pydantic import BaseModel, Field
from typing import Optional, Dict, List, Any
from datetime import datetime


class BoundingBox(BaseModel):
    """Bounding box for OCR result"""
    text: str
    bbox: tuple[float, float, float, float]  # x1, y1, x2, y2
    confidence: float
    page: int = 1


class Correction(BaseModel):
    """Suggested correction for extracted field"""
    field: str
    original: str
    suggested: str
    reason: str


class Subject(BaseModel):
    """Subject with marks (for marksheets)"""
    name: str
    marks: Optional[str] = None
    max_marks: Optional[str] = None
    grade: Optional[str] = None


class ExtractedHolder(BaseModel):
    """Personal information extracted from document"""
    name: Optional[str] = None
    dob: Optional[str] = None
    gender: Optional[str] = None
    father_name: Optional[str] = None
    address: Optional[str] = None
    id_number: Optional[str] = None  # Masked for security
    aadhaar_number: Optional[str] = None  # Only last 4 digits
    pan_number: Optional[str] = None
    passport_number: Optional[str] = None
    class Config:
        extra = "allow"  # Allow additional fields


class ExtractedCredential(BaseModel):
    """Qualification/credential information"""
    degree_name: Optional[str] = None
    institution: Optional[str] = None
    specialization: Optional[str] = None
    year: Optional[str] = None
    cgpa: Optional[str] = None
    percentage: Optional[str] = None
    result: Optional[str] = None
    board_or_university: Optional[str] = None
    subjects: Optional[List[Subject]] = None
    class Config:
        extra = "allow"


class ExtractionResult(BaseModel):
    """Full extraction result from pipeline"""
    doc_type: str
    holder: Optional[Dict[str, Any]] = Field(default_factory=dict)
    credential: Optional[Dict[str, Any]] = Field(default_factory=dict)
    issuer: Optional[Dict[str, Any]] = Field(default_factory=dict)
    dates: Optional[Dict[str, Any]] = Field(default_factory=dict)
    additional: Optional[Dict[str, Any]] = Field(default_factory=dict)
    confidence: Dict[str, float] = Field(default_factory=dict)
    corrections: List[Correction] = Field(default_factory=list)
    raw_text: str
    bbox_map: List[Dict] = Field(default_factory=list)
    page_count: int = 1
    processing_time_ms: int
    engines_used: List[str] = Field(default_factory=list)
    llm_model: str = ""


class DocumentOut(BaseModel):
    """Document response model"""
    id: str
    original_filename: str
    file_type: str
    file_size_bytes: int
    status: str
    doc_type: Optional[str] = None
    confidence_score: Optional[float] = None
    processing_time_ms: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True


class DocumentWithResult(DocumentOut):
    """Document with extraction result"""
    result: Optional[ExtractionResult] = None
    error_message: Optional[str] = None


class PipelineState(BaseModel):
    """Current job pipeline state"""
    job_id: str
    status: str  # queued, processing, done, failed
    current_stage: str
    stages: Dict[str, str]  # stage_name -> status
    error: Optional[str] = None


class UploadResponse(BaseModel):
    """Upload endpoint response"""
    job_id: str
    status: str
    created_at: datetime


class JobStatusResponse(BaseModel):
    """Job status polling response"""
    job_id: str
    status: str
    stages: Dict[str, str]
    current_stage: str
    progress_percent: int = 0
    error: Optional[str] = None
    result: Optional[ExtractionResult] = None
