# ats/utils.py

import pdfplumber

def extract_text_from_resume(file_obj):
    """
    Extract raw text from an uploaded resume file (PDF).
    Returns (text, extraction_ok) — extraction_ok is False if text came back
    empty/near-empty, signaling a likely scanned/image-based PDF.
    """
    text = ""
    try:
        with pdfplumber.open(file_obj) as pdf:
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
    except Exception:
        return "", False

    text = text.strip()
    extraction_ok = len(text) > 50
    return text, extraction_ok