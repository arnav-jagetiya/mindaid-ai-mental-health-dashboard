import asyncio
import json
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker
from src.features.ai.service import handle_chat
from src.features.auth.domain.models.user import User
from src.shared.database.base import Base

import os
from dotenv import load_dotenv
load_dotenv()

async def main():
    engine = create_async_engine(os.getenv("DATABASE_URL"))
    async_session = async_sessionmaker(engine, expire_on_commit=False)
    
    async with async_session() as session:
        # Get a user
        from sqlalchemy import select
        res = await session.execute(select(User).limit(1))
        user = res.scalar_one_or_none()
        if not user:
            print("No user found")
            return
            
        print("Testing: 'what to do when i feel stressed'")
        resp = await handle_chat(session, user.id, "what to do when i feel stressed")
        print("\n\nRESPONSE:\n")
        print(resp.model_dump_json(indent=2))

asyncio.run(main())
