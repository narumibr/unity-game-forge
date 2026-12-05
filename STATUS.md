# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.6 (Fonte Única de C# na Aba Unity Bridge via `?raw`) concluída e aprovada pelo Reviewer; débito técnico quitado.
- **Build & QA:** `export:unity` (Node CLI, 17 classes), `oxlint` (0 warnings/erros) e `tsc -b && vite build` OK; teste real no navegador (`http://localhost:5173`) validou todas as 8 abas da Unity Bridge com 0 erros de console/rede.

## Concluído
- **2026-12-05:** **Fonte Única C# na Unity Bridge (v1.6):** Removidas strings C# hardcoded de `unityExport.ts`; criado `unityScriptsCatalog.ts` (`?raw` direto de `unity-package/` com `server.fs.allow: ['..']`) expondo os 7 scripts reais na `UnityExportView.tsx`.
- **2026-12-05:** **Protótipo Jogável na Unity (v1.5):** `GameForgeCombat.cs` (`ResolveHeroBuild` + `CombatSession`), `GameForgeEnemyEncounter.cs`, `GameForgeRunController.cs` (WASD + câmera *follow* + HUD tática `OnGUI`) e batalhas validadas em Play Mode.
- **2026-12-04:** **Primeira Integração Real na Unity (v1.4)** + **Fase 0 Contrato JSON (v1.3.1)** + **Quests/Dialogue (v1.3)** + **Dungeon 3D (v1.2)** + **Multi-Floor Run (v1.1)** + **MVP v1.0**.

## Arquivos Principais (v1.6)
- `studio/vite.config.ts`, `studio/src/engine/unityExport.ts`, `studio/src/engine/unityScriptsCatalog.ts`, `studio/src/components/UnityExportView.tsx`

## Próximo Passo Recomendado
- **v1.7 — Baús Interativos nas Treasure Rooms (Unity):** Instanciar baús dourados (`GameForgeTreasureChest.cs`) no centro das salas `Treasure` em `GameForgeDungeonBuilder.cs`; ao encostar no baú em Play Mode, conceder Ouro + sortear e equipar um Item/Relíquia do `GameForgeDatabaseSO` (recalculando `HeroBuild`, MaxHP e Sinergias dinamicamente no meio da run!).

## Possíveis Próximas Etapas
1. **Baús Interativos nas Treasure Rooms (v1.7):** Recompensa de Ouro + Relíquia/Item com recálculo dinâmico de stats e sinergias durante a run.
2. **NPC & Quest Trigger na Dungeon:** Instanciar `Elder Varn` na sala `Start` conectado ao `GameForgeDialogueRunner.cs` e concluir a quest ao derrotar o `Cinder Warden`.
3. **Hero/Class Presets no Studio:** Salvar e comparar múltiplos arquétipos de herói no Combat Lab.
