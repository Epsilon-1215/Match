# ats/scoring.py

import re
from core.utils import clean_text

CORE_SECTIONS = ["experience", "education", "skills"]
ACTION_VERBS = [
    "developed", "built", "designed", "implemented", "led", "managed",
    "created", "improved", "optimized", "launched", "reduced", "increased",
    "automated", "delivered", "achieved", "collaborated", "analyzed"
]

EMAIL_PATTERN = re.compile(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}')
PHONE_PATTERN = re.compile(r'(\+?\d[\d\-\.\s]{8,14}\d)')

def check_contact_info(text):
    email_found = bool(EMAIL_PATTERN.search(text))
    phone_found = bool(PHONE_PATTERN.search(text))
    return {
        "email_found": email_found,
        "phone_found": phone_found,
        "passed": email_found and phone_found
    }


def check_sections(text):
    lower_text = text.lower()
    found = {section: section in lower_text for section in CORE_SECTIONS}
    passed_count = sum(found.values())
    return {
        "sections_found": found,
        "passed": passed_count == len(CORE_SECTIONS),
        "score_ratio": passed_count / len(CORE_SECTIONS)
    }


def check_keyword_density(text):
    cleaned = clean_text(text)
    words = cleaned.split()
    if not words:
        return {"action_verb_count": 0, "passed": False, "score_ratio": 0}

    verb_count = sum(1 for word in words if word in ACTION_VERBS)
    # Reasonable resume: at least 3 action verbs used
    passed = verb_count >= 3
    score_ratio = min(verb_count / 3, 1.0)
    return {
        "action_verb_count": verb_count,
        "passed": passed,
        "score_ratio": score_ratio
    }


def score_resume(text, extraction_ok):
    """
    Returns (score: int 0-100, feedback: dict) — the full ATS checklist result.
    """
    if not extraction_ok:
        return 0, {
            "extraction": "failed",
            "message": "Could not extract readable text — likely a scanned image or non-standard format."
        }

    contact = check_contact_info(text)
    sections = check_sections(text)
    keywords = check_keyword_density(text)

    # Weighted scoring
    score = 0
    score += 20 if extraction_ok else 0
    score += 20 if contact["passed"] else (10 if contact["email_found"] or contact["phone_found"] else 0)
    score += 30 * sections["score_ratio"]
    score += 30 * keywords["score_ratio"]

    feedback = {
        "extraction": "ok",
        "contact_info": contact,
        "sections": sections,
        "keyword_density": keywords,
        "overall_score": round(score, 1)
    }

    return round(score, 1), feedback