import httpx
from typing import Dict, Any, Optional
from app.core.config import settings


class LLMService:
    def __init__(self):
        self.base_url = settings.EMERGENT_LLM_URL
        self.api_key = settings.EMERGENT_LLM_API_KEY

    async def generate(
        self,
        prompt: str,
        block_type: str = "text",
        context: Optional[Dict[str, Any]] = None
    ) -> Dict[str, Any]:
        headers = {
            "Content-Type": "application/json"
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        payload = {
            "prompt": prompt,
            "block_type": block_type,
            "context": context or {}
        }

        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(
                    f"{self.base_url}/generate",
                    json=payload,
                    headers=headers
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                return {
                    "error": str(e),
                    "content": {
                        "text": f"AI service error: {str(e)}"
                    },
                    "model": "unknown"
                }

    async def generate_blocks(
        self,
        project_type: str,
        business_info: Dict[str, Any]
    ) -> Dict[str, Any]:
        prompt = f"""Создай структуру лендинга для типа проекта: {project_type}.
        Информация о бизнесе: {business_info}
        
        Верни JSON с массивом блоков, включая:
        - hero (заголовок, подзаголовок, CTA)
        - features (преимущества)
        - pricing (цены, если применимо)
        - contacts (контакты)
        """

        return await self.generate(prompt, block_type="landing_structure", context=business_info)


llm_service = LLMService()
