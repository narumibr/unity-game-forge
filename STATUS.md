# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** v1.5 (Protótipo Jogável na Unity: Exploração 3D + Combate Turn-Based) concluída e aprovada pelo Reviewer em Play Mode real.
- **Build & QA:** `export:unity`, `oxlint` e `tsc -b && vite build` OK; na Unity 6000.3 (`SampleScene`), `Vanguard Hero` instanciado com paridade matemática 1:1 (`HP:295 ATK:51 DEF:30 SPD:15 CRIT:36% MULT:1.85x +30% DMG`), movimentação `Keyboard.current` e batalhas contra `Cinder Warden` e `Malakor` validadas com 0 erros.

## Concluído
- **2026-12-05:** **Protótipo Jogável na Unity (v1.5):** `GameForgeCombat.cs` (`ResolveHeroBuild` + `CombatSession` turno a turno com `Burn`/`Poison`/`Shield`/`Stun`/`Lifesteal`), `GameForgeEnemyEncounter.cs`, `GameForgeRunController.cs` (WASD + câmera *follow* + HUD tática `OnGUI`) e spawn automático no `GameForgeImporter.cs`.
- **2026-12-04:** **Primeira Integração Real na Unity via `unityMCP` (v1.4):** Menus automatizáveis, `GameForgeDungeonBuilder.cs` Edit Mode + URP e `GameForgeDatabase.asset`.
- **2026-12-04:** **Fase 0 — Contrato JSON Studio → Unity (v1.3.1):** Normalização imutável de `StatBlock`, `HeroPresetData` e validador de schema (`export-unity.ts`).
- **2026-12-04:** **Visual Quest & Dialogue Forge (v1.3)** + **3D Dungeon Architect (v1.2)** + **Multi-Floor Run (v1.1)** + **MVP v1.0**.

## Arquivos Principais (v1.5)
- `unity-package/Scripts/GameForgeCombat.cs`, `GameForgeRunController.cs`, `GameForgeEnemyEncounter.cs`, `GameForgeDungeonBuilder.cs`
- `unity-package/Editor/GameForgeImporter.cs`, `README.md`, `PROXIMOS_PASSOS.md`
- Projeto Unity (`C:/GAMES/Unity Course/unity-game-forge`): `Assets/GameForge/**`, `Assets/Scenes/SampleScene.unity`

## Débito Técnico Registrado
- As constantes de texto C# em `studio/src/engine/unityExport.ts` (aba **Unity Bridge**) estão desatualizadas e não expõem os 7 scripts reais de `unity-package/`.

## Próximo Passo Recomendado
- **v1.6 — Unificar Fonte C# na Aba Unity Bridge (Quitar Débito Técnico):** Importar os 7 arquivos `.cs` diretamente de `unity-package/` via `?raw` no Vite, remover as strings duplicadas de `unityExport.ts` e exibir todos os scripts atualizados na aba **Unity Bridge** do Studio.

## Possíveis Próximas Etapas
1. **Unificar Fonte C# na Aba Unity Bridge (v1.6):** Fonte única da verdade entre `unity-package/` e a UI do Studio.
2. **NPC & Quest Trigger na Dungeon:** Instanciar `Elder Varn` na sala `Start` conectado ao `GameForgeDialogueRunner.cs` e completar a quest ao derrotar o `Cinder Warden`.
3. **Hero/Class Presets no Studio:** Salvar e comparar múltiplos arquétipos de herói no Combat Lab.
