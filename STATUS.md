# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.3.1 (Fase 0: Hardening do Contrato JSON Studio → Unity) concluída e aprovada pelo Reviewer.
- **Build & QA:** `npm.cmd run export:unity`, `oxlint` e `tsc -b && vite build` OK; `JsonUtility` validado ao vivo na Unity 6000.3 (`unityMCP`, 0 erros/warnings); navegador (`http://localhost:5173`) validado com 0 erros de console.

## Concluído
- **2026-12-04:** **Fase 0 — Contrato JSON Studio → Unity (v1.3.1):** Normalização imutável de `StatBlock`/listas, `HeroPresetData` + `minCount` + `updatedAt` em C#, export CLI (`export-unity.ts`) com validador de schema contra classes C# e geração de `unity-package/Data/{gameforge-data,dungeon-seed}.json`.
- **2026-12-04:** **Visual Quest & Dialogue Forge (v1.3):** `DialogueQuestView.tsx` + `GameForgeDialogueRunner.cs` + `unityMCP` conectado.
- **2026-12-04:** **3D Dungeon & Encounter Architect (v1.2):** `dungeonGenerator.ts`, `DungeonArchitectView.tsx` (Three.js) + `GameForgeDungeonBuilder.cs`.
- **2026-12-04:** **Multi-Floor Roguelike Run (v1.1)** + **MVP v1.0** (Itens, Skills, Inimigos/Loot, Sinergias, Simulador Monte Carlo 1v1 e Unity Bridge).

## Arquivos Principais (v1.3.1)
- `studio/scripts/export-unity.ts`, `studio/src/engine/unityExport.ts`, `studio/package.json`
- `unity-package/Scripts/GameForgeModels.cs`, `unity-package/Editor/GameForgeImporter.cs`
- `unity-package/Data/gameforge-data.json`, `unity-package/Data/dungeon-seed.json`

## Débito Técnico Registrado
- As constantes de texto C# em `studio/src/engine/unityExport.ts` (exibidas na aba **Unity Bridge**) estão desatualizadas em relação à fonte real em `unity-package/` (não incluem `dialogues`, `quests`, `heroPreset`, `GameForgeDungeonBuilder.cs` nem `GameForgeDialogueRunner.cs`).

## Próximo Passo Recomendado
- **v1.4 — Primeira Integração Real na Unity via `unityMCP`:** Tornar `GameForgeImporter.cs` e `GameForgeDungeonBuilder.cs` executáveis em Edit Mode via menu/MCP (com suporte a shader URP e `sharedMaterial`), publicar `unity-package/` em `Assets/GameForge/`, importar `GameForgeDatabase.asset` e construir a primeira Dungeon 3D na `SampleScene`.

## Possíveis Próximas Etapas
1. **Controlador Jogável na Unity:** Movimentação de herói + trigger de encontro/combate usando `GameForgeDatabaseSO` e `GameForgeCombat.cs`.
2. **Unificar Fonte C# na Aba Unity Bridge:** Ler `unity-package/` via `?raw` no Vite para eliminar as strings C# duplicadas em `unityExport.ts`.
3. **Hero/Class Presets no Studio:** Salvar e comparar múltiplos arquétipos de herói no Combat Lab.
