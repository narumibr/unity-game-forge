using System;
using System.Collections.Generic;
using UnityEngine;

namespace GameForge
{
    [Serializable]
    public class StatBlock
    {
        public int hp;
        public int attack;
        public int defense;
        public int speed;
        public float critChance;
        public float critMultiplier;
    }

    [Serializable]
    public class LootDropData
    {
        public string itemId;
        public float dropChance;
    }

    [Serializable]
    public class ForgeItemData
    {
        public string id;
        public string name;
        public string rarity;
        public string slot;
        public int cost;
        public string description;
        public List<string> tags = new List<string>();
        public StatBlock stats = new StatBlock();
    }

    [Serializable]
    public class ForgeSkillData
    {
        public string id;
        public string name;
        public string type;
        public float damageMultiplier = 1f;
        public int cooldown;
        public int manaCost;
        public string statusEffect;
        public int statusPower;
        public int statusDuration;
        public List<string> tags = new List<string>();
        public string description;
    }

    [Serializable]
    public class ForgeEnemyData
    {
        public string id;
        public string name;
        public string tier;
        public int level;
        public int xpReward;
        public int goldReward;
        public StatBlock stats = new StatBlock();
        public List<string> skillIds = new List<string>();
        public List<LootDropData> lootTable = new List<LootDropData>();
        public List<string> tags = new List<string>();
    }

    [Serializable]
    public class ForgeSynergyData
    {
        public string id;
        public string name;
        public List<string> requiredTags = new List<string>();
        public int minCount;
        public StatBlock bonusStats = new StatBlock();
        public float bonusDamagePercent;
        public string description;
    }

    [Serializable]
    public class HeroPresetData
    {
        public string name;
        public int level = 1;
        public StatBlock baseStats = new StatBlock();
        public List<string> equippedItemIds = new List<string>();
        public List<string> skillIds = new List<string>();
    }

    [Serializable]
    public class DialogueChoiceData
    {
        public string id;
        public string text;
        public string nextNodeId;
        public string requiredItemId;
        public string grantItemId;
        public int grantXp;
        public string startQuestId;
    }

    [Serializable]
    public class DialogueNodeData
    {
        public string id;
        public string speaker;
        public string text;
        public List<DialogueChoiceData> choices = new List<DialogueChoiceData>();
    }

    [Serializable]
    public class ForgeDialogueData
    {
        public string id;
        public string title;
        public string npcName;
        public string startNodeId;
        public List<DialogueNodeData> nodes = new List<DialogueNodeData>();
    }

    [Serializable]
    public class ForgeQuestData
    {
        public string id;
        public string title;
        public string giverNpc;
        public string description;
        public string targetEnemyId;
        public int targetCount;
        public int rewardXp;
        public int rewardGold;
        public string rewardItemId;
    }

    [Serializable]
    public class UiPanelLayoutData
    {
        public string anchor = "bottom-center";
        public float offsetX;
        public float offsetY = 14f;
        public float width = 760f;
        public float height = 195f;
    }

    [Serializable]
    public class ForgeUiLayoutData
    {
        public string presetName = "Bottom Tactical Dock";
        public string accentColor = "#f5d15c";
        public float panelOpacity = 0.92f;
        public UiPanelLayoutData hudPanel = new UiPanelLayoutData { anchor = "top-left", offsetX = 14f, offsetY = 14f, width = 410f, height = 158f };
        public UiPanelLayoutData combatBar = new UiPanelLayoutData { anchor = "bottom-center", offsetX = 0f, offsetY = 14f, width = 760f, height = 195f };
        public UiPanelLayoutData dialogueBox = new UiPanelLayoutData { anchor = "bottom-center", offsetX = 0f, offsetY = 18f, width = 600f, height = 240f };
    }

    [Serializable]
    public class ForgeProjectData
    {
        public string version;
        public string projectName;
        public string updatedAt;
        public List<ForgeItemData> items = new List<ForgeItemData>();
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
        public List<ForgeEnemyData> enemies = new List<ForgeEnemyData>();
        public List<ForgeSynergyData> synergies = new List<ForgeSynergyData>();
        public HeroPresetData heroPreset = new HeroPresetData();
        public List<ForgeDialogueData> dialogues = new List<ForgeDialogueData>();
        public List<ForgeQuestData> quests = new List<ForgeQuestData>();
        public ForgeUiLayoutData uiLayout = new ForgeUiLayoutData();
    }

    [CreateAssetMenu(fileName = "GameForgeDatabase", menuName = "GameForge/Database")]
    public class GameForgeDatabaseSO : ScriptableObject
    {
        public string projectName;
        public string updatedAt;
        public List<ForgeItemData> items = new List<ForgeItemData>();
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
        public List<ForgeEnemyData> enemies = new List<ForgeEnemyData>();
        public List<ForgeSynergyData> synergies = new List<ForgeSynergyData>();
        public HeroPresetData heroPreset = new HeroPresetData();
        public List<ForgeDialogueData> dialogues = new List<ForgeDialogueData>();
        public List<ForgeQuestData> quests = new List<ForgeQuestData>();
        public ForgeUiLayoutData uiLayout = new ForgeUiLayoutData();

        public ForgeItemData GetItem(string id) => items.Find(x => x.id == id);
        public ForgeSkillData GetSkill(string id) => skills.Find(x => x.id == id);
        public ForgeEnemyData GetEnemy(string id) => enemies.Find(x => x.id == id);
        public ForgeDialogueData GetDialogue(string id) => dialogues.Find(x => x.id == id);
        public ForgeQuestData GetQuest(string id) => quests.Find(x => x.id == id);
    }
}
