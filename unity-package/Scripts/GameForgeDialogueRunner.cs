using System;
using System.Collections.Generic;
using UnityEngine;

namespace GameForge
{
    public class GameForgeDialogueRunner : MonoBehaviour
    {
        public GameForgeDatabaseSO database;

        public event Action<string> OnQuestStarted;
        public event Action<string> OnItemGranted;
        public event Action<int> OnXpGranted;

        private ForgeDialogueData _activeDialogue;
        private DialogueNodeData _currentNode;

        public DialogueNodeData StartDialogue(string dialogueId)
        {
            if (database == null) return null;
            _activeDialogue = database.dialogues.Find(d => d.id == dialogueId);
            if (_activeDialogue == null) return null;

            _currentNode = _activeDialogue.nodes.Find(n => n.id == _activeDialogue.startNodeId);
            return _currentNode;
        }

        public DialogueNodeData SelectChoice(int choiceIndex, Func<string, bool> playerHasItem = null)
        {
            if (_currentNode == null || choiceIndex < 0 || choiceIndex >= _currentNode.choices.Count)
                return null;

            DialogueChoiceData choice = _currentNode.choices[choiceIndex];

            if (!string.IsNullOrEmpty(choice.requiredItemId) && playerHasItem != null && !playerHasItem(choice.requiredItemId))
            {
                Debug.LogWarning($"[GameForge] Missing required item: {choice.requiredItemId}");
                return _currentNode;
            }

            if (!string.IsNullOrEmpty(choice.startQuestId)) OnQuestStarted?.Invoke(choice.startQuestId);
            if (!string.IsNullOrEmpty(choice.grantItemId)) OnItemGranted?.Invoke(choice.grantItemId);
            if (choice.grantXp > 0) OnXpGranted?.Invoke(choice.grantXp);

            if (string.IsNullOrEmpty(choice.nextNodeId))
            {
                _currentNode = null;
                return null;
            }

            _currentNode = _activeDialogue.nodes.Find(n => n.id == choice.nextNodeId);
            return _currentNode;
        }
    }
}
