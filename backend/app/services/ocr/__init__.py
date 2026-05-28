"""PaddleOCR engine wrapper"""
from paddleocr import PaddleOCR
import numpy as np
from typing import Dict, List, Any
import asyncio
import logging

logger = logging.getLogger(__name__)

# Initialize PaddleOCR once (lazy loading)
_paddle_ocr = None


def get_paddle_ocr():
    """Get or initialize PaddleOCR"""
    global _paddle_ocr
    if _paddle_ocr is None:
        _paddle_ocr = PaddleOCR(
            use_angle_cls=True,
            use_gpu=False,  # Set to True if GPU available
            lang="en",
        )
    return _paddle_ocr


async def run_paddleocr(image: np.ndarray) -> Dict[str, Any]:
    """Run PaddleOCR on image asynchronously"""
    try:
        ocr = get_paddle_ocr()
        
        # Run in thread pool
        result = await asyncio.to_thread(ocr.ocr, image, cls=True)
        
        if not result or not result[0]:
            return {"lines": [], "text": "", "confidence": 0.0}
        
        # Parse PaddleOCR output
        lines = []
        texts = []
        confidences = []
        
        for line in result[0]:
            # Each line is [[x1,y1], [x2,y1], [x2,y2], [x1,y2]], text, confidence
            if len(line) >= 2:
                bbox = line[0]  # 4 corner points
                text = line[1][0]
                confidence = float(line[1][1])
                
                # Convert corner points to x1,y1,x2,y2 format
                x1 = min(p[0] for p in bbox)
                y1 = min(p[1] for p in bbox)
                x2 = max(p[0] for p in bbox)
                y2 = max(p[1] for p in bbox)
                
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
        logger.error(f"PaddleOCR error: {e}")
        raise
