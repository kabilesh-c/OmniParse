"""LLM extraction prompts for each document type"""

DOCUMENT_TYPE_PROMPTS = {
    "aadhaar": """
Extract from this Aadhaar card. Return structured JSON with these fields:
- name: Full name
- dob: Date of birth (DD/MM/YYYY)
- gender: M/F/O
- aadhaar_number: LAST 4 DIGITS ONLY in format "XXXX XXXX 1234" (NEVER return full 12 digits)
- address: Full address
- issuer: "UIDAI"

SECURITY: Only return last 4 digits of Aadhaar number.
""",
    
    "marksheet": """
Extract from this marksheet/transcript. Return structured JSON with:
- name: Student name
- roll_number: Roll/Registration number
- dob: Date of birth (DD/MM/YYYY)
- institution: School/College name
- board_or_university: Board/University name
- class_or_year: Class/Year/Semester
- subjects: Array of {name, marks, max_marks, grade}
- total_marks: Total marks obtained
- max_total_marks: Maximum total marks
- percentage: Percentage or CGPA
- result: Pass/Fail/Result status
- issuer_name: Issuing authority
- issue_date: Date of issue (DD/MM/YYYY)
""",
    
    "degree": """
Extract from this degree/diploma certificate. Return structured JSON with:
- name: Student/Recipient name
- father_name: Father's name (if present)
- degree_name: Degree name (B.Tech, BA, etc)
- specialization: Branch/Specialization
- institution: University/Institution name
- graduation_year: Year of graduation
- cgpa_or_class: CGPA or class obtained
- issuer_name: Issuing authority
- registrar: Registrar name (if present)
- convocation_date: Date of convocation (DD/MM/YYYY)
- register_number: Registration/Roll number (if present)
""",
    
    "pan": """
Extract from this PAN card. Return structured JSON with:
- name: Full name
- father_name: Father's name (if present)
- dob: Date of birth (DD/MM/YYYY) - if visible
- pan_number: PAN number (return as given, not masked)
- issue_date: Date of issue (if present)
""",
    
    "passport": """
Extract from this passport. Return structured JSON with:
- surname: Last name
- given_name: First/Given name
- father_name: Father's name (if present)
- mother_name: Mother's name (if present)
- nationality: Nationality
- dob: Date of birth (DD/MM/YYYY)
- gender: M/F
- place_of_birth: Place of birth
- passport_number: Passport number (first 2 chars only for security)
- issue_date: Date of issue (DD/MM/YYYY)
- expiry_date: Expiry date (DD/MM/YYYY)
- passport_type: Type (P for regular, D for diplomat, etc)
""",
    
    "unknown": """
Extract all identifiable structured information from this document.
Organize into: 
- holder: Personal/holder information
- credential: Qualification/credential information
- issuer: Issuing authority details
- dates: All dates found
- additional: Other relevant information
For each field, extract the value found.
""",
}

MASTER_EXTRACTION_PROMPT = """You are a precise document data extraction system.

DOCUMENT TYPE: {doc_type}
TASK: Extract structured data from OCR text

CRITICAL RULES:
1. Return ONLY valid JSON - no explanation, no markdown, no code fences
2. Use null for fields not found (not empty string)
3. Normalize dates to DD/MM/YYYY format
4. For confidence: rate each field 0-100 based on text clarity (provided by LLM)
5. Flag corrections: if OCR text looks wrong (e.g., "O" vs "0", "l" vs "1"), suggest correction
6. For sensitive fields (Aadhaar/Passport): apply security masking rules
7. Return JSON immediately after extraction, before any explanation

DOCUMENT-SPECIFIC INSTRUCTIONS:
{doc_specific_instructions}

REQUIRED OUTPUT FORMAT (EXACTLY as shown, no variations):
{{
  "holder": {{}},
  "credential": {{}},
  "issuer": {{}},
  "dates": {{}},
  "additional": {{}},
  "confidence": {{}},
  "corrections": [],
  "doc_language": "en|hi|en_hi",
  "quality_score": 0
}}

OCR TEXT TO EXTRACT FROM:
{raw_text}

Return ONLY the JSON object, starting with {{ and ending with }}. No other text."""


def get_prompt_for_doc_type(doc_type: str) -> str:
    """Get specific extraction prompt for document type"""
    return DOCUMENT_TYPE_PROMPTS.get(doc_type, DOCUMENT_TYPE_PROMPTS["unknown"])


def build_extraction_prompt(raw_text: str, doc_type: str) -> str:
    """Build final extraction prompt"""
    doc_instructions = get_prompt_for_doc_type(doc_type)
    
    # Truncate text to avoid token limits (keep first 6000 chars)
    truncated_text = raw_text[:6000]
    
    return MASTER_EXTRACTION_PROMPT.format(
        doc_type=doc_type,
        doc_specific_instructions=doc_instructions,
        raw_text=truncated_text,
    )
