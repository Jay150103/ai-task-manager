from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import json
from database import get_db
from models import User, Task
from schemas import AIRequest, AIResponse
from auth import get_current_user
from config import settings

router = APIRouter(prefix="/api/ai", tags=["AI"])


@router.post("/suggest", response_model=AIResponse)
async def get_ai_suggestions(
    request: AIRequest,
    current_user: User = Depends(get_current_user)
):
    """Get AI-generated subtasks and enhanced description for a task."""
    if not settings.OPENAI_API_KEY or settings.OPENAI_API_KEY == "your-openai-api-key-here":
        # Return mock data if no API key is configured
        return AIResponse(
            subtasks=[
                f"Research and plan approach for: {request.task_title}",
                "Break down into smaller milestones",
                "Set up necessary tools and environment",
                "Execute the main implementation",
                "Review and test the results",
                "Document your work"
            ],
            enhanced_description=f"This task involves {request.task_title}. "
                                  f"Focus on completing it step by step with clear milestones. "
                                  f"Ensure quality at each stage before moving forward."
        )

    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)

        prompt = f"""You are a productivity assistant. For the following task, provide:
1. A list of 5-6 specific, actionable subtasks
2. An enhanced, clear description (2-3 sentences)

Task Title: {request.task_title}
Task Description: {request.task_description or 'Not provided'}

Respond ONLY with valid JSON in this exact format:
{{
  "subtasks": ["subtask 1", "subtask 2", "subtask 3", "subtask 4", "subtask 5"],
  "enhanced_description": "Enhanced description here."
}}"""

        response = await client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=500
        )

        content = response.choices[0].message.content.strip()
        data = json.loads(content)
        return AIResponse(**data)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")


@router.post("/save-subtasks/{task_id}")
async def save_subtasks_to_task(
    task_id: int,
    subtasks: list,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Save AI-generated subtasks to a task."""
    result = await db.execute(
        select(Task).where(Task.id == task_id, Task.owner_id == current_user.id)
    )
    task = result.scalar_one_or_none()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task.ai_subtasks = json.dumps(subtasks)
    await db.commit()
    return {"message": "Subtasks saved successfully"}
