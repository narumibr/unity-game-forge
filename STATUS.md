# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.3 concluída e alinhada para produto comercial (**Itch.io / Gumroad / Unity Asset Store**).
- **Build & QA:** `tsc -b && vite build` OK; todas as abas do Studio testadas no navegador com `0` erros; `unityMCP` conectado na `SampleScene`.

## Concluído
- **2026-12-05:** Direcionamento comercial definido no `GEMINI.md` e `PROXIMOS_PASSOS.md` (foco em *Roguelike Balance & Synergy Lab + Unity Toolkit*).
- **2026-12-04:** **Visual Quest & Dialogue Forge** + `GameForgeDialogueRunner.cs`.
- **2026-12-04:** **3D Dungeon & Encounter Architect** (Three.js) + `GameForgeDungeonBuilder.cs`.
- **2026-12-04:** **Combat Lab** (1v1 + Multi-Floor Run) + editores base + `unity-package/`.

## Arquivos Principais
- `studio/` (React + TypeScript + Three.js)
- `unity-package/` (`GameForgeModels.cs`, `GameForgeCombat.cs`, `GameForgeDungeonBuilder.cs`, `GameForgeDialogueRunner.cs`, `Editor/GameForgeImporter.cs`)
- `GEMINI.md`, `STATUS.md`, `PROXIMOS_PASSOS.md`, `README.md`

## Próximo Passo Recomendado
- **Integração Real + Cena Demo na Unity (via `unityMCP`):** Levar `unity-package/` para a Unity, gerar `GameForgeDatabase.asset`, instanciar a Dungeon 3D e iniciar o protótipo da **Demo Scene Jogável**.

## Possíveis Próximas Etapas (Rumo ao Lançamento)
1. **Demo Scene Jogável na Unity:** Herói com movimento, combate com floating damage e diálogo com NPC.
2. **Unity Auto-Sync (1-Clique):** Sincronizar JSON do Studio direto com `Assets/GameForgeData/` sem download manual.
3. **Empacotamento Comercial:** `.asmdef`, documentação em inglês, versão Free/Lite vs Pro (Itch.io/Gumroad) e submissão Asset Store.
