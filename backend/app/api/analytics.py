from fastapi import APIRouter, HTTPException, Depends
from datetime import datetime
from bson import ObjectId

from app.core.database import get_database
from app.schemas.schemas import AnalyticsEvent
from app.services.auth_service import get_current_user_id

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.post("/track")
async def track_event(event: AnalyticsEvent):
    db = get_database()
    
    if not ObjectId.is_valid(event.page_id):
        raise HTTPException(status_code=400, detail="Invalid page ID")
    
    page = await db.pages.find_one({"_id": ObjectId(event.page_id)})
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    
    event_doc = {
        "page_id": event.page_id,
        "event_type": event.event_type,
        "event_data": event.event_data,
        "visitor_id": event.visitor_id,
        "created_at": datetime.utcnow()
    }
    
    await db.analytics.insert_one(event_doc)
    
    return {"message": "Event tracked"}


@router.get("/page/{page_id}")
async def get_page_analytics(
    page_id: str,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    if not ObjectId.is_valid(page_id):
        raise HTTPException(status_code=400, detail="Invalid page ID")
    
    page = await db.pages.find_one({"_id": ObjectId(page_id)})
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    
    project = await db.projects.find_one({
        "_id": ObjectId(page["project_id"]),
        "user_id": user_id
    })
    if not project:
        raise HTTPException(status_code=404, detail="Page not found")
    
    total_events = await db.analytics.count_documents({"page_id": page_id})
    view_count = await db.analytics.count_documents({
        "page_id": page_id,
        "event_type": "page_view"
    })
    
    unique_visitors = await db.analytics.distinct(
        "visitor_id",
        {"page_id": page_id, "visitor_id": {"$ne": None}}
    )
    
    return {
        "page_id": page_id,
        "total_events": total_events,
        "view_count": view_count,
        "unique_visitors": len(unique_visitors)
    }
