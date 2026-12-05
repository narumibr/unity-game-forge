import modelsCs from '../../../unity-package/Scripts/GameForgeModels.cs?raw';
import combatCs from '../../../unity-package/Scripts/GameForgeCombat.cs?raw';
import dungeonBuilderCs from '../../../unity-package/Scripts/GameForgeDungeonBuilder.cs?raw';
import enemyEncounterCs from '../../../unity-package/Scripts/GameForgeEnemyEncounter.cs?raw';
import runControllerCs from '../../../unity-package/Scripts/GameForgeRunController.cs?raw';
import dialogueRunnerCs from '../../../unity-package/Scripts/GameForgeDialogueRunner.cs?raw';
import npcInteractableCs from '../../../unity-package/Scripts/GameForgeNpcInteractable.cs?raw';
import floatingTextCs from '../../../unity-package/Scripts/GameForgeFloatingText.cs?raw';
import importerCs from '../../../unity-package/Editor/GameForgeImporter.cs?raw';

export interface UnityScriptEntry {
  id: string;
  filename: string;
  unityPath: string;
  content: string;
}

export const UNITY_SCRIPTS_CATALOG: UnityScriptEntry[] = [
  {
    id: 'models',
    filename: 'GameForgeModels.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeModels.cs',
    content: modelsCs,
  },
  {
    id: 'combat',
    filename: 'GameForgeCombat.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeCombat.cs',
    content: combatCs,
  },
  {
    id: 'dungeon',
    filename: 'GameForgeDungeonBuilder.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeDungeonBuilder.cs',
    content: dungeonBuilderCs,
  },
  {
    id: 'encounter',
    filename: 'GameForgeEnemyEncounter.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeEnemyEncounter.cs',
    content: enemyEncounterCs,
  },
  {
    id: 'runController',
    filename: 'GameForgeRunController.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeRunController.cs',
    content: runControllerCs,
  },
  {
    id: 'dialogue',
    filename: 'GameForgeDialogueRunner.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeDialogueRunner.cs',
    content: dialogueRunnerCs,
  },
  {
    id: 'npcInteractable',
    filename: 'GameForgeNpcInteractable.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeNpcInteractable.cs',
    content: npcInteractableCs,
  },
  {
    id: 'floatingText',
    filename: 'GameForgeFloatingText.cs',
    unityPath: 'Assets/GameForge/Scripts/GameForgeFloatingText.cs',
    content: floatingTextCs,
  },
  {
    id: 'importer',
    filename: 'GameForgeImporter.cs',
    unityPath: 'Assets/GameForge/Editor/GameForgeImporter.cs',
    content: importerCs,
  },
];
