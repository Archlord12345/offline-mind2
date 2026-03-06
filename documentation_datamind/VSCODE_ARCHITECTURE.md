# Architecture inspirée de VS Code

OFFLINE MIND adopte une architecture modulaire pour garantir performance et extensibilité.

## Services de Base
- **AIService** : Gère toutes les interactions avec le moteur Ollama local.
- **ProjectService** : Responsable de l'indexation et de la lecture des fichiers du projet.

## Interface Utilisateur (Monaco)
L'utilisation de Monaco Editor nous permet d'offrir :
1. **Coloration syntaxique native** pour des centaines de langages.
2. **Commandes personnalisées** (comme le raccourci Shift+Alt+G pour l'IA).
3. **Décorations de lignes** pour indiquer les suggestions de l'IA.

## Extension & Personnalisation
Bien que le projet soit compact, il est structuré pour permettre l'ajout futur de "Plug-ins" locaux qui pourront interagir avec les services via les API FastAPI.
