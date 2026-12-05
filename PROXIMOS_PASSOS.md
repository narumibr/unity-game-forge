# Próximos Passos — Guia de Continuação (Nova Conversa)

Este arquivo resume exatamente onde paramos no **Unity Game Forge** para você abrir uma nova conversa já dentro do workspace (`C:\Users\teixe\.gemini\antigravity\scratch\unity-game-forge`) e continuar sem perder contexto.

## O que já está pronto e validado
1. **Studio Web (`studio/`):**
   - Rodar com `cd studio; npm.cmd run dev` (porta `5173`).
   - **Abas prontas:** `Items`, `Skills`, `Enemies`, `Synergies`, `Combat Lab` (1v1 + Multi-Floor Roguelike Run), `Dungeon 3D` (Three.js com *seed* e export JSON), `Quests & Dialogue` (nós + simulador de conversa) e `Unity Bridge`.
   - *Dica:* Se você já tinha dados antigos no `localStorage` antes da v1.3, clique em **Reset** no topo do Studio para carregar os diálogos e quests iniciais.
2. **Pacote Unity (`unity-package/`):**
   - `Scripts/GameForgeModels.cs` (inclui `GameForgeDatabaseSO`)
   - `Scripts/GameForgeCombat.cs`
   - `Scripts/GameForgeDungeonBuilder.cs`
   - `Scripts/GameForgeDialogueRunner.cs`
   - `Editor/GameForgeImporter.cs` (`Tools → GameForge → Import JSON Database`)
3. **GitHub & Unity MCP:**
   - Repositório conectado: `https://github.com/narumibr/unity-game-forge.git` (`origin/master`).
   - `unityMCP` verificado e respondendo ao vivo na cena `SampleScene`.

## Como continuar na próxima conversa
Ao abrir o novo chat dentro da pasta `unity-game-forge`, você pode colar algo assim:

> *"Leia `GEMINI.md`, `STATUS.md` e `PROXIMOS_PASSOS.md`. Quero seguir nosso loop (`loop-orchestrator`) para conectar os scripts de `unity-package/` no meu projeto Unity via `unityMCP`, importar o `gameforge-data.json` e gerar nossa primeira Dungeon 3D na `SampleScene`."*

## Sugestões de evolução após a primeira cena na Unity
1. **Controlador Jogável na Unity:** Movimentação de herói + trigger de encontro ao entrar em uma sala da dungeon.
2. **Hero/Class Presets no Studio:** Salvar múltiplos arquétipos de herói para comparar builds no Combat Lab.
3. **Exportação Unificada:** Botão para exportar dados + dungeon em um único pacote para a Unity.
