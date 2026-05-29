"""Document type classifier with confidence scoring"""
from typing import Literal, Tuple
import logging
import re

logger = logging.getLogger(__name__)

DocType = Literal["aadhaar", "marksheet", "degree", "pan", "passport", "invoice", "unknown"]


# Strong keywords (3 points each)
STRONG_KEYWORDS = {
    "aadhaar": ["aadhaar", "aadhar", "uid", "enrollment number"],
    "marksheet": ["marksheet", "transcript", "gpa", "cgpa", "grades"],
    "degree": ["degree", "diploma", "graduation", "university"],
    "pan": ["pan", "permanent account number", "pan number"],
    "passport": ["passport", "nationality", "passport number"],
    "invoice": ["invoice", "gst", "hsn code", "bill amount"],
}

# Weak keywords (1 point each)
WEAK_KEYWORDS = {
    "aadhaar": ["resident", "address", "enrollment", "uid number"],
    "marksheet": ["subject", "percentage", "score", "result", "academic"],
    "degree": ["specialization", "convocation", "certificate"],
    "pan": ["income tax", "tax payer"],
    "passport": ["valid", "expiry", "date of birth", "nationality"],
    "invoice": ["bill", "receipt", "amount", "total", "item"],
}

# Pattern regexes for specific patterns
PATTERN_RULES = {
    "aadhaar": [
        (r"\b\d{4}\s\d{4}\s\d{4}\b", 5),  # Aadhaar 12-digit format: XXXX XXXX XXXX
        (r"aadh\w*ar", 3),
        (r"uid\w*ai", 3),
        (r"\benroll\w*ment\b", 2),
    ],
    "pan": [
        (r"[A-Z]{5}[0-9]{4}[A-Z]{1}", 5),  # PAN format: 5 letters, 4 digits, 1 letter
        (r"pan\w*card", 3),
        (r"permanent\w*account", 3),
    ],
    "passport": [
        (r"\bpassport\b", 4),
        (r"passport\w*number", 4),
        (r"validity\w*[:|=]", 2),
        (r"expiry\w*[:|=]", 2),
    ],
    "degree": [
        (r"degree\w*[:|=]", 3),
        (r"specializa", 2),
        (r"university", 2),
    ],
    "invoice": [
        (r"invoice\s*(?:no|number|#)[:|=]?\s*\d+", 4),
        (r"gst\w*[:|=]", 3),
        (r"total\w*[:|=]", 2),
    ],
}


def _calculate_confidence(scores: dict, best_type: str, best_score: int) -> float:
    """Calculate confidence percentage based on score distribution"""
    max_possible_score = 50  # Empirical max
    confidence = min((best_score / max_possible_score) * 100, 100)
    
    # Reduce confidence if close competitors exist
    other_scores = [v for k, v in scores.items() if k != best_type]
    if other_scores:
        second_best = max(other_scores)
        diff = best_score - second_best
        if diff < 2:  # Close call
            confidence *= 0.7
        elif diff < 5:
            confidence *= 0.85
    
    return min(confidence, 100)


async def classify_document(raw_text: str) -> Tuple[DocType, float]:
    """
    Classify document type with confidence score.
    
    Args:
        raw_text: OCR extracted text
    
    Returns:
        Tuple of (document_type, confidence_score 0-100)
    """
    text_lower = raw_text.lower()
    scores = {doc_type: 0 for doc_type in STRONG_KEYWORDS.keys()}
    
    # Score based on strong keywords (3 points each)
    for doc_type, keywords in STRONG_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text_lower:
                scores[doc_type] += 3
    
    # Score based on weak keywords (1 point each)
    for doc_type, keywords in WEAK_KEYWORDS.items():
        for keyword in keywords:
            if keyword in text_lower:
                scores[doc_type] += 1
    
    # Score based on pattern rules
    for doc_type, patterns in PATTERN_RULES.items():
        for pattern, points in patterns:
            if re.search(pattern, text_lower):
                scores[doc_type] += points
    
    # Find best match
    if not scores or all(v == 0 for v in scores.values()):
        logger.info("No document type matched, returning unknown")
        return ("unknown", 0.0)
    
    best_type = max(scores, key=scores.get)
    best_score = scores[best_type]
    
    # Minimum threshold for classification
    if best_score < 3:
        logger.info(f"Score {best_score} below threshold, returning unknown")
        return ("unknown", float(best_score))
    
    # Calculate confidence
    confidence = _calculate_confidence(scores, best_type, best_score)
    
    logger.info(f"Classified document as {best_type} (score: {best_score}, confidence: {confidence:.1f}%)")
    return (best_type, confidence)

