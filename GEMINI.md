# Unity Game Forge — Contexto do Projeto

## Visão Geral
Plataforma **AI-First** para design, simulação e balanceamento de jogos **3D Roguelike, Estratégia e RPG**, integrada à **Unity** (Caminho 1: Studio Web como cérebro de dados + Unity como motor gráfico 3D).

## Stack & Estrutura
- **Studio Web (`studio/`):** Vite + React + TypeScript (`lucide-react`), persistência local (`localStorage`) + Import/Export JSON.
- **Unity Bridge (`studio/src/engine/unityExport.ts` + `unity-package/`):** Gera `gameforge-data.json` e scripts C# (`GameForgeModels.cs`, `GameForgeImporter.cs`, `GameForgeCombat.cs`) compatíveis com `ScriptableObject` na Unity.
- **Comandos no Windows PowerShell:** usar `npm.cmd` (ex: `npm.cmd run dev`, `npm.cmd run build`), pois `npm.ps1` é bloqueado pela política de execução.

## Arquitetura do Studio (`studio/src/`)
- `types/forge.ts`: Schemas (`ForgeItem`, `ForgeSkill`, `ForgeEnemy`, `ForgeSynergy`, `HeroPreset`, `ForgeProject`).
- `data/defaultProject.ts`: Dataset inicial (*Ashbound Chronicles*).
- `engine/combatSimulator.ts`: Motor Monte Carlo turno a turno com resolução de sinergias por tags, status (`Burn`, `Poison`, `Stun`, `Shield`, `Lifesteal`) e curva de mitigação por defesa.
- `components/`: `ItemsEditor.tsx`, `SkillsEditor.tsx`, `EnemiesEditor.tsx`, `SynergiesEditor.tsx`, `CombatSimView.tsx`, `UnityExportView.tsx`.

## Regras de Desenvolvimento
- Manter paridade matemática exata entre `combatSimulator.ts` (Studio) e `GameForgeCombat.cs` (Unity).
- Seguir o ciclo `loop-orchestrator`: `planner` -> Aprovação Humana -> `executor` <-> `reviewer` -> `chronicler` -> `planner`.
