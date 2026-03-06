from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import requests
import os
import logging
from typing import List, Optional

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="OFFLINE MIND AI Bridge")

# Enable CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
OLLAMA_HEALTH_URL = os.getenv("OLLAMA_HEALTH_URL", "http://localhost:11434/api/tags")

class AIRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    model: str = "llama3"
    context: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "OFFLINE MIND Backend is running"}

@app.get("/health")
async def health_check():
    """Check if the backend and Ollama are reachable."""
    try:
        response = requests.get(OLLAMA_HEALTH_URL, timeout=5)
        response.raise_for_status()
        return {
            "status": "healthy",
            "ollama_connected": True,
            "available_models": response.json().get("models", [])
        }
    except Exception as e:
        logger.error(f"Ollama health check failed: {str(e)}")
        return {
            "status": "degraded",
            "ollama_connected": False,
            "error": str(e)
        }

@app.post("/ai/generate")
async def generate_response(request: AIRequest):
    """Proxy request to local Ollama instance."""
    logger.info(f"Generating AI response for prompt: {request.prompt[:50]}...")
    try:
        payload = {
            "model": request.model,
            "prompt": request.prompt,
            "system": "You are a professional coding assistant for the OFFLINE MIND IDE. Provide concise, accurate code suggestions and explanations.",
            "stream": False
        }

        # Include context if provided
        if request.context:
            payload["context_files"] = request.context # Some models/APIs use this differently

        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=60 # Long timeout for LLM generation
        )
        response.raise_for_status()
        return response.json()
    except requests.exceptions.ConnectionError:
        logger.error("Could not connect to Ollama")
        raise HTTPException(status_code=503, detail="Ollama service is not running. Please start Ollama locally.")
    except requests.exceptions.Timeout:
        logger.error("Ollama request timed out")
        raise HTTPException(status_code=504, detail="AI generation timed out.")
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
