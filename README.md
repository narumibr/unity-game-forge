# Unity Game Forge (AI-First RPG & Roguelike Studio)

Ferramenta visual orientada a dados para projetar, simular e balancear sistemas de **RPG, Roguelike e Estratégia** antes de importar para a **Unity**.

## Como rodar o Studio
```powershell
cd studio
npm.cmd run dev
```

## O que está incluso no MVP
1. **Items & Relics:** Editor de itens, raridades, slots, modificadores de status e tags de sinergia.
2. **Skills:** Habilidades ativas/passivas/ultimates com multiplicador de dano, cooldown e efeitos (`Burn`, `Poison`, `Stun`, `Shield`, `Lifesteal`).
3. **Enemies & Loot:** Criação de inimigos (`Minion`, `Elite`, `Boss`), skills atribuídas e tabelas de drop.
4. **Synergies:** Regras de combinação de tags (ex: `Fire + Poison = Toxic Ignition`).
5. **Combat Lab (Simulador Monte Carlo):** Simula de 500 a 10.000 lutas em milissegundos, mostra taxa de vitória, média de turnos, DPS, distribuição de HP restante e log turno a turno.
6. **Unity Bridge:** Exporta `gameforge-data.json` e fornece os scripts C# (`GameForgeModels.cs`, `GameForgeImporter.cs`, `GameForgeCombat.cs`) para importar tudo como `ScriptableObject` na Unity via **Tools → GameForge → Import JSON Database**.
