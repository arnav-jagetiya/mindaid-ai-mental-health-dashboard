import re

WELLBEING_KEYWORDS = {
    # Emotions
    "stress", "stressed", "stressful", "anxiety", "anxious", "panic", "overwhelm",
    "overwhelmed", "sad", "sadness", "depressed", "depression", "lonely", "loneliness",
    "alone", "angry", "anger", "frustrated", "frustration", "scared", "fear", "afraid",
    "hopeless", "worthless", "guilt", "guilty", "shame", "ashamed", "worried", "worry",
    "worrying", "nervous", "nervousness", "dread", "dreading", "numb", "numbness",
    "empty", "emptiness", "burnout", "burnt out", "tired", "exhausted", "exhaustion",
    "fatigue", "fatigued", "upset", "crying", "cry", "tears",
    
    # Mental Health / Therapy
    "mental health", "therapy", "therapist", "counseling", "counselor", "psychiatrist",
    "psychologist", "medication", "meds", "antidepressant", "diagnosis", "diagnosed",
    "trauma", "ptsd", "adhd", "ocd", "bipolar", "schizophrenia", "autism", "neurodivergent",
    "mental illness", "disorder", "symptom", "symptoms", "trigger", "triggered",
    
    # Coping / Wellbeing
    "coping", "cope", "grounding", "grounded", "breathing", "breathe", "meditation",
    "meditate", "mindfulness", "mindful", "relax", "relaxation", "calm", "calm down",
    "peace", "peaceful", "sleep", "sleeping", "insomnia", "nightmares", "dreams",
    "journal", "journaling", "diary", "reflect", "reflection", "habit", "habits",
    "routine", "exercise", "workout", "diet", "eating", "food", "appetite", "weight",
    "health", "healthy", "self-care", "self care", "boundaries", "boundary",
    "relationships", "relationship", "friend", "friends", "family", "parents",
    "partner", "breakup", "divorce", "grief", "grieving", "loss",
    
    # Academic / Work Stress
    "exam", "exams", "test", "tests", "study", "studying", "assignment", "assignments",
    "college", "university", "school", "grades", "failing", "fail", "pass", "career",
    "job", "work", "boss", "colleague", "coworker", "interview", "unemployed",

    # Ambiguous / General Help Seeking
    "help", "help me", "support", "advice", "suggest", "suggestion", "tips", "ideas",
    "what should i do", "how can i", "how do i", "struggling", "struggle", "hard time",
    "tough time", "difficult", "difficulty", "feel", "feeling", "feels", "felt",
    "hurts", "pain", "deal with", "dealing with", "handle", "handling",
}

REJECTION_PATTERNS = [
    r"^(what|who|where|when|why|how)\s+is\s+(?!my|the\s+point|this).*",
    r"^(what|who|where|when|why|how)\s+are\s+(?!my|these).*",
    r"^(what|who|where|when|why|how)\s+was\s+.*",
    r"^(what|who|where|when|why|how)\s+were\s+.*",
    r"^(what|who|where|when|why|how)\s+did\s+(?!i).*",
    r"^(what|who|where|when|why|how)\s+does\s+(?!this|it\s+feel).*",
    r"^who\s+(invented|is|was|wrote|directed|played|sang|won).*",
    r"^write\s+(a|my|an|the)\s+(python|c\+\+|java|script|program|code|essay|assignment|paper|poem|story).*",
    r"^explain\s+(quantum|physics|math|biology|chemistry|history|economics|the\s+theory|newton).*",
    r"^solve\s+(this\s+)?(math|problem|equation).*",
    r"^translate\s+.*",
    r"^calculate\s+.*",
]

compiled_rejections = [re.compile(p, re.IGNORECASE) for p in REJECTION_PATTERNS]

def is_relevant_to_wellbeing(message: str, history: list[dict]) -> bool:
    """
    Determine if a message is reasonably related to mental health/wellbeing.
    Returns True if ALLOW, False if REJECT.
    """
    msg_lower = message.lower()
    
    # 1. Explicit rejection patterns
    for pattern in compiled_rejections:
        if pattern.match(msg_lower):
            # Exception: if it ALSO contains a strong wellbeing keyword, allow it.
            # (e.g. "Why is my anxiety so bad?")
            has_wellbeing = False
            for keyword in WELLBEING_KEYWORDS:
                if re.search(r'\b' + re.escape(keyword) + r'\b', msg_lower):
                    has_wellbeing = True
                    break
            if not has_wellbeing:
                return False

    # 2. Direct wellbeing match
    for keyword in WELLBEING_KEYWORDS:
        if re.search(r'\b' + re.escape(keyword) + r'\b', msg_lower):
            return True
            
    # 3. Contextual wellbeing match
    # Check if the last 3 messages contain wellbeing context
    context_msgs = history[-3:] if history else []
    for ctx_msg in context_msgs:
        ctx_lower = ctx_msg.get("content", "").lower()
        for keyword in WELLBEING_KEYWORDS:
            if re.search(r'\b' + re.escape(keyword) + r'\b', ctx_lower):
                return True

    # 4. If no wellbeing context, and no direct wellbeing match, but it didn't hit a strong rejection pattern?
    # It might be "Hi", "Hello", "Yes", "No", "Thanks". We should allow conversational fillers.
    fillers = {"hi", "hello", "hey", "yes", "no", "ok", "okay", "thanks", "thank you", "good", "bad", "maybe", "i don't know", "idk"}
    if msg_lower.strip('.,!? ') in fillers:
        return True

    # Default to REJECT for clearly unrelated random statements without context.
    return False

def get_domain_boundary_response() -> str:
    return "I'm designed specifically to help with mental wellbeing, emotional support, and mental-health first-aid. I can't help with general questions like that. If there's something you're dealing with emotionally or mentally, though, I'm happy to help."
