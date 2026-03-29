from fastapi import APIRouter, HTTPException, Depends
from typing import List
from bson import ObjectId
from datetime import datetime

from app.core.database import get_database
from app.schemas.schemas import ProjectCreate, ProjectUpdate, ProjectResponse
from app.services.auth_service import get_current_user_id

router = APIRouter(prefix="/projects", tags=["projects"])


@router.post("/", response_model=ProjectResponse)
async def create_project(
    project_data: ProjectCreate,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    project_doc = {
        "user_id": user_id,
        "name": project_data.name,
        "description": project_data.description,
        "domain": None,
        "settings": {},
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }
    
    result = await db.projects.insert_one(project_doc)
    project_doc["_id"] = result.inserted_id
    
    return ProjectResponse(
        id=str(project_doc["_id"]),
        user_id=project_doc["user_id"],
        name=project_doc["name"],
        description=project_doc["description"],
        domain=project_doc["domain"],
        created_at=project_doc["created_at"],
        updated_at=project_doc["updated_at"]
    )


@router.get("/", response_model=List[ProjectResponse])
async def get_projects(user_id: str = Depends(get_current_user_id)):
    db = get_database()
    
    cursor = db.projects.find({"user_id": user_id}).sort("created_at", -1)
    projects = []
    
    async for project in cursor:
        projects.append(ProjectResponse(
            id=str(project["_id"]),
            user_id=project["user_id"],
            name=project["name"],
            description=project.get("description"),
            domain=project.get("domain"),
            created_at=project["created_at"],
            updated_at=project["updated_at"]
        ))
    
    return projects


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(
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
    
    return ProjectResponse(
        id=str(project["_id"]),
        user_id=project["user_id"],
        name=project["name"],
        description=project.get("description"),
        domain=project.get("domain"),
        created_at=project["created_at"],
        updated_at=project["updated_at"]
    )


@router.patch("/{project_id}", response_model=ProjectResponse)
async def update_project(
    project_id: str,
    update_data: ProjectUpdate,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    update_dict = {k: v for k, v in update_data.model_dump().items() if v is not None}
    update_dict["updated_at"] = datetime.utcnow()
    
    result = await db.projects.find_one_and_update(
        {"_id": ObjectId(project_id), "user_id": user_id},
        {"$set": update_dict},
        return_document=True
    )
    
    if not result:
        raise HTTPException(status_code=404, detail="Project not found")
    
    return ProjectResponse(
        id=str(result["_id"]),
        user_id=result["user_id"],
        name=result["name"],
        description=result.get("description"),
        domain=result.get("domain"),
        created_at=result["created_at"],
        updated_at=result["updated_at"]
    )


@router.delete("/{project_id}")
async def delete_project(
    project_id: str,
    user_id: str = Depends(get_current_user_id)
):
    db = get_database()
    
    if not ObjectId.is_valid(project_id):
        raise HTTPException(status_code=400, detail="Invalid project ID")
    
    result = await db.projects.delete_one({
        "_id": ObjectId(project_id),
        "user_id": user_id
    })
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Project not found")
    
    await db.pages.delete_many({"project_id": project_id})
    
    return {"message": "Project deleted"}
