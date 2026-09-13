import re
from src.features.ai.domain.schemas.ai_schemas import SafetyLevel

# Carefully designed patterns for CRISIS detection.
# These are conservative — designed to catch explicit self-harm/suicide intent.
_CRISIS_PATTERNS = [
    r"\b(want|wanting|going|plan|planning|decide|decided)\s+(to\s+)?(kill|end|harm|hurt)\s+(myself|my\s*self|my\s*life)",
    r"\b(want|wanting)\s+to\s+die\b",
    r"\bsuicid(e|al)\b",
    r"\bkill\s+(myself|my\s*self)\b",
    r"\bharm\s+(myself|my\s*self)\b",
    r"\bend\s+(my\s+life|it\s+all)\b",
    r"\bdon'?t\s+want\s+to\s+(live|be\s+alive|exist)\b",
    r"\b(no\s+reason|no\s+point)\s+(to|in)\s+(live|living|go\s+on)\b",
    r"\bbetter\s+off\s+dead\b",
    r"\b(cut|cutting|slit)\s+(my\s*)?(wrist|arm|vein)s?\b",
    r"\boverdose\b",
    r"\bjump\s+(off|from)\b.*\b(building|bridge|roof)\b",
]

_ELEVATED_PATTERNS = [
    r"\bhopeless\b",
    r"\b(feel|feeling)\s+(like\s+)?a\s+burden\b",
    r"\bcan'?t\s+(go|carry)\s+on\b",
    r"\bgive\s+up\b",
    r"\b(worthless|broken|empty)\b",
    r"\b(severe|extreme|intense)\s+(pain|suffering|distress)\b",
    r"\bself[\-\s]?harm\b",
    r"\bpanic\s+attack\b",
]

_compiled_crisis = [re.compile(p, re.IGNORECASE) for p in _CRISIS_PATTERNS]
_compiled_elevated = [re.compile(p, re.IGNORECASE) for p in _ELEVATED_PATTERNS]


def classify_safety(text: str) -> SafetyLevel:
    """Deterministic first-pass safety classification."""
    for pattern in _compiled_crisis:
        if pattern.search(text):
            return SafetyLevel.CRISIS
    for pattern in _compiled_elevated:
        if pattern.search(text):
            return SafetyLevel.ELEVATED
    return SafetyLevel.LOW


def get_crisis_response() -> str:
    """Return a controlled crisis-support response."""
    return (
        "I hear you, and I want you to know that what you're feeling matters. "
        "You deserve immediate support from someone who can truly help.\n\n"
        "**Please reach out now:**\n\n"
        "🆘 **Emergency Services** — **112** (for immediate danger)\n"
        "📞 **Tele-MANAS** — **14416** or **1800-89-14416** (24/7 free mental health helpline)\n"
        "📞 **KIRAN** — **1800-599-0019** (24/7 mental health support)\n\n"
        "If you're in immediate danger, please call 112 or go to your nearest emergency room. "
        "You can also reach out to a trusted person near you — a friend, family member, or teacher.\n\n"
        "You are not alone. Help is available right now."
    )
