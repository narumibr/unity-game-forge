# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.1 (Multi-Floor Roguelike Run Simulator + Unity Package em Disco) concluído e aprovado pelo Reviewer.
- **Build & QA:** `tsc -b && vite build` OK; teste real no navegador (`http://localhost:5173/`) aprovado com 0 erros de console/rede.

## Concluído
- **2026-12-04:** Modo **Roguelike Run (Multi-Floor)** no Combat Lab (`runGauntletSimulation`) + scripts C# prontos em `unity-package/`.
- **2026-12-04:** MVP v1 do Studio criado em `studio/` (editores de Itens, Skills, Inimigos/Loot, Sinergias, Simulador 1v1 e Unity Bridge).

## Arquivos Principais
- `studio/src/engine/combatSimulator.ts`, `studio/src/components/CombatSimView.tsx`, `studio/src/index.css`
- `unity-package/Scripts/GameForgeModels.cs`, `unity-package/Scripts/GameForgeCombat.cs`, `unity-package/Editor/GameForgeImporter.cs`
- `GEMINI.md`, `STATUS.md`, `README.md`

## Próximo Passo Recomendado
- **3D Dungeon & Encounter Architect (Módulo 2):** Visualizador/gerador 3D procedural de salas e corredores (Three.js) com exportação de layout JSON + Builder C# para Unity.

## Possíveis Próximas Etapas
1. **3D Dungeon & Encounter Architect:** Gerador 3D de salas, corredores, *seeds* e spawns de inimigos do nosso catálogo.
2. **Visual Quest & Dialogue Forge:** Editor de grafo de diálogos, escolhas e variáveis de missão com simulador e parser C#.
3. **Hero/Class Presets:** Salvar e comparar múltiplos arquétipos de herói (ex: Guerreiro, Assassino, Mago) no Combat Lab.
