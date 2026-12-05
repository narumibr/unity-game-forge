# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** **Unity Auto-Sync (1-Clique)** + **Base da Demo Scene Jogável** validados rumo ao produto comercial (**Itch.io / Gumroad / Unity Asset Store**).
- **Build & QA:** Studio Web (`tsc -b && vite build`) OK; `Sync to Unity` validado no navegador (`200 OK`, `0` erros) com auto-reimport do `GameForgeDatabase.asset` na Unity via `GameForgeAutoSyncPostprocessor`.

## Concluído
- **2026-12-05:** **Unity Auto-Sync (1-Clique):** Middleware `/api/sync-unity` no Vite (`vite.config.ts`), UI de sync em `UnityExportView.tsx`, catálogo completo em `unityScriptsCatalog.ts` e `GameForgeAutoSyncPostprocessor` em `GameForgeImporter.cs`.
- **2026-12-05:** **Base da Cena Demo Jogável (`SampleScene`):** `GameForgeNPC` (`GameForgeNpcInteractable.cs` + `GameForgeDialogueRunner`), `GameForgeFloatingText.cs` e fix de `NullReferenceException` no `GameForgeRunController.cs`.
- **2026-12-04:** **Visual Quest & Dialogue Forge**, **3D Dungeon & Encounter Architect** (Three.js), **Combat Lab** (1v1 + Multi-Floor) e `unity-package/` base.

## Arquivos Principais
- `studio/vite.config.ts`, `studio/src/components/UnityExportView.tsx`, `studio/src/engine/unityScriptsCatalog.ts`
- `unity-package/Editor/GameForgeImporter.cs`, `unity-package/Scripts/GameForgeRunController.cs`, `GameForgeNpcInteractable.cs`, `GameForgeFloatingText.cs`
- `GEMINI.md`, `STATUS.md`, `PROXIMOS_PASSOS.md`

## Próximo Passo Recomendado
- **Empacotamento Comercial (`unity-package/`):** Adicionar `.asmdef` (`GameForge.Runtime.asmdef` e `GameForge.Editor.asmdef`), garantir compatibilidade URP/Built-in sem avisos e criar documentação em inglês (`unity-package/README.md`) para Itch.io / Gumroad / Asset Store.

## Possíveis Próximas Etapas (Rumo ao Lançamento)
1. **Empacotamento Comercial:** `.asmdef`, documentação em inglês e checklist Unity Asset Store / Itch.io.
2. **Polimento da Cena Demo:** Botões de HUD/atalhos visíveis, som/partícula simples de impacto e prefab do `GameForgeNPC`.
3. **Edição Free/Lite vs Pro:** Definir escopo e empacotar release v1.4 para distribuição.
