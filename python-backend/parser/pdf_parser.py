"""PDF text extraction using pdfminer.six."""
import io
from pdfminer.high_level import extract_text
from typing import Optional


def extract_text_from_pdf(pdf_bytes: bytes) -> Optional[str]:
    """
    Extract text from PDF bytes.
    
    Args:
        pdf_bytes: Raw PDF file bytes
        
    Returns:
        Extracted text or None if parsing fails
    """
    try:
        pdf_file = io.BytesIO(pdf_bytes)
        text = extract_text(pdf_file)
        return text.strip() if text else None
    except Exception as e:
        print(f"PDF extraction error: {e}")
        return None


def extract_text_from_file(file_path: str) -> Optional[str]:
    """Extract text from a PDF file path."""
    try:
        text = extract_text(file_path)
        return text.strip() if text else None
    except Exception as e:
        print(f"PDF extraction error: {e}")
        return None
