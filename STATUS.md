# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.4 (Primeira Integração Real na Unity via `unityMCP`) concluída e aprovada pelo Reviewer.
- **Build & QA:** `export:unity`, `oxlint` e `tsc -b && vite build` OK; na Unity 6000.3 (`SampleScene`), `GameForgeDatabase.asset` importado e `GameForgeDungeon` construída (8 salas, 14 corredores, 5 spawns, 8 materiais URP persistidos em `Assets/GameForge/Materials/`, 0 erros/warnings).

## Concluído
- **2026-12-04:** **Primeira Integração Real na Unity via `unityMCP` (v1.4):** Menus automatizáveis (`Import Bundled Data`, `Build Dungeon In Scene`), `GameForgeDungeonBuilder.cs` compatível com Edit Mode + URP (`sharedMaterial`), enquadramento de câmera e deploy completo em `Assets/GameForge/`.
- **2026-12-04:** **Fase 0 — Contrato JSON Studio → Unity (v1.3.1):** Normalização imutável de `StatBlock`, `HeroPresetData` + `minCount` + `updatedAt` em C# e validador CLI (`export-unity.ts`).
- **2026-12-04:** **Visual Quest & Dialogue Forge (v1.3)** + **3D Dungeon Architect (v1.2)** + **Multi-Floor Run (v1.1)** + **MVP v1.0**.

## Arquivos Principais (v1.4)
- `unity-package/Editor/GameForgeImporter.cs`, `unity-package/Scripts/GameForgeDungeonBuilder.cs`
- `README.md`, `PROXIMOS_PASSOS.md`
- Projeto Unity (`C:/GAMES/Unity Course/unity-game-forge`): `Assets/GameForge/**`, `Assets/Scenes/SampleScene.unity`

## Débito Técnico Registrado
- As constantes de texto C# em `studio/src/engine/unityExport.ts` (aba **Unity Bridge**) seguem desatualizadas em relação à fonte real em `unity-package/`.

## Próximo Passo Recomendado
- **v1.5 — Protótipo Jogável na Unity (Exploração + Combate Turn-Based):** Instanciar o herói (`Vanguard Hero` do `GameForgeDatabaseSO`) na sala `Start`, adicionar movimentação WASD/Clique + câmera *follow* e disparar combate turno a turno (`GameForgeCombat.cs` + HUD em tela) ao encostar nos marcadores `EnemySpawn_*`.

## Possíveis Próximas Etapas
1. **Protótipo Jogável na Unity (v1.5):** Movimentação 3D + encontros de combate usando `GameForgeCombat.cs` com paridade exata ao Combat Lab.
2. **Unificar Fonte C# na Aba Unity Bridge:** Carregar `unity-package/` via `?raw` no Vite para remover a duplicação em `unityExport.ts`.
3. **NPC & Quest Trigger na Dungeon:** Instanciar o NPC (`Elder Varn`) na sala `Start` conectado ao `GameForgeDialogueRunner.cs`.
