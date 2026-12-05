# STATUS — Unity Game Forge

## Estado Atual
- **Fase:** **Polimento da Cena Demo & Kit de Lançamento (v1.4)** concluído e validado na Unity (`SampleScene.unity` + exportador `.unitypackage`).
- **Build & QA:** Studio Web (`tsc -b && vite build`) OK; Unity `SampleScene` validada em Play Mode (`0` erros), prefabs criados e exportação `.unitypackage` testada (`177 KB`).

## Concluído
- **2026-12-05:** **Polimento da Cena Demo & Exportador v1.4:** Hit-pulse em combate e guia de controles no `GameForgeRunController.cs`, material `GF_NPC.mat`, prefabs `GameForgePlayer.prefab` / `GameForgeNPC.prefab` e menu `Tools → GameForge → Export Commercial Package (.unitypackage)` no `GameForgeImporter.cs`.
- **2026-12-05:** **Empacotamento Comercial:** `GameForge.Runtime.asmdef`, `GameForge.Editor.asmdef`, auditoria URP/Built-in e `unity-package/README.md` em inglês.
- **2026-12-05:** **Unity Auto-Sync (1-Clique)** + **Base da Cena Demo Jogável (`SampleScene`)**.
- **2026-12-04:** **Visual Quest & Dialogue Forge**, **3D Dungeon & Encounter Architect**, **Combat Lab** e `unity-package/` base.

## Arquivos Principais
- `unity-package/Scripts/GameForgeRunController.cs`, `GameForgeNpcInteractable.cs`, `GameForgeFloatingText.cs`, `GameForge.Runtime.asmdef`
- `unity-package/Editor/GameForgeImporter.cs`, `GameForge.Editor.asmdef`, `unity-package/README.md`
- `studio/vite.config.ts`, `studio/src/components/UnityExportView.tsx`, `GEMINI.md`, `STATUS.md`, `PROXIMOS_PASSOS.md`

## Próximo Passo Recomendado
- **Release v1.4 (Itch.io / Gumroad / Asset Store):** Definir matriz Free/Lite vs Pro, criar `CHANGELOG.md` / `STORE_LISTING.md` (copy comercial em inglês) e gerar o pacote final de distribuição.

## Possíveis Próximas Etapas (Rumo ao Lançamento)
1. **Release v1.4 (Itch.io / Gumroad):** Copy comercial em inglês, tabela Free vs Pro e build final do release.
2. **Submissão Unity Asset Store:** Checklist de validação Asset Store e roteiro de vídeo/GIF de 30s.
3. **Expansão de Conteúdo:** Novos templates de heróis/sinergias no Studio Web.
