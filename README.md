# Unity Game Forge (AI-First RPG & Roguelike Studio)

Ferramenta visual orientada a dados para projetar, simular e balancear sistemas de **RPG, Roguelike e Estratégia** antes de importar e instanciar diretamente na **Unity**.

## Como rodar o Studio
```powershell
cd studio
npm.cmd run dev
```

## Exportar dados validados para a Unity (CLI)
```powershell
cd studio
npm.cmd run export:unity
```
Gera e valida contra os modelos C#:
- `unity-package/Data/gameforge-data.json` (itens, skills, inimigos, sinergias, `heroPreset`, diálogos e quests normalizados)
- `unity-package/Data/dungeon-seed.json` (layout procedural 3D por *seed*)

## Como integrar no Projeto Unity
1. Copie `unity-package/Scripts`, `unity-package/Editor` e `unity-package/Data` para `Assets/GameForge/` no seu projeto Unity.
2. No Editor da Unity, execute **Tools → GameForge → Import Bundled Data** (gera `Assets/GameForge/Data/GameForgeDatabase.asset`).
3. Execute **Tools → GameForge → Build Dungeon In Scene** para instanciar a Dungeon 3D com materiais URP/Standard, marcadores de encontro e o `GameForgePlayer` (`Vanguard Hero`) na sala `Start`.
4. Dê **Play** na Unity: mova-se com **WASD / Setas** pelos pisos e corredores, encoste nos inimigos para abrir o combate tático por turnos (`[1-3]` Skills, `[Space]` Ataque Básico, `[Q]` Auto-Turn) com paridade matemática exata ao Studio.

## Módulos inclusos
1. **Items & Relics:** Editor de itens, raridades, slots, modificadores de status e tags de sinergia.
2. **Skills:** Habilidades ativas/passivas/ultimates com multiplicador de dano, cooldown e efeitos (`Burn`, `Poison`, `Stun`, `Shield`, `Lifesteal`).
3. **Enemies & Loot:** Criação de inimigos (`Minion`, `Elite`, `Boss`), skills atribuídas e tabelas de drop.
4. **Synergies:** Regras de combinação de tags (ex: `Fire + Poison = Toxic Ignition`).
5. **Combat Lab (Simulador Monte Carlo):** Simula lutas 1v1 e *Multi-Floor Roguelike Runs* com taxa de vitória, DPS, distribuição de HP e log turno a turno.
6. **Dungeon 3D & Quests/Dialogues:** Gerador procedural Three.js por *seed* + editor de diálogos/quests em nós e runners C# (`GameForgeCombat.cs`, `GameForgeDungeonBuilder.cs`, `GameForgeDialogueRunner.cs`).
