import uuid
from datetime import datetime
from typing import Optional
from enum import Enum
from pydantic import BaseModel, Field


class SafetyLevel(str, Enum):
    LOW = "LOW"
    ELEVATED = "ELEVATED"
    CRISIS = "CRISIS"


class AIIntent(str, Enum):
    GENERAL_SUPPORT = "general_support"
    STRESS = "stress"
    ANXIETY = "anxiety"
    GROUNDING = "grounding"
    BREATHING = "breathing"
    SLEEP = "sleep"
    STUDY_STRESS = "study_stress"
    MOOD_REFLECTION = "mood_reflection"
    JOURNAL_REFLECTION = "journal_reflection"
    RESOURCE_REQUEST = "resource_request"
    CRISIS = "crisis"
    UNKNOWN = "unknown"


class ChatRequest(BaseModel):
    conversation_id: Optional[uuid.UUID] = None
    message: str = Field(..., min_length=1, max_length=2000)


class AIResponseData(BaseModel):
    message: str
    suggestions: list[str] = Field(default_factory=list)
    resource_ids: list[str] = Field(default_factory=list)
    intent: str = "general_support"
    safety_level: SafetyLevel = SafetyLevel.LOW
    requires_human_support: bool = False


class ChatResponse(BaseModel):
    conversation_id: uuid.UUID
    ai_response: AIResponseData


class MessageRead(BaseModel):
    id: uuid.UUID
    role: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


class ConversationRead(BaseModel):
    id: uuid.UUID
    title: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ConversationDetail(ConversationRead):
    messages: list[MessageRead] = Field(default_factory=list)
