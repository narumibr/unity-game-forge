# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** Base da **Demo Scene Jogável** validada na Unity (`SampleScene.unity`) rumo ao produto comercial (**Itch.io / Gumroad / Unity Asset Store**).
- **Build & QA:** Studio Web (`tsc -b && vite build`) OK; Unity `SampleScene` validada em Play Mode via `unityMCP` com `0` erros no Console.

## Concluído
- **2026-12-05:** **Base da Cena Demo Jogável (`SampleScene`):** `GameForgeNPC` (`GameForgeNpcInteractable.cs` + `GameForgeDialogueRunner`), `GameForgeFloatingText.cs` (dano/crítico/cura/recompensas em 3D) e correção de `NullReferenceException` no `GameForgeRunController.cs`, tudo espelhado entre `Assets/GameForge/` e `unity-package/`.
- **2026-12-05:** Direcionamento comercial definido no `GEMINI.md` e `PROXIMOS_PASSOS.md` (foco em *Roguelike Balance & Synergy Lab + Unity Toolkit*).
- **2026-12-04:** **Visual Quest & Dialogue Forge**, **3D Dungeon & Encounter Architect** (Three.js), **Combat Lab** (1v1 + Multi-Floor) e `unity-package/` base.

## Arquivos Principais
- `unity-package/Scripts/GameForgeRunController.cs` (integração de diálogo, floating text e fix de modal)
- `unity-package/Scripts/GameForgeNpcInteractable.cs`, `GameForgeFloatingText.cs`
- `studio/` (React + TypeScript + Three.js), `GEMINI.md`, `STATUS.md`, `PROXIMOS_PASSOS.md`

## Próximo Passo Recomendado
- **Unity Auto-Sync (1-Clique):** Sincronizar `gameforge-data.json` e `dungeon-seed.json` direto do Studio Web para `Assets/GameForge/Data/` (via endpoint local/CLI ou File System Access API) sem download manual.

## Possíveis Próximas Etapas (Rumo ao Lançamento)
1. **Unity Auto-Sync (1-Clique):** Exportação direta do Studio para o projeto Unity + reimport automático.
2. **Empacotamento Comercial:** `.asmdef` (`GameForge.Runtime`, `GameForge.Editor`), compatibilidade URP/Built-in, documentação em inglês.
3. **Edição Free/Lite vs Pro:** Preparar página Itch.io / Gumroad e pacote para Unity Asset Store.
