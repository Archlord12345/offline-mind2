from fastapi import FastAPI, HTTPException, Body, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import requests
import os
import logging
import glob
from typing import List, Optional

from services import AIService, ProjectService

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="OFFLINE MIND AI Bridge")

# Restrict CORS to specific frontend origins for security
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ai_service = AIService()
project_service = ProjectService()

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
    result = ai_service.get_health()
    if result["ollama_connected"]:
        return {"status": "healthy", **result}
    else:
        return {"status": "degraded", **result}

@app.get("/files")
async def list_project_files():
    """List project files for indexing."""
    try:
        files = project_service.list_files()
        return {"files": files}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/file")
async def read_file_content(path: str = Query(..., description="The relative path to the file")):
    """Read the content of a specific file."""
    try:
        # Simple security check to prevent directory traversal
        if ".." in path or path.startswith("/"):
             raise HTTPException(status_code=400, detail="Invalid file path")

        content = project_service.get_file_content(path)
        if content is None:
            raise HTTPException(status_code=404, detail="File not found")
        return {"path": path, "content": content}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/generate")
async def generate_response(request: AIRequest):
    """Proxy request to local Ollama instance through the service."""
    logger.info(f"Generating AI response for prompt: {request.prompt[:50]}...")
    try:
        return ai_service.generate(request.prompt, request.model, request.context or "")
    except requests.exceptions.ConnectionError:
        logger.error("Could not connect to Ollama")
        raise HTTPException(status_code=503, detail="Ollama service is not running. Please start Ollama locally.")
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
