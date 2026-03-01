"""Seed script: python -m scripts.seed"""

import asyncio
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.config import settings
from app.core.security import hash_password
from app.models import Base, User, DataRecord


USERS = [
    {"email": "admin@example.com", "password": "Admin123!", "role": "admin"},
    {"email": "editor@example.com", "password": "Editor123!", "role": "read_write"},
    {"email": "viewer@example.com", "password": "Viewer123!", "role": "read_only"},
]

DATA_RECORDS = [
    {"title": "Meeting Notes 3/14", "content": "Talked about the project timeline. Deadline is end of April."},
    {"title": "Grocery List", "content": "Milk, eggs, bread, coffee, pasta sauce."},
    {"title": "CS 374 Study Guide", "content": "Review chapters 5-8 for the midterm. Focus on NP-completeness."},
    {"title": "Apartment Stuff", "content": "Landlord is fixing the dishwasher on Thursday."},
    {"title": "Workout Plan", "content": "Mon/Wed/Fri: upper body. Tue/Thu: cardio + legs."},
    {"title": "Book Recommendations", "content": "Dune, The Martian, Project Hail Mary. All solid."},
    {"title": "Random Ideas", "content": "Build a budget tracker app. Maybe use React + FastAPI."},
]


async def seed():
    engine = create_async_engine(settings.DATABASE_URL, echo=False)
    session_factory = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

    async with session_factory() as session:
        created_users = []
        for user_data in USERS:
            result = await session.execute(
                select(User).where(User.email == user_data["email"])
            )
            existing = result.scalar_one_or_none()
            if existing:
                print(f"  User {user_data['email']} already exists, skipping.")
                created_users.append(existing)
                continue

            user = User(
                email=user_data["email"],
                password_hash=hash_password(user_data["password"]),
                role=user_data["role"],
            )
            session.add(user)
            await session.flush()
            created_users.append(user)
            print(f"  Created {user_data['role']}: {user_data['email']}")

        read_write_user = next(u for u in created_users if u.role == "read_write")
        for record_data in DATA_RECORDS:
            record = DataRecord(
                title=record_data["title"],
                content=record_data["content"],
                created_by=read_write_user.id,
            )
            session.add(record)
            print(f"  Created record: {record_data['title']}")

        await session.commit()

    await engine.dispose()
    print("\nSeed complete!")


if __name__ == "__main__":
    print("Seeding database...")
    asyncio.run(seed())
