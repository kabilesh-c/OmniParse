"""Groq and Gemini LLM extraction"""
import json
import asyncio
import logging
from typing import Dict, Any, Callable, Optional

logger = logging.getLogger(__name__)


async def extract_with_llm(
    raw_text: str,
    doc_type: str,
    on_chunk: Optional[Callable] = None,
) -> Dict[str, Any]:
    """
    Extract data using LLM with Groq primary + Gemini fallback.
    Streams chunks via on_chunk callback.
    """
    from app.services.llm.prompts import build_extraction_prompt
    from app.core.config import settings
    
    prompt = build_extraction_prompt(raw_text, doc_type)
    
    # Try Groq first (faster, better for structured extraction)
    try:
        result = await extract_with_groq(prompt, on_chunk)
        result["_meta"] = {"model": "groq-llama-3.1-70b", "attempt": 1}
        return result
    except Exception as e:
        logger.warning(f"Groq extraction failed: {e}. Trying Gemini...")
    
    # Fallback to Gemini
    try:
        result = await extract_with_gemini(prompt, on_chunk)
        result["_meta"] = {"model": "gemini-1.5-flash", "attempt": 2}
        return result
    except Exception as e:
        logger.error(f"Both LLMs failed: {e}")
        
        # Return empty result with error info
        return {
            "holder": {},
            "credential": {},
            "issuer": {},
            "dates": {},
            "additional": {},
            "confidence": {},
            "corrections": [],
            "doc_language": "unknown",
            "quality_score": 0,
            "_meta": {"model": "failed", "error": str(e), "attempt": 3}
        }


async def extract_with_groq(prompt: str, on_chunk: Optional[Callable] = None) -> Dict[str, Any]:
    """Extract using Groq with streaming"""
    from app.core.config import settings
    
    try:
        from groq import AsyncGroq
    except ImportError:
        raise ImportError("Groq SDK not installed. Install with: pip install groq")
    
    if not settings.GROQ_API_KEY:
        raise ValueError("GROQ_API_KEY not configured")
    
    client = AsyncGroq(api_key=settings.GROQ_API_KEY)
    
    full_response = ""
    
    try:
        stream = await client.chat.completions.create(
            model="llama-3.1-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a precise JSON data extraction system. Always respond with valid JSON only."
                },
                {"role": "user", "content": prompt}
            ],
            max_tokens=2000,
            temperature=0.1,  # Low temp = deterministic
            stream=True,
        )
        
        async for chunk in stream:
            if chunk.choices[0].delta.content:
                token = chunk.choices[0].delta.content
                full_response += token
                if on_chunk:
                    await on_chunk(token)
    except Exception as e:
        logger.error(f"Groq streaming error: {e}")
        raise
    
    # Parse JSON
    return parse_llm_json(full_response)


async def extract_with_gemini(prompt: str, on_chunk: Optional[Callable] = None) -> Dict[str, Any]:
    """Extract using Google Gemini"""
    try:
        import google.generativeai as genai
    except ImportError:
        raise ImportError("Google Generative AI SDK not installed. Install with: pip install google-generativeai")
    
    from app.core.config import settings
    
    if not settings.GEMINI_API_KEY:
        raise ValueError("GEMINI_API_KEY not configured")
    
    genai.configure(api_key=settings.GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-1.5-flash")
    
    try:
        response = await asyncio.to_thread(
            model.generate_content,
            prompt,
            generation_config=genai.GenerationConfig(
                temperature=0.1,
                max_output_tokens=2000,
            )
        )
        
        text = response.text
        
        # Simulate streaming for Gemini
        if on_chunk:
            for char in text:
                await on_chunk(char)
                await asyncio.sleep(0.002)  # Small delay for effect
        
        return parse_llm_json(text)
    except Exception as e:
        logger.error(f"Gemini extraction error: {e}")
        raise


def parse_llm_json(text: str) -> Dict[str, Any]:
    """Robustly parse JSON from LLM response"""
    text = text.strip()
    
    # Remove markdown code fences
    if text.startswith("```"):
        text = text.split("```")[1]
        if text.startswith("json"):
            text = text[4:]
    
    text = text.strip().rstrip("```").strip()
    
    # Try direct JSON parse
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    
    # Try to find JSON object in response
    start = text.find("{")
    end = text.rfind("}") + 1
    
    if start != -1 and end > start:
        try:
            return json.loads(text[start:end])
        except json.JSONDecodeError:
            pass
    
    # Fallback
    logger.error(f"Failed to parse LLM JSON from: {text[:200]}")
    return {
        "holder": {},
        "credential": {},
        "issuer": {},
        "dates": {},
        "confidence": {},
        "corrections": [],
        "_error": "Failed to parse JSON",
    }
