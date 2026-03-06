# Bienvenue dans OFFLINE MIND

OFFLINE MIND est un éditeur de code haute performance conçu pour le développement assisté par IA, entièrement en local.

## Philosophie "Windsurfing"
Le concept de Windsurfing dans OFFLINE MIND signifie que le flux de travail entre le développeur et l'IA est fluide. L'IA n'est pas seulement un chat à côté du code, elle comprend le contexte du projet et peut suggérer des optimisations en temps réel.

## Utilisation des Modèles Locaux
Nous recommandons l'utilisation d'Ollama pour faire tourner vos modèles.
- **Llama 3 (8B)** : Idéal pour les suggestions rapides et le chat.
- **CodeLlama** : Spécifiquement optimisé pour la génération de code complexe.

## Architecture
- **Frontend** : React + Monaco Editor (le même moteur que VS Code).
- **Backend** : FastAPI servant de pont entre l'éditeur et Ollama.
- **Desktop** : Electron pour une expérience native fluide.
