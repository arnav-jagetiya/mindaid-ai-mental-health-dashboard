import asyncio
from sqlalchemy import select
from src.shared.database.session import AsyncSessionLocal
from src.features.auth.domain.models.user import User
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def test():
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).where(User.email == 'journal.test@example.com'))
        user = result.scalar_one_or_none()
        if user:
            print(f'User found: {user.email}')
            for p in ['password', 'Password123!', 'SecurePassword123!', 'demo', 'demo123', 'journal.test', 'journal_test', 'demo-password', 'MindAid2026', 'mindaid']:
                if pwd_context.verify(p, user.password_hash):
                    print(f'MATCH: Password is {p}')
                    return
            print('Password not found in common list. Hash:', user.password_hash)
        else:
            print('User not found in DB.')

asyncio.run(test())
