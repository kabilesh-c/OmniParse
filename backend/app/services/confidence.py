"""Confidence scoring engine"""
from typing import Dict, List, Any
import numpy as np
import logging

logger = logging.getLogger(__name__)


def calculate_confidence(
    extracted_data: Dict[str, Any],
    ocr_results: List[Dict[str, Any]]
) -> Dict[str, float]:
    """
    Calculate confidence scores for each extracted field.
    
    Strategy:
    - Use OCR confidence directly where available
    - LLM-provided confidence if present
    - Calculate from character-level OCR match quality
    """
    confidence = {}
    
    # Extract OCR confidences
    ocr_confidences = {}
    for result in ocr_results:
        for line in result.get("lines", []):
            text = line.get("text", "")
            conf = line.get("confidence", 0.5)
            ocr_confidences[text] = conf
    
    # Score each field group
    def score_field(value: Any, field_name: str = "") -> float:
        """Score a single field value"""
        if value is None:
            return 0.0
        
        if isinstance(value, str):
            # Check if text appears in OCR results
            if value in ocr_confidences:
                return ocr_confidences[value]
            
            # Estimate confidence based on text length and complexity
            # Longer, complex text = higher confidence
            if len(value) > 20:
                return 0.75
            elif len(value) > 10:
                return 0.70
            else:
                return 0.60
        
        elif isinstance(value, dict):
            # Average confidence of sub-fields
            sub_scores = [score_field(v, k) for k, v in value.items()]
            return np.mean(sub_scores) if sub_scores else 0.5
        
        elif isinstance(value, list):
            scores = [score_field(v) for v in value]
            return np.mean(scores) if scores else 0.5
        
        return 0.5
    
    # Score each top-level group
    for group_name in ["holder", "credential", "issuer", "dates"]:
        group_data = extracted_data.get(group_name, {})
        if not group_data:
            continue
        
        if isinstance(group_data, dict):
            for field_name, value in group_data.items():
                field_key = f"{group_name}.{field_name}"
                confidence[field_key] = score_field(value, field_name)
        else:
            confidence[group_name] = score_field(group_data)
    
    # Add overall confidence
    all_scores = list(confidence.values())
    if all_scores:
        overall = np.mean(all_scores)
        confidence["overall"] = float(np.clip(overall * 100, 0, 100))
    else:
        confidence["overall"] = 0.0
    
    # Convert to 0-100 scale
    for key in confidence:
        if key != "overall":
            confidence[key] = float(np.clip(confidence[key] * 100, 0, 100))
    
    return confidence
