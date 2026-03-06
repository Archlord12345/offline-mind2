from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import requests
import os
from typing import List, Optional

app = FastAPI(title="OFFLINE MIND AI Bridge")

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")

class AIRequest(BaseModel):
    prompt: str
    model: str = "llama3"
    context: Optional[str] = None

@app.get("/")
async def root():
    return {"message": "OFFLINE MIND Backend is running"}

@app.post("/ai/generate")
async def generate_response(request: AIRequest):
    try:
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": request.model,
                "prompt": request.prompt,
                "system": "You are a coding assistant for the OFFLINE MIND editor. Be concise and professional.",
                "stream": False
            }
        )
        response.raise_for_status()
        return response.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
