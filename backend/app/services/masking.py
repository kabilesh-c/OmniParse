"""Sensitive PII field masking service"""
import re
import copy
from typing import Any, Dict

def mask_sensitive_fields(extraction_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Mask all sensitive PII fields before storing to DB or returning to frontend.
    Called once after LLM extraction completes, before result is stored anywhere.
    """
    result = copy.deepcopy(extraction_result)
    
    holder = result.get("holder", {})
    
    # Mask Aadhaar number — show only last 4 digits
    # Handles formats: 1234 5678 9012, 123456789012, 1234-5678-9012
    for key in ["aadhaar_number", "uid", "aadhaar", "aadhar_number", "aadhaar", "aadhar"]:
        if key in holder and holder[key]:
            raw_value = holder[key]
            if isinstance(raw_value, dict):
                raw = str(raw_value.get("value", "")).replace(" ", "").replace("-", "")
            else:
                raw = str(raw_value).replace(" ", "").replace("-", "")
            
            if len(raw) == 12 and raw.isdigit():
                masked = f"XXXX XXXX {raw[-4:]}"
                if isinstance(holder[key], dict):
                    holder[key]["value"] = masked
                else:
                    holder[key] = masked
    
    # Mask PAN number — show first 2 and last 1 chars only
    # PAN format: ABCDE1234F
    for key in ["pan_number", "pan"]:
        if key in holder and holder[key]:
            if isinstance(holder[key], dict):
                pan = str(holder[key].get("value", "")).upper().strip()
            else:
                pan = str(holder[key]).upper().strip()
            
            if len(pan) == 10:
                masked = f"{pan[:2]}XXXXXX{pan[-1]}"
                if isinstance(holder[key], dict):
                    holder[key]["value"] = masked
                else:
                    holder[key] = masked
    
    # Mask phone numbers — show only last 4 digits
    for key in ["phone", "mobile", "contact", "phone_number", "mobile_number"]:
        if key in holder and holder[key]:
            if isinstance(holder[key], dict):
                phone = re.sub(r'\D', '', str(holder[key].get("value", "")))
            else:
                phone = re.sub(r'\D', '', str(holder[key]))
            
            if len(phone) >= 10:
                masked = f"XXXXXX{phone[-4:]}"
                if isinstance(holder[key], dict):
                    holder[key]["value"] = masked
                else:
                    holder[key] = masked
    
    # Mask bank account numbers — show only last 4 digits
    for key in ["account_number", "bank_account", "account"]:
        if key in holder and holder[key]:
            if isinstance(holder[key], dict):
                acc = re.sub(r'\D', '', str(holder[key].get("value", "")))
            else:
                acc = re.sub(r'\D', '', str(holder[key]))
            
            if len(acc) >= 8:
                masked = f"XXXX{acc[-4:]}"
                if isinstance(holder[key], dict):
                    holder[key]["value"] = masked
                else:
                    holder[key] = masked
    
    result["holder"] = holder
    return result
