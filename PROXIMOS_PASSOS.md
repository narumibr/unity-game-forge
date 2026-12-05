# Próximos Passos — Guia de Continuação (Nova Conversa)

Este arquivo resume onde paramos no **Unity Game Forge** e a direção comercial definida para você abrir uma nova conversa dentro de `C:\Users\teixe\.gemini\antigravity\scratch\unity-game-forge` e continuar com contexto total.

## Posicionamento Comercial (Itch.io / Gumroad / Unity Asset Store)
- **Proposta de Valor:** *"Roguelike Balance & Synergy Lab + Data-Driven Unity Toolkit"* — editar itens, skills, sinergias, inimigos, dungeons 3D e diálogos em um Studio visual, simular até 10.000 lutas/runs em segundos e sincronizar com a Unity.
- **Estratégia de Lançamento:**
  1. Validar com **Cena Demo Jogável** na Unity + **Sync 1-clique**.
  2. Lançar primeiro no **Itch.io e Gumroad** (considerar edição Free/Lite + Pro paga).
  3. Polir padrões da **Unity Asset Store** (`.asmdef`, compatibilidade URP/Built-in, docs em inglês, vídeo/GIF de 30s) e publicar.

## O que já está pronto e validado
1. **Studio Web (`studio/`):** `cd studio; npm.cmd run dev` (`http://localhost:5173/`).
   - Abas: `Items`, `Skills`, `Enemies`, `Synergies`, `Combat Lab` (1v1 + Multi-Floor), `Dungeon 3D` (Three.js), `Quests & Dialogue` (com Playtest) e `Unity Bridge`.
2. **Pacote Unity (`unity-package/`):**
   - `Scripts/GameForgeModels.cs`, `GameForgeCombat.cs`, `GameForgeDungeonBuilder.cs`, `GameForgeDialogueRunner.cs`
   - `Editor/GameForgeImporter.cs` (`Tools → GameForge → Import JSON Database`)
3. **GitHub & Unity MCP:**
   - Repositório: `https://github.com/narumibr/unity-game-forge.git` (`origin/master`).
   - `unityMCP` verificado e respondendo ao vivo na cena `SampleScene`.

## Como continuar na próxima conversa
Ao abrir o novo chat dentro da pasta `unity-game-forge`, cole:

> *"Leia `GEMINI.md`, `STATUS.md` e `PROXIMOS_PASSOS.md`. Vamos seguir o loop (`loop-orchestrator`) rumo ao produto comercial: primeiro, conectar os scripts de `unity-package/` no meu projeto Unity via `unityMCP`, importar o `gameforge-data.json` e montar a base da nossa Cena Demo Jogável na `SampleScene`."*
