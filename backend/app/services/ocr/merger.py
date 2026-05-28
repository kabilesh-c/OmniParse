"""OCR result merger - best of two strategy"""
from typing import Dict, List, Any
import numpy as np
import logging

logger = logging.getLogger(__name__)


def merge_ocr_results(paddle: Dict[str, Any], easy: Dict[str, Any]) -> Dict[str, Any]:
    """
    Merge PaddleOCR and EasyOCR results using best-of-two strategy.
    For each text region, pick the result with higher confidence.
    """
    paddle_lines = paddle.get("lines", [])
    easy_lines = easy.get("lines", [])
    
    if not paddle_lines and not easy_lines:
        return {"text": "", "lines": [], "boxes": []}
    
    if not paddle_lines:
        return easy
    if not easy_lines:
        return paddle
    
    # Calculate average confidence
    paddle_avg = np.mean([l["confidence"] for l in paddle_lines]) if paddle_lines else 0
    easy_avg = np.mean([l["confidence"] for l in easy_lines]) if easy_lines else 0
    
    merged_lines = []
    used_easy = set()
    
    # Try to match lines spatially
    for p_line in paddle_lines:
        best_match = None
        best_overlap = 0
        
        for i, e_line in enumerate(easy_lines):
            if i in used_easy:
                continue
            
            overlap = bbox_overlap(p_line["bbox"], e_line["bbox"])
            if overlap > 0.5 and overlap > best_overlap:
                best_overlap = overlap
                best_match = (i, e_line)
        
        if best_match:
            idx, e_line = best_match
            used_easy.add(idx)
            
            # Pick higher confidence
            if e_line["confidence"] > p_line["confidence"] + 0.1:
                merged_lines.append(e_line)
            else:
                merged_lines.append(p_line)
        else:
            merged_lines.append(p_line)
    
    # Add unmatched EasyOCR lines
    for i, e_line in enumerate(easy_lines):
        if i not in used_easy:
            merged_lines.append(e_line)
    
    # Sort by vertical position
    merged_lines.sort(key=lambda l: l["bbox"][1])
    
    full_text = "\n".join(l["text"] for l in merged_lines)
    avg_confidence = np.mean([l["confidence"] for l in merged_lines]) if merged_lines else 0
    
    return {
        "text": full_text,
        "lines": merged_lines,
        "boxes": [l["bbox"] for l in merged_lines],
        "avg_confidence": float(avg_confidence),
    }


def bbox_overlap(bbox1: List[float], bbox2: List[float]) -> float:
    """Calculate IoU (Intersection over Union) for two bounding boxes"""
    x1_min, y1_min, x1_max, y1_max = bbox1
    x2_min, y2_min, x2_max, y2_max = bbox2
    
    # Calculate intersection
    xi_min = max(x1_min, x2_min)
    yi_min = max(y1_min, y2_min)
    xi_max = min(x1_max, x2_max)
    yi_max = min(y1_max, y2_max)
    
    intersection = max(0, xi_max - xi_min) * max(0, yi_max - yi_min)
    
    # Calculate union
    area1 = (x1_max - x1_min) * (y1_max - y1_min)
    area2 = (x2_max - x2_min) * (y2_max - y2_min)
    union = area1 + area2 - intersection
    
    return intersection / union if union > 0 else 0.0
