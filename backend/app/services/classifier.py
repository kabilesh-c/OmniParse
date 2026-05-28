"""Document type classifier"""
from typing import Literal
import logging

logger = logging.getLogger(__name__)

DocType = Literal["aadhaar", "marksheet", "degree", "pan", "passport", "invoice", "unknown"]


CLASSIFICATION_PATTERNS = {
    "aadhaar": [
        r"aadh\w*ar",
        r"uid\w*ai",
        r"enrol",
        r"resid\w*ent",
        r"\buid\b",
        r"enrollment",
    ],
    "marksheet": [
        r"mark\w*sheet",
        r"transcrip",
        r"grade\w*sheet",
        r"academic\w*record",
        r"result",
        r"score",
        r"subjects",
        r"percentage",
        r"gpa|cgpa",
    ],
    "degree": [
        r"degree\w*",
        r"diploma\w*",
        r"certificat",
        r"graduation",
        r"specializa",
        r"convoca",
        r"university",
    ],
    "pan": [
        r"pan\w*card",
        r"permanent\w*account",
        r"india\w*tax",
        r"pan\w*number",
    ],
    "passport": [
        r"passport",
        r"nationality",
        r"passport\w*number",
        r"valid",
        r"expiry",
    ],
    "invoice": [
        r"invoice",
        r"bill",
        r"receipt",
        r"amount",
        r"total",
        r"hsn",
        r"gst",
    ],
}


async def classify_document(raw_text: str) -> DocType:
    """
    Classify document type based on OCR text patterns.
    Returns most likely document type.
    """
    import re
    
    text_lower = raw_text.lower()
    
    # Score each document type
    scores = {}
    
    for doc_type, patterns in CLASSIFICATION_PATTERNS.items():
        score = 0
        for pattern in patterns:
            matches = len(re.findall(pattern, text_lower, re.IGNORECASE))
            score += matches
        scores[doc_type] = score
    
    # Get highest score
    if not scores or all(v == 0 for v in scores.values()):
        return "unknown"
    
    best_type = max(scores, key=scores.get)
    best_score = scores[best_type]
    
    # If score is too low, return unknown
    if best_score < 2:
        return "unknown"
    
    logger.info(f"Classified document as {best_type} (score: {best_score})")
    return best_type
