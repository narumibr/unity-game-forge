# Unity Game Forge — Contexto do Projeto

## Visão Geral & Direção de Produto
Plataforma **AI-First** para design, simulação e balanceamento de jogos **3D Roguelike, Estratégia e RPG**, integrada à **Unity** (Caminho 1: Studio Web como cérebro de dados + Unity como motor gráfico 3D).
- **Posicionamento Comercial (Itch.io / Gumroad / Unity Asset Store):** *"Roguelike Balance & Synergy Lab + Data-Driven Unity Toolkit"* — foco em simular milhares de *runs* fora do Inspector, validar sinergias/dungeons e sincronizar com a Unity sem fricção.
- **Padrão de Produto:** scripts Unity em namespace `GameForge.*`, compatíveis com URP e Built-in, organizados com `.asmdef` e acompanhados de cena demo jogável.

## Stack & Estrutura
- **Studio Web (`studio/`):** Vite + React + TypeScript (`lucide-react`, `three`), persistência local (`localStorage`) + Import/Export JSON.
- **Unity Bridge (`studio/src/engine/unityExport.ts` + `studio/scripts/export-unity.ts` + `unity-package/`):** Gera e valida `unity-package/Data/gameforge-data.json` e `dungeon-seed.json` contra os modelos C# (`GameForgeModels.cs`, `GameForgeImporter.cs`, `GameForgeCombat.cs`, `GameForgeDungeonBuilder.cs`, `GameForgeEnemyEncounter.cs`, `GameForgeRunController.cs`, `GameForgeDialogueRunner.cs`) compatíveis com `ScriptableObject` na Unity.
- **Unity MCP (`unityMCP`):** Conectado ao Editor da Unity para inspeção de cena, criação de scripts e automação direta no projeto Unity.
- **Comandos no Windows PowerShell:** usar `npm.cmd` (ex: `npm.cmd run dev`, `npm.cmd run build`, `npm.cmd run export:unity`), pois `npm.ps1` é bloqueado pela política de execução.

## Arquitetura do Studio (`studio/src/`)
- `types/forge.ts`: Schemas (`ForgeItem`, `ForgeSkill`, `ForgeEnemy`, `ForgeSynergy`, `HeroPreset`, `ForgeDialogue`, `ForgeQuest`, `ForgeUiLayout`, `ForgeProject`).
- `data/defaultProject.ts`: Dataset inicial (*Ashbound Chronicles*).
- `engine/combatSimulator.ts`: Motor Monte Carlo turno a turno (1v1 e Multi-Floor Run) com resolução de sinergias por tags, status e curva de mitigação por defesa.
- `engine/dungeonGenerator.ts`: Gerador procedural com *seed* de salas (`Start`, `Combat`, `Treasure`, `Boss`), corredores e spawns de inimigos.
- `components/`: `ItemsEditor.tsx`, `SkillsEditor.tsx`, `EnemiesEditor.tsx`, `SynergiesEditor.tsx`, `CombatSimView.tsx`, `DungeonArchitectView.tsx`, `DialogueQuestView.tsx`, `UiLayoutForgeView.tsx`, `UnityExportView.tsx`.

## Regras de Desenvolvimento
- Manter paridade matemática exata entre `combatSimulator.ts` (Studio) e `GameForgeCombat.cs` (Unity).
- Seguir o ciclo `loop-orchestrator`: `planner` -> Aprovação Humana -> `executor` <-> `reviewer` -> `chronicler` -> `planner`.
