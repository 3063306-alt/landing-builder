from fastapi import APIRouter, Depends
from app.schemas.schemas import AIGenerateRequest, AIGenerateResponse
from app.services.llm_service import llm_service
from app.services.auth_service import get_current_user_id

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/generate", response_model=AIGenerateResponse)
async def generate_content(
    request: AIGenerateRequest,
    user_id: str = Depends(get_current_user_id)
):
    result = await llm_service.generate(
        prompt=request.prompt,
        block_type=request.block_type,
        context=request.context
    )
    
    return AIGenerateResponse(
        content=result.get("content", {}),
        model=result.get("model", "unknown")
    )


@router.post("/generate-landing")
async def generate_landing_structure(
    project_type: str,
    business_info: dict,
    user_id: str = Depends(get_current_user_id)
):
    result = await llm_service.generate_blocks(
        project_type=project_type,
        business_info=business_info
    )
    
    return result
