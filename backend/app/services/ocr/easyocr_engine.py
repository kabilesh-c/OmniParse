"""EasyOCR engine wrapper"""
import easyocr
import numpy as np
from typing import Dict, List, Any
import asyncio
import logging

logger = logging.getLogger(__name__)

# Initialize EasyOCR once
_easy_reader = None


def get_easyocr_reader():
    """Get or initialize EasyOCR reader"""
    global _easy_reader
    if _easy_reader is None:
        _easy_reader = easyocr.Reader(
            ['en'],
            gpu=False,  # Set to True if GPU available
        )
    return _easy_reader


async def run_easyocr(image: np.ndarray) -> Dict[str, Any]:
    """Run EasyOCR on image asynchronously"""
    try:
        reader = get_easyocr_reader()
        
        # Run in thread pool
        results = await asyncio.to_thread(reader.readtext, image)
        
        if not results:
            return {"lines": [], "text": "", "confidence": 0.0}
        
        # Parse EasyOCR output
        lines = []
        texts = []
        confidences = []
        
        for result in results:
            # Each result: [[x1,y1], [x2,y1], [x2,y2], [x1,y2]], text, confidence
            bbox_points = result[0]
            text = result[1]
            confidence = float(result[2])
            
            # Convert corner points to x1,y1,x2,y2
            x1 = min(p[0] for p in bbox_points)
            y1 = min(p[1] for p in bbox_points)
            x2 = max(p[0] for p in bbox_points)
            y2 = max(p[1] for p in bbox_points)
            
            lines.append({
                "text": text,
                "bbox": [x1, y1, x2, y2],
                "confidence": confidence,
            })
            texts.append(text)
            confidences.append(confidence)
        
        full_text = "\n".join(texts)
        avg_confidence = np.mean(confidences) if confidences else 0.0
        
        return {
            "lines": lines,
            "text": full_text,
            "confidence": float(avg_confidence),
        }
    except Exception as e:
        logger.error(f"EasyOCR error: {e}")
        raise
