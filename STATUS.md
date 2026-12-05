# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** **UI Layout Forge + Tactical Combat Dock** concluído e validado ponta a ponta (Studio Web + 1-Click Sync + Unity `SampleScene`).
- **Build & QA:** Studio Web (`tsc -b && vite build`) OK; aba `UI Layout` + `Sync to Unity` testados no navegador (`0` erros); Unity `SampleScene` validada em Play Mode com combate ancorado na base (`bottom-center`, `0` erros).

## Concluído
- **2026-12-05:** **UI Layout Forge + Tactical Combat Dock:** Nova aba `UiLayoutForgeView.tsx` (presets, âncoras, opacidade, cor de destaque e preview 16:9 com zona segura 3D), schema `uiLayout` (`forge.ts` / `GameForgeModels.cs`) e `GameForgeRunController.cs` desobstruindo o centro 3D.
- **2026-12-05:** **Polimento da Cena Demo & Exportador v1.4:** Hit-pulse, guia de controles no HUD, `GF_NPC.mat`, prefabs e menu `Export Commercial Package (.unitypackage)`.
- **2026-12-05:** **Empacotamento Comercial:** `.asmdef`, auditoria URP/Built-in, `README.md` em inglês e **Unity Auto-Sync (1-Clique)**.
- **2026-12-04:** **Visual Quest & Dialogue Forge**, **3D Dungeon & Encounter Architect**, **Combat Lab** e `unity-package/` base.

## Arquivos Principais
- `studio/src/components/UiLayoutForgeView.tsx`, `UnityExportView.tsx`, `studio/vite.config.ts`
- `unity-package/Scripts/GameForgeRunController.cs`, `GameForgeModels.cs`, `GameForge.Runtime.asmdef`
- `unity-package/Editor/GameForgeImporter.cs`, `GameForge.Editor.asmdef`, `unity-package/README.md`
- `GEMINI.md`, `STATUS.md`, `PROXIMOS_PASSOS.md`

## Próximo Passo Recomendado
- **Release v1.4 (Itch.io / Gumroad / Asset Store):** Definir matriz Free/Lite vs Pro, criar `CHANGELOG.md` / `STORE_LISTING.md` (copy comercial em inglês) e gerar o pacote final de distribuição.

## Possíveis Próximas Etapas (Rumo ao Lançamento)
1. **Release v1.4 (Itch.io / Gumroad):** Copy comercial em inglês, tabela Free vs Pro e script `build:release`.
2. **Submissão Unity Asset Store:** Checklist de validação Asset Store e roteiro de vídeo/GIF de 30s.
3. **Expansão de Conteúdo:** Novos templates de heróis/sinergias no Studio Web.
