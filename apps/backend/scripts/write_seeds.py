import json

data = {
  "categories": [
    {
      "name": "crisis_support",
      "display_name": "Crisis Support & Helplines",
      "icon": "shield-alert",
      "display_order": 1
    },
    {
      "name": "anxiety",
      "display_name": "Anxiety & Panic Relief",
      "icon": "heart-pulse",
      "display_order": 2
    },
    {
      "name": "grounding_exercises",
      "display_name": "Breathing & Grounding Exercises",
      "icon": "wind",
      "display_order": 3
    },
    {
      "name": "sleep_hygiene",
      "display_name": "Sleep & Recovery",
      "icon": "moon",
      "display_order": 4
    },
    {
      "name": "student_stress",
      "display_name": "Student & Academic Stress",
      "icon": "book-open",
      "display_order": 5
    },
    {
      "name": "mindfulness",
      "display_name": "Mindfulness & Wellbeing",
      "icon": "sun",
      "display_order": 6
    }
  ],
  "resources": [
    {
      "slug": "emergency-112-india",
      "category_name": "crisis_support",
      "title": "Emergency Services (Police, Fire, Ambulance)",
      "description": "National Emergency Number in India. Use this number ONLY for immediate, life-threatening physical emergencies or when immediate police/medical intervention is required.\n\nThis is NOT a mental health counselling helpline.",
      "content_type": "HELPLINE",
      "source": "OFFICIAL",
      "url": "tel:112",
      "language": "en",
      "estimated_read_time_minutes": 1,
      "tags": ["crisis", "emergency", "ambulance", "india", "112"],
      "is_featured": True,
      "display_order": 1
    },
    {
      "slug": "national-tele-manas-helpline-india",
      "category_name": "crisis_support",
      "title": "Tele-MANAS National Mental Health Helpline",
      "description": "National Tele Mental Health Programme of India. 24/7 free toll-free mental health helpline service initiated by the Ministry of Health & Family Welfare, Government of India.\n\nProvides immediate basic counselling and mental health support, and links to professional psychiatric care.\n\nAvailable:\n14416\n1800-89-14416",
      "content_type": "HELPLINE",
      "source": "NIMHANS",
      "url": "tel:14416",
      "language": "hi",
      "estimated_read_time_minutes": 1,
      "tags": ["crisis", "helpline", "tele-manas", "emergency", "india"],
      "is_featured": True,
      "display_order": 2
    },
    {
      "slug": "kiran-mental-health-rehabilitation-helpline",
      "category_name": "crisis_support",
      "title": "KIRAN Mental Health Helpline",
      "description": "24/7 national helpline by the Ministry of Social Justice and Empowerment offering early screening, psychological support, and crisis management for mental health issues.\n\nToll-Free Number: 1800-599-0019",
      "content_type": "HELPLINE",
      "source": "OFFICIAL",
      "url": "tel:18005990019",
      "language": "en",
      "estimated_read_time_minutes": 1,
      "tags": ["crisis", "helpline", "kiran", "emergency", "india"],
      "is_featured": False,
      "display_order": 3
    },
    {
      "slug": "5-4-3-2-1-grounding-technique",
      "category_name": "grounding_exercises",
      "title": "5-4-3-2-1 Grounding Technique",
      "description": "A brief grounding exercise that directs attention toward present sensory experiences to help manage overwhelming panic or anxiety.\n\nHow to practice:\n• 5 things you can see around you.\n• 4 things you can touch or feel (e.g., your clothes, the chair, the ground).\n• 3 things you can hear (e.g., traffic, birds, hum of an AC).\n• 2 things you can smell.\n• 1 thing you can taste.\n\nNote: If this exercise doesn't feel helpful, pause and try another grounding strategy or reach out to someone you trust. This is general wellbeing guidance, not a medical treatment.",
      "content_type": "EXERCISE",
      "source": "INTERNAL",
      "url": None,
      "language": "en",
      "estimated_read_time_minutes": 3,
      "tags": ["grounding", "panic", "anxiety", "first-aid", "sensory"],
      "is_featured": True,
      "display_order": 1
    },
    {
      "slug": "box-breathing-stress-management",
      "category_name": "grounding_exercises",
      "title": "Box Breathing Method for Deep Calm",
      "description": "A simple and powerful breathing technique to calm your autonomic nervous system when feeling stressed or overwhelmed.\n\nInstructions:\n1. Sit comfortably in a chair with your feet flat on the floor.\n2. Breathe in gently through your nose for 4 seconds.\n3. Hold your breath for 4 seconds.\n4. Exhale gently through your mouth for 4 seconds.\n5. Hold your breath for 4 seconds.\n6. Repeat for 4 to 5 cycles.\n\nCaution: Stop if you feel uncomfortable, dizzy, or light-headed and return to normal breathing.",
      "content_type": "EXERCISE",
      "source": "INTERNAL",
      "url": None,
      "language": "en",
      "estimated_read_time_minutes": 4,
      "tags": ["breathing", "box-breathing", "calm", "stress", "focus"],
      "is_featured": False,
      "display_order": 2
    },
    {
      "slug": "sleep-hygiene-basics",
      "category_name": "sleep_hygiene",
      "title": "Sleep Hygiene: Train Your Brain for Better Sleep",
      "description": "Good sleep hygiene helps regulate your circadian rhythm and improves sleep quality. Here is some practical, general sleep-hygiene guidance:\n\n• Keep a consistent schedule: Go to bed and wake up at the same time every day, even on weekends.\n• Optimize your environment: Make your bedroom quiet, dark, and comfortably cool.\n• Reduce screens: Avoid bright screens (phones, laptops) at least 30-60 minutes before bed to allow melatonin production.\n• Mind your intake: Avoid heavy meals, caffeine, and alcohol close to bedtime.\n• Wind-down routine: Do a relaxing activity before bed, such as reading or listening to calm music.\n• Get daytime light: Exposure to natural sunlight during the day helps keep your internal clock healthy.\n\nNote: This is general wellbeing information. If you suffer from chronic insomnia, consult a healthcare professional.",
      "content_type": "ARTICLE",
      "source": "INTERNAL",
      "url": None,
      "language": "en",
      "estimated_read_time_minutes": 5,
      "tags": ["sleep", "insomnia", "rest", "circadian", "hygiene"],
      "is_featured": True,
      "display_order": 1
    },
    {
      "slug": "who-doing-what-matters-in-times-of-stress",
      "category_name": "anxiety",
      "title": "Doing What Matters in Times of Stress",
      "description": "An official WHO illustrated guide for coping with stress. It includes practical self-help techniques, grounding exercises, and psychological first-aid tools developed by the World Health Organization.",
      "content_type": "ARTICLE",
      "source": "WHO",
      "url": "https://www.who.int/publications/i/item/9789240003927",
      "language": "en",
      "estimated_read_time_minutes": 15,
      "tags": ["stress", "anxiety", "who", "coping", "guide"],
      "is_featured": True,
      "display_order": 1
    },
    {
      "slug": "student-exam-stress-management",
      "category_name": "student_stress",
      "title": "Managing Academic & Exam Stress",
      "description": "Exams and assignments can trigger significant anxiety. Follow these steps to manage academic pressure:\n\n1. Break it down: Divide large study blocks into 25-minute focused sessions (Pomodoro technique).\n2. Don't sacrifice sleep: Pulling all-nighters reduces cognitive retention. Aim for 7-8 hours of sleep before an exam.\n3. Stay active: Even a 15-minute walk can clear mental fog.\n4. Talk to someone: If you feel overwhelmed, reach out to a university counselor or a trusted professor.\n\nRemember: Your grades do not define your worth. Prioritize your mental health.",
      "content_type": "ARTICLE",
      "source": "INTERNAL",
      "url": None,
      "language": "en",
      "estimated_read_time_minutes": 6,
      "tags": ["student", "exam", "academic", "stress", "study"],
      "is_featured": True,
      "display_order": 1
    },
    {
      "slug": "progressive-muscle-relaxation",
      "category_name": "mindfulness",
      "title": "Progressive Muscle Relaxation (PMR)",
      "description": "Progressive Muscle Relaxation (PMR) involves tensing and releasing different muscle groups to lower physical tension.\n\nHow to practice:\n1. Find a quiet place to sit or lie down.\n2. Close your eyes and take a few deep breaths.\n3. Start with your feet: Tense the muscles in your toes for 5 seconds, then completely release and relax for 10 seconds.\n4. Move up your body: Tense and relax your calves, thighs, stomach, chest, arms, hands, neck, and finally your face.\n5. Notice the contrast between tension and relaxation.\n\nThis technique is highly effective before sleep or after a stressful event.",
      "content_type": "EXERCISE",
      "source": "INTERNAL",
      "url": None,
      "language": "en",
      "estimated_read_time_minutes": 10,
      "tags": ["relaxation", "muscle", "tension", "mindfulness", "stress"],
      "is_featured": False,
      "display_order": 1
    },
    {
      "slug": "nimhans-positive-mental-health",
      "category_name": "mindfulness",
      "title": "Promoting Positive Mental Health",
      "description": "Official resources and guides from NIMHANS (National Institute of Mental Health and Neurosciences) on promoting wellbeing, resilience, and positive mental health in daily life.",
      "content_type": "ARTICLE",
      "source": "NIMHANS",
      "url": "https://nimhans.ac.in/positive-psychology/",
      "language": "en",
      "estimated_read_time_minutes": 12,
      "tags": ["wellbeing", "resilience", "nimhans", "positive-psychology"],
      "is_featured": False,
      "display_order": 2
    }
  ]
}

with open("c:/Users/arnav/Dev/Projects/Project 3/ai-mental-health-dashboard/apps/backend/src/features/resources/seeds/resources.json", "w") as f:
    json.dump(data, f, indent=2)
print("Saved resources.json!")
