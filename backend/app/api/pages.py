from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId
from datetime import datetime

from app.core.database import get_database
from app.schemas.schemas import PageCreate, PageUpdate, PageResponse
from app.services.auth_service import get_current_user_id

router = APIRouter(prefix="/pages", tags=["pages"])


@router.post("/", response_model=PageResponse)
async def create_page(
    page_data: PageCreate,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    if not ObjectId.is_valid(page_data.project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    project = await db.projects.find_one({
        "_id": ObjectId(page_data.project_id),
        "user_id": user_id
    })
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    existing = await db.pages.find_one({
        "project_id": page_data.project_id,
        "slug": page_data.slug
    })
    if existing:
        raise HTTPException(status_code=400, detail="Page with this slug already exists")
    
    page_doc = {
        "project_id": page_data.project_id,
        "slug": page_data.slug,
        "title": page_data.title,
        "blocks": [],
        "seo": {},
        "is_published": False,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.pages.insert_one(page_doc)
    
    return PageResponse(
        id=str(result.inserted_id),
        project_id=page_doc["project_id"],
        slug=page_doc["slug"],
        title=page_doc["title"],
        blocks=page_doc["blocks"],
        seo=page_doc["seo"],
        is_published=page_doc["is_published"],
        created_at=page_doc["created_at"],
        updated_at=page_doc["updated_at"]
    )


@router.get("/by-project/{project_id}", response_model=List[PageResponse])
async def get_pages_by_project(
    project_id: str,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    project = await db.projects.find_one({
        "_id": ObjectId(project_id),
        "user_id": user_id
    })
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    
    cursor = db.pages.find({"project_id": project_id}).sort("created_at", -1)
    pages = []
    
    async for page in cursor:
        pages.append(PageResponse(
            id=str(page["_id"]),
            project_id=page["project_id"],
            slug=page["slug"],
            title=page["title"],
            blocks=page.get("blocks", []),
            seo=page.get("seo", {}),
            is_published=page.get("is_published", False),
            created_at=page["created_at"],
            updated_at=page["updated_at"]
        ))
    
    return pages


@router.get("/{page_id}", response_model=PageResponse)
async def get_page(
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
    
    return PageResponse(
        id=str(page["_id"]),
        project_id=page["project_id"],
        slug=page["slug"],
        title=page["title"],
        blocks=page.get("blocks", []),
        seo=page.get("seo", {}),
        is_published=page.get("is_published", False),
        created_at=page["created_at"],
        updated_at=page["updated_at"]
    )


@router.patch("/{page_id}", response_model=PageResponse)
async def update_page(
    page_id: str,
    update_data: PageUpdate,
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
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await db.pages.find_one_and_update(
        {"_id": ObjectId(page_id)},
        {"$set": update_dict},
        return_document=True
    )
    
    return PageResponse(
        id=str(result["_id"]),
        project_id=result["project_id"],
        slug=result["slug"],
        title=result["title"],
        blocks=result.get("blocks", []),
        seo=result.get("seo", {}),
        is_published=result.get("is_published", False),
        created_at=result["created_at"],
        updated_at=result["updated_at"]
    )


@router.delete("/{page_id}")
async def delete_page(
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
    
    await db.pages.delete_one({"_id": ObjectId(page_id)})
    await db.analytics.delete_many({"page_id": page_id})
    
    return {"message": "Page deleted"}
