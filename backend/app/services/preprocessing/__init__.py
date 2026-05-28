"""Image preprocessing service"""
import cv2
import numpy as np
from typing import List
import asyncio
from pathlib import Path
import logging

logger = logging.getLogger(__name__)


async def preprocess_document(file_path: str, mime_type: str) -> List[np.ndarray]:
    """Preprocessing pipeline - returns list of processed numpy arrays"""
    
    if mime_type == "application/pdf":
        raw_images = await pdf_to_images(file_path, dpi=200)
    else:
        # Read image with OpenCV
        img = cv2.imread(file_path)
        if img is None:
            raise ValueError(f"Failed to read image from {file_path}")
        raw_images = [img]
    
    # Process each page/image
    processed = []
    for img in raw_images:
        result = await asyncio.to_thread(process_single_image, img)
        processed.append(result)
    
    return processed


def process_single_image(img: np.ndarray) -> np.ndarray:
    """Full preprocessing pipeline for a single image"""
    try:
        # Step 1: Convert to grayscale
        if len(img.shape) == 3:
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        else:
            gray = img.copy()
        
        # Step 2: Check DPI - upscale if too small
        h, w = gray.shape
        min_dim = min(h, w)
        if min_dim < 1000:
            scale = 1000 / min_dim
            gray = cv2.resize(gray, None, fx=scale, fy=scale, interpolation=cv2.INTER_CUBIC)
        
        # Step 3: Deskew
        gray = correct_skew(gray)
        
        # Step 4: Denoise
        gray = cv2.fastNlMeansDenoising(
            gray, 
            h=8, 
            templateWindowSize=7, 
            searchWindowSize=21
        )
        
        # Step 5: Adaptive thresholding (handles uneven lighting)
        thresh = cv2.adaptiveThreshold(
            gray, 255,
            cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
            cv2.THRESH_BINARY,
            blockSize=15,
            C=8
        )
        
        # Step 6: Morphological operations
        kernel = cv2.getStructuringElement(cv2.MORPH_RECT, (2, 2))
        cleaned = cv2.morphologyEx(thresh, cv2.MORPH_CLOSE, kernel, iterations=1)
        
        # Step 7: Convert back to BGR for OCR engines
        result = cv2.cvtColor(cleaned, cv2.COLOR_GRAY2BGR)
        
        return result
    except Exception as e:
        logger.error(f"Preprocessing error: {e}")
        # Return original if preprocessing fails
        return img


def correct_skew(img: np.ndarray) -> np.ndarray:
    """Detect and correct document skew"""
    try:
        edges = cv2.Canny(img, 50, 150, apertureSize=3)
        lines = cv2.HoughLines(edges, 1, np.pi / 180, threshold=100)
        
        if lines is None or len(lines) == 0:
            return img
        
        angles = []
        for line in lines[:20]:  # Use top 20 lines
            rho, theta = line[0]
            angle = (theta * 180 / np.pi) - 90
            if abs(angle) < 45:
                angles.append(angle)
        
        if not angles:
            return img
        
        median_angle = np.median(angles)
        
        if abs(median_angle) < 0.3:
            return img
        
        h, w = img.shape
        center = (w // 2, h // 2)
        M = cv2.getRotationMatrix2D(center, median_angle, 1.0)
        rotated = cv2.warpAffine(
            img, M, (w, h),
            flags=cv2.INTER_CUBIC,
            borderMode=cv2.BORDER_REPLICATE
        )
        return rotated
    except Exception as e:
        logger.warning(f"Skew correction failed: {e}")
        return img


async def pdf_to_images(file_path: str, dpi: int = 200) -> List[np.ndarray]:
    """Convert PDF to images"""
    try:
        import fitz  # PyMuPDF
        
        pdf_document = fitz.open(file_path)
        images = []
        
        for page_num in range(len(pdf_document)):
            page = pdf_document[page_num]
            # Render PDF page to image
            pix = page.get_pixmap(matrix=fitz.Matrix(dpi / 72, dpi / 72))
            
            # Convert to numpy array
            img_data = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.width, pix.n)
            
            # Convert RGBA to BGR if needed
            if pix.n == 4:
                img_data = cv2.cvtColor(img_data, cv2.COLOR_RGBA2BGR)
            elif pix.n == 3:
                img_data = cv2.cvtColor(img_data, cv2.COLOR_RGB2BGR)
            
            images.append(img_data)
        
        pdf_document.close()
        return images
    except ImportError:
        logger.error("PyMuPDF not installed. Install with: pip install PyMuPDF")
        raise
    except Exception as e:
        logger.error(f"PDF conversion error: {e}")
        raise
