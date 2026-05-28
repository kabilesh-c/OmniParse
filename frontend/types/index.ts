export interface User {
  id: string
  full_name: string
  email: string
  is_active: boolean
  is_verified: boolean
  created_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface AuthResponse {
  user: User
  tokens: AuthTokens
}

export interface Document {
  id: string
  user_id: string
  original_filename: string
  stored_filename: string
  file_type: string
  file_size_bytes: number
  doc_type: string | null
  status: 'queued' | 'preprocessing' | 'ocr' | 'extracting' | 'done' | 'failed'
  result: Record<string, any> | null
  error_message: string | null
  processing_time_ms: number | null
  created_at: string
  updated_at: string
}

export interface ExtractedData {
  holder: {
    name: string
    father_name?: string
    dob?: string
  }
  credential: {
    degree?: string
    institution?: string
    year?: string
    cgpa?: string
  }
  issuer: {
    name?: string
  }
  confidence: Record<string, number>
  rawText: string
  doc_type: string
  language: string
}
