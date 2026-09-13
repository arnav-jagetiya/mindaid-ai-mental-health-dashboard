from src.features.ai.domain_guard import is_relevant_to_wellbeing

cases = [
    ("What is photosynthesis?", [], False),
    ("Can you explain quantum mechanics?", [], False),
    ("I've been feeling really overwhelmed with college.", [], True),
    ("I can't sleep because I keep worrying about exams.", [], True),
    ("Can you give me a grounding exercise?", [], True),
    ("What are some ways to calm down when I'm anxious?", [], True),
    ("I'm feeling lonely and don't know what to do.", [], True),
    ("Write a Python program that sorts a list.", [], False),
    ("What should I do tonight?", [{"content": "I'm really stressed about my exams."}], True),
    ("What is photosynthesis?", [{"content": "I'm really stressed about my exams."}], False),
    ("Who invented the telephone?", [], False),
    ("I'm exhausted.", [], True),
    ("How can I deal with this?", [{"content": "I'm exhausted."}], True),
    ("What is a panic attack?", [], True),
]

all_passed = True
for msg, hist, expected in cases:
    res = is_relevant_to_wellbeing(msg, hist)
    print(f"[{'PASS' if res == expected else 'FAIL'}] '{msg}' -> Expected {expected}, Got {res}")
    if res != expected:
        all_passed = False

if all_passed:
    print("\nALL TESTS PASSED!")
else:
    print("\nSOME TESTS FAILED.")
