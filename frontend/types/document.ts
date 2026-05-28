export type DocumentType =
  | 'aadhaar'
  | 'marksheet'
  | 'degree'
  | 'pan'
  | 'passport'
  | 'invoice'
  | 'unknown';

export type ProcessingStatus =
  | 'QUEUED'
  | 'PREPROCESSING'
  | 'OCR'
  | 'EXTRACTING'
  | 'SCORING'
  | 'DONE'
  | 'FAILED';

export interface BoundingBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  confidence: number;
}

export interface OCRResult {
  engine: 'paddle' | 'easy';
  text: string;
  boxes: BoundingBox[];
}

export interface ExtractedValue {
  value: string;
  confidence: number;
  source: 'ocr' | 'llm';
  bounding_box?: BoundingBox;
}

export interface ExtractionResult {
  holder?: Record<string, ExtractedValue>;
  credential?: Record<string, ExtractedValue>;
  issuer?: Record<string, ExtractedValue>;
  dates?: Record<string, ExtractedValue>;
  metadata?: Record<string, string>;
}

export interface DocumentModel {
  id: string;
  file_name: string;
  file_path: string;
  file_hash: string;
  file_size: number;
  mime_type: string;
  doc_type: DocumentType;
  status: ProcessingStatus;
  ocr_result?: OCRResult[];
  extraction_result?: ExtractionResult;
  confidence_score: number;
  processing_time_ms: number;
  uploaded_at: string;
  updated_at: string;
  created_at: string;
}

export interface UploadResponse {
  job_id: string;
  document_id: string;
  status: ProcessingStatus;
  message: string;
}

export interface StatusResponse {
  job_id: string;
  status: ProcessingStatus;
  current_stage: number;
  total_stages: number;
  progress: number;
  error?: string;
}

export interface ResultResponse {
  document: DocumentModel;
  extraction: ExtractionResult;
  confidence_score: number;
  processing_time_ms: number;
}

export interface DocumentListResponse {
  documents: DocumentModel[];
  total: number;
  page: number;
  limit: number;
}

export interface APIError {
  detail: string;
  status_code: number;
}
