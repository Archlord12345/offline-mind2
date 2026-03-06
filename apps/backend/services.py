import requests
import os
import logging
import glob
from typing import List, Optional

logger = logging.getLogger(__name__)

class AIService:
    def __init__(self):
        self.ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434/api/generate")
        self.ollama_tags_url = os.getenv("OLLAMA_URL", "http://localhost:11434/api/tags")

    def get_health(self):
        try:
            response = requests.get(self.ollama_tags_url, timeout=5)
            response.raise_for_status()
            return {
                "ollama_connected": True,
                "available_models": response.json().get("models", [])
            }
        except Exception as e:
            logger.error(f"Ollama health check failed: {str(e)}")
            return {"ollama_connected": False, "error": str(e)}

    def generate(self, prompt: str, model: str = "llama3", context: str = ""):
        system_msg = "You are a professional coding assistant for the OFFLINE MIND IDE. Provide concise, accurate code suggestions and explanations. Windsurfing mode enabled: analyze project files if relevant."

        # If context is provided as a string, we incorporate it into the prompt/system message
        # as Ollama's 'context' parameter is for conversation token history.
        full_prompt = prompt
        if context:
            full_prompt = f"Project Context:\n{context}\n\nUser Request: {prompt}"

        payload = {
            "model": model,
            "prompt": full_prompt,
            "system": system_msg,
            "stream": False
        }

        response = requests.post(self.ollama_url, json=payload, timeout=60)
        response.raise_for_status()
        return response.json()

class ProjectService:
    @staticmethod
    def list_files(root_dir: str = "."):
        files = []
        exclude = {".git", "node_modules", "__pycache__", "dist", "build"}
        for root, dirs, filenames in os.walk(root_dir):
            dirs[:] = [d for d in dirs if d not in exclude]
            for f in filenames:
                rel_path = os.path.relpath(os.path.join(root, f), root_dir)
                files.append(rel_path)
        return files

    @staticmethod
    def get_file_content(filepath: str):
        try:
            with open(filepath, 'r') as f:
                return f.read()
        except Exception:
            return None
