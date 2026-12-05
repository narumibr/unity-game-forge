# Próximos Passos — Guia de Continuação (Nova Conversa)

Este arquivo resume onde estamos no **Unity Game Forge** para continuar em qualquer nova conversa dentro do workspace (`C:\Users\teixe\.gemini\antigravity\scratch\unity-game-forge`).

## O que já está pronto e validado (v1.4)
1. **Studio Web (`studio/`):**
   - Rodar com `cd studio; npm.cmd run dev` (porta `5173`).
   - Exportar e validar schema C# via CLI com `cd studio; npm.cmd run export:unity`.
   - **Abas prontas:** `Items`, `Skills`, `Enemies`, `Synergies`, `Combat Lab` (1v1 + Multi-Floor), `Dungeon 3D`, `Quests & Dialogue` e `Unity Bridge`.
2. **Pacote Unity (`unity-package/` → `Assets/GameForge/`):**
   - `Scripts/GameForgeModels.cs` (`GameForgeDatabaseSO` + `HeroPresetData` + paridade `StatBlock`)
   - `Scripts/GameForgeCombat.cs`
   - `Scripts/GameForgeDungeonBuilder.cs` (Edit Mode + Play Mode + materiais URP `Assets/GameForge/Materials/`)
   - `Scripts/GameForgeDialogueRunner.cs`
   - `Editor/GameForgeImporter.cs` (`Tools → GameForge → Import Bundled Data`, `Import JSON Database...` e `Build Dungeon In Scene`)
   - `Data/gameforge-data.json` e `Data/dungeon-seed.json`
3. **Projeto Unity Conectado (`unityMCP`):**
   - `C:/GAMES/Unity Course/unity-game-forge` (Unity 6000.3 URP) com `GameForgeDatabase.asset` importado e `GameForgeDungeon` instanciada na `SampleScene`.

## Sugestões de evolução (próximos ciclos do `loop-orchestrator`)
1. **Controlador Jogável na Unity:** Movimentação do herói pelas salas/corredores da dungeon + trigger de encontro/combate turno a turno usando `GameForgeDatabaseSO` e `GameForgeCombat.cs`.
2. **Unificar Fonte C# na Aba Unity Bridge:** Carregar `unity-package/` via `?raw` no Vite para eliminar as constantes C# duplicadas em `unityExport.ts`.
3. **Hero/Class Presets no Studio:** Salvar múltiplos arquétipos de herói para comparar builds no Combat Lab.
