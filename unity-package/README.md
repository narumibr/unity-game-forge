# Unity Game Forge — Roguelike Balance & Synergy Toolkit

**Unity Game Forge** is a data-driven Unity toolkit paired with the **Game Forge Web Studio** for designing, simulating (up to 10,000 Monte Carlo runs), and balancing 3D Roguelike & RPG systems outside the Inspector—then syncing directly into Unity.

## Features
- **Single-Source JSON → ScriptableObject Pipeline:** Import `gameforge-data.json` into `GameForgeDatabaseSO` (`Assets/GameForge/Data/GameForgeDatabase.asset`).
- **1-Click Studio Auto-Sync:** Push balance tweaks from the Web Studio straight into `Assets/GameForge/Data/gameforge-data.json`; `GameForgeAutoSyncPostprocessor` automatically re-imports your `ScriptableObject` database.
- **Exact Combat Math Parity:** `GameForgeCombat.cs` mirrors the Studio's Monte Carlo simulator (Defense mitigation, Crit multiplier, Tag-based Synergies, Burn/Poison/Stun status effects, Cooldowns).
- **3D Dungeon Builder & Encounters:** `GameForgeDungeonBuilder.cs` generates 3D rooms (`Start`, `Combat`, `Treasure`, `Boss`), corridors, and enemy spawns from `dungeon-seed.json`.
- **Playable Run Controller, NPC Dialogue & Floating Text:** `GameForgeRunController.cs`, `GameForgeDialogueRunner.cs`, `GameForgeNpcInteractable.cs`, and `GameForgeFloatingText.cs` provide an out-of-the-box playable demo loop.
- **Render Pipeline Agnostic:** Compatible with both **URP** and **Built-in Render Pipeline** (`ResolveLitShader()` auto-detects `Universal Render Pipeline/Lit` with fallback to `Standard`).

## Folder Structure & Assembly Definitions
```
Assets/GameForge/
├── Data/
│   ├── gameforge-data.json
│   ├── dungeon-seed.json
│   └── GameForgeDatabase.asset
├── Editor/
│   ├── GameForge.Editor.asmdef       (Editor-only, references GameForge.Runtime)
│   └── GameForgeImporter.cs
├── Scripts/
│   ├── GameForge.Runtime.asmdef      (Namespace: GameForge, references Unity.InputSystem)
│   ├── GameForgeModels.cs
│   ├── GameForgeCombat.cs
│   ├── GameForgeDungeonBuilder.cs
│   ├── GameForgeEnemyEncounter.cs
│   ├── GameForgeRunController.cs
│   ├── GameForgeDialogueRunner.cs
│   ├── GameForgeNpcInteractable.cs
│   └── GameForgeFloatingText.cs
└── README.md
```

## Quick Start
1. Copy the `GameForge/` folder into your Unity project's `Assets/` directory (requires **Unity Input System** package).
2. In the Unity Editor, run **Tools → GameForge → Import Bundled Data** to generate `Assets/GameForge/Data/GameForgeDatabase.asset`.
3. Run **Tools → GameForge → Build Dungeon In Scene** to instantiate the 3D dungeon and `GameForgePlayer` in the active scene.
4. *(Optional)* Add a `GameObject` with `GameForgeNpcInteractable` (`dialogueId = "dlg_elder_ash"`) and attach `GameForgeDialogueRunner` to `GameForgePlayer`.
5. Press **Play**!

### Using 1-Click Auto-Sync from Game Forge Studio
1. Start the Studio (`cd studio && npm.cmd run dev`).
2. Open the **Unity Bridge** tab, set your Unity project root path (the folder containing `Assets/`), and click **Sync to Unity**.
3. Unity automatically detects the updated `gameforge-data.json` and refreshes `GameForgeDatabase.asset`.

## Playable Demo Controls
- **Move:** `WASD` or `Arrow Keys`
- **Talk to NPC:** `E` (when near an NPC), `1-9` to pick dialogue choices, `Esc` to close
- **Combat:** `1-3` for Skills, `4` or `Space` for Basic Attack, `Q` for Auto-Turn
- **Restart Run:** `R` (after Victory or Defeat)

## Requirements
- Unity **2022.3 LTS** or **Unity 6 (6000.x)**
- `com.unity.inputsystem` package enabled (`Active Input Handling: Input System Package (New)` or `Both`)
- URP or Built-in Render Pipeline
