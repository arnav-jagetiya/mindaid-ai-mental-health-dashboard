import asyncio
import uuid
from datetime import datetime, timedelta, timezone
from sqlalchemy import select
from src.main import app
from src.shared.database.session import AsyncSessionLocal
from src.features.auth.domain.models.user import User
from src.features.mood.domain.models.mood import MoodEntry
from src.features.journal.domain.models.journal import JournalEntry

async def seed_demo_data():
    email = "journal.test@example.com"
    
    async with AsyncSessionLocal() as session:
        # Find the user
        result = await session.execute(select(User).where(User.email == email))
        user = result.scalar_one_or_none()
        
        if not user:
            print(f"User {email} not found. Cannot seed data.")
            return

        print(f"Seeding data for {email} (ID: {user.id})")

        # Check if already seeded to prevent endless duplication
        # We'll check if they have more than 20 mood entries in the last 45 days
        forty_five_days_ago = datetime.now(timezone.utc) - timedelta(days=45)
        
        result = await session.execute(
            select(MoodEntry)
            .where(MoodEntry.user_id == user.id)
            .where(MoodEntry.entry_date >= forty_five_days_ago.date())
        )
        existing_moods = result.scalars().all()
        
        if len(existing_moods) > 20:
            print("Account already has sufficient demo data. Skipping seed to prevent duplication.")
            return

        # Delete existing entries for this user in this period for a clean slate
        for m in existing_moods:
            await session.delete(m)
            
        result = await session.execute(
            select(JournalEntry)
            .where(JournalEntry.user_id == user.id)
            .where(JournalEntry.entry_date >= forty_five_days_ago.date())
        )
        existing_journals = result.scalars().all()
        for j in existing_journals:
            await session.delete(j)
            
        await session.commit()
        print("Cleared old data for the period. Generating new realistic dataset...")

        now = datetime.now(timezone.utc)
        
        # 1. Generate Mood Entries (35 entries over 45 days)
        # Pattern: earlier period (days -45 to -20) -> higher stress (3-5), lower mood (2-3), poor sleep (4-6h)
        # Pattern: recent period (days -19 to 0) -> lower stress (1-3), higher mood (3-5), better sleep (6-8h)
        
        import random
        random.seed(42) # Deterministic for consistent demo data

        moods_to_add = []
        journals_to_add = []
        
        # We will pick 35 random days out of the 45 to have a mood entry
        days_offset = sorted(random.sample(range(0, 46), 35))
        
        for offset in days_offset:
            entry_date = (now - timedelta(days=45 - offset)).date()
            is_early = offset < 25 # first ~25 days of the 45 day period
            
            if is_early:
                mood = random.choice([2, 2, 3, 3, 4])
                stress = random.choice([3, 4, 4, 5])
                energy = random.choice([1, 2, 2, 3])
                sleep = random.choice([4.5, 5.0, 5.5, 6.0])
                notes = random.choice(["Feeling overwhelmed today.", "Didn't sleep well.", "Stressed about upcoming deadlines.", "Just okay.", "Tired."])
            else:
                mood = random.choice([3, 4, 4, 5])
                stress = random.choice([1, 2, 2, 3])
                energy = random.choice([3, 3, 4, 5])
                sleep = random.choice([6.5, 7.0, 7.5, 8.0])
                notes = random.choice(["Had a good day.", "Feeling much better.", "Got a lot done.", "Relaxing evening.", "Good workout today."])
                
            # Occasional bad day in good period or good day in bad period for realism
            if random.random() < 0.1:
                mood = 5 if is_early else 2
                stress = 1 if is_early else 5
                
            mood_entry = MoodEntry(
                id=uuid.uuid4(),
                user_id=user.id,
                mood_score=mood,
                energy_level=energy,
                stress_level=stress,
                sleep_hours=sleep,
                notes=notes,
                source="MANUAL",
                entry_date=entry_date,
                created_at=datetime.combine(entry_date, datetime.min.time()).replace(tzinfo=timezone.utc),
                updated_at=datetime.combine(entry_date, datetime.min.time()).replace(tzinfo=timezone.utc),
                is_deleted=False
            )
            moods_to_add.append(mood_entry)

        # 2. Generate Journal Entries (12 entries)
        journal_templates = [
            ("Morning Reflection", "Woke up feeling a bit anxious about the day ahead, but trying to focus on what I can control.", ["reflection", "stress"]),
            ("Small Wins", "Managed to finish that report today. It feels good to have it off my plate. Need to remember to celebrate these little moments.", ["work", "personal"]),
            ("Difficult Day", "Everything felt heavy today. I couldn't concentrate and felt irritated. Going to try to get some extra sleep tonight.", ["stress", "personal"]),
            ("Exam Preparation", "Spent 4 hours studying. Feeling prepared but still nervous. Taking breaks really helped.", ["study", "stress"]),
            ("Productive Afternoon", "Got into a great flow state this afternoon. It's amazing what a good night's sleep does for my focus.", ["work", "reflection"]),
            ("Feeling Overwhelmed", "There are too many things competing for my attention right now. I need to prioritize and say no to some things.", ["stress", "reflection"]),
            ("Weekend Reset", "Spent the day offline. Walked in the park, read a book. Feeling completely recharged for the week.", ["personal", "gratitude"]),
            ("Things I'm Grateful For", "1. Good coffee. 2. A supportive team. 3. My health. Trying to keep perspective.", ["gratitude", "reflection"]),
            ("Project Progress", "Made a breakthrough on the project. The new approach is working perfectly.", ["work", "personal"]),
            ("Uneasy Feeling", "Can't quite put my finger on it, but I feel restless today. Maybe I need to get out and exercise.", ["stress", "personal"]),
            ("Catching Up", "Finally had time to catch up with old friends. Laughed so much. Social connection is definitely something I need to prioritize more.", ["personal", "gratitude"]),
            ("Looking Forward", "Excited about the new opportunities coming up. Trying to maintain this positive momentum.", ["reflection", "gratitude"])
        ]
        
        # Pick 12 random days out of the 45 for journals
        journal_days_offset = sorted(random.sample(range(0, 46), 12))
        
        from src.features.journal.domain.models.tag import Tag
        
        # Get existing tags or create them
        tag_cache = {}
        
        for i, offset in enumerate(journal_days_offset):
            entry_date = (now - timedelta(days=45 - offset)).date()
            title, content, tag_names = journal_templates[i % len(journal_templates)]
            
            word_count = len(content.split())
            
            tag_objects = []
            for tag_name in tag_names:
                if tag_name not in tag_cache:
                    result = await session.execute(select(Tag).where(Tag.name == tag_name))
                    tag = result.scalar_one_or_none()
                    if not tag:
                        tag = Tag(id=uuid.uuid4(), name=tag_name)
                        session.add(tag)
                    tag_cache[tag_name] = tag
                tag_objects.append(tag_cache[tag_name])
            
            journal_entry = JournalEntry(
                id=uuid.uuid4(),
                user_id=user.id,
                title=title,
                content=content,
                mood_score=None, # Optional
                word_count=word_count,
                tags=tag_objects,
                entry_date=entry_date,
                created_at=datetime.combine(entry_date, datetime.min.time()).replace(tzinfo=timezone.utc),
                updated_at=datetime.combine(entry_date, datetime.min.time()).replace(tzinfo=timezone.utc),
                is_deleted=False
            )
            journals_to_add.append(journal_entry)

        session.add_all(moods_to_add)
        session.add_all(journals_to_add)
        await session.commit()
        
        print(f"Successfully seeded {len(moods_to_add)} mood entries and {len(journals_to_add)} journal entries.")

if __name__ == "__main__":
    asyncio.run(seed_demo_data())
