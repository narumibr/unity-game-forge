import type { ForgeProject, StatBlock } from '../types/forge';

function normalizeDeltaStats(stats?: Partial<StatBlock>): StatBlock {
  return {
    hp: stats?.hp ?? 0,
    attack: stats?.attack ?? 0,
    defense: stats?.defense ?? 0,
    speed: stats?.speed ?? 0,
    critChance: stats?.critChance ?? 0,
    critMultiplier: stats?.critMultiplier ?? 0,
  };
}

function normalizeBaseStats(stats?: Partial<StatBlock>): StatBlock {
  return {
    hp: stats?.hp ?? 0,
    attack: stats?.attack ?? 0,
    defense: stats?.defense ?? 0,
    speed: stats?.speed ?? 0,
    critChance: stats?.critChance ?? 0,
    critMultiplier: stats?.critMultiplier ?? 1.5,
  };
}

export function normalizeForUnity(project: ForgeProject, updatedAtOverride?: string) {
  return {
    version: project.version ?? '1.0.0',
    projectName: project.projectName ?? 'Untitled Forge Project',
    updatedAt: updatedAtOverride ?? project.updatedAt ?? new Date().toISOString(),
    items: (project.items ?? []).map((item) => ({
      id: item.id,
      name: item.name,
      rarity: item.rarity,
      slot: item.slot,
      cost: item.cost ?? 0,
      description: item.description ?? '',
      tags: [...(item.tags ?? [])],
      stats: normalizeDeltaStats(item.stats),
    })),
    skills: (project.skills ?? []).map((skill) => ({
      id: skill.id,
      name: skill.name,
      type: skill.type,
      damageMultiplier: skill.damageMultiplier ?? 1,
      cooldown: skill.cooldown ?? 0,
      manaCost: skill.manaCost ?? 0,
      statusEffect: skill.statusEffect ?? 'None',
      statusPower: skill.statusPower ?? 0,
      statusDuration: skill.statusDuration ?? 0,
      tags: [...(skill.tags ?? [])],
      description: skill.description ?? '',
    })),
    enemies: (project.enemies ?? []).map((enemy) => ({
      id: enemy.id,
      name: enemy.name,
      tier: enemy.tier,
      level: enemy.level ?? 1,
      xpReward: enemy.xpReward ?? 0,
      goldReward: enemy.goldReward ?? 0,
      stats: normalizeBaseStats(enemy.stats),
      skillIds: [...(enemy.skillIds ?? [])],
      lootTable: (enemy.lootTable ?? []).map((drop) => ({
        itemId: drop.itemId,
        dropChance: drop.dropChance ?? 0,
      })),
      tags: [...(enemy.tags ?? [])],
    })),
    synergies: (project.synergies ?? []).map((syn) => ({
      id: syn.id,
      name: syn.name,
      requiredTags: [...(syn.requiredTags ?? [])],
      minCount: syn.minCount ?? 0,
      bonusStats: normalizeDeltaStats(syn.bonusStats),
      bonusDamagePercent: syn.bonusDamagePercent ?? 0,
      description: syn.description ?? '',
    })),
    heroPreset: {
      name: project.heroPreset?.name ?? 'Hero',
      level: project.heroPreset?.level ?? 1,
      baseStats: normalizeBaseStats(project.heroPreset?.baseStats),
      equippedItemIds: [...(project.heroPreset?.equippedItemIds ?? [])],
      skillIds: [...(project.heroPreset?.skillIds ?? [])],
    },
    dialogues: (project.dialogues ?? []).map((dlg) => ({
      id: dlg.id,
      title: dlg.title ?? '',
      npcName: dlg.npcName ?? '',
      startNodeId: dlg.startNodeId ?? '',
      nodes: (dlg.nodes ?? []).map((node) => ({
        id: node.id,
        speaker: node.speaker ?? '',
        text: node.text ?? '',
        choices: (node.choices ?? []).map((ch) => ({
          id: ch.id,
          text: ch.text ?? '',
          nextNodeId: ch.nextNodeId ?? '',
          requiredItemId: ch.requiredItemId ?? '',
          grantItemId: ch.grantItemId ?? '',
          grantXp: ch.grantXp ?? 0,
          startQuestId: ch.startQuestId ?? '',
        })),
      })),
    })),
    quests: (project.quests ?? []).map((q) => ({
      id: q.id,
      title: q.title ?? '',
      giverNpc: q.giverNpc ?? '',
      description: q.description ?? '',
      targetEnemyId: q.targetEnemyId ?? '',
      targetCount: q.targetCount ?? 1,
      rewardXp: q.rewardXp ?? 0,
      rewardGold: q.rewardGold ?? 0,
      rewardItemId: q.rewardItemId ?? '',
    })),
  };
}

export function generateUnityJson(project: ForgeProject): string {
  return JSON.stringify(normalizeForUnity(project, new Date().toISOString()), null, 2);
}

export const UNITY_MODELS_CS = `using System;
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
        public float critMultiplier = 1.5f;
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
        public StatBlock bonusStats = new StatBlock();
        public float bonusDamagePercent;
        public string description;
    }

    [Serializable]
    public class ForgeProjectData
    {
        public string version;
        public string projectName;
        public List<ForgeItemData> items = new List<ForgeItemData>();
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
        public List<ForgeEnemyData> enemies = new List<ForgeEnemyData>();
        public List<ForgeSynergyData> synergies = new List<ForgeSynergyData>();
    }

    // ScriptableObject Database generated by GameForgeImporter
    [CreateAssetMenu(fileName = "GameForgeDatabase", menuName = "GameForge/Database")]
    public class GameForgeDatabaseSO : ScriptableObject
    {
        public string projectName;
        public List<ForgeItemData> items = new List<ForgeItemData>();
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
        public List<ForgeEnemyData> enemies = new List<ForgeEnemyData>();
        public List<ForgeSynergyData> synergies = new List<ForgeSynergyData>();

        public ForgeItemData GetItem(string id) => items.Find(x => x.id == id);
        public ForgeSkillData GetSkill(string id) => skills.Find(x => x.id == id);
        public ForgeEnemyData GetEnemy(string id) => enemies.Find(x => x.id == id);
    }
}
`;

export const UNITY_IMPORTER_CS = `#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEngine;

namespace GameForge.Editor
{
    public static class GameForgeImporter
    {
        private const string OutputAssetPath = "Assets/GameForgeData/GameForgeDatabase.asset";

        [MenuItem("Tools/GameForge/Import JSON Database")]
        public static void ImportJson()
        {
            string path = EditorUtility.OpenFilePanel("Select gameforge-data.json", Application.dataPath, "json");
            if (string.IsNullOrEmpty(path)) return;

            string json = File.ReadAllText(path);
            ForgeProjectData data = JsonUtility.FromJson<ForgeProjectData>(json);
            if (data == null)
            {
                Debug.LogError("[GameForge] Failed to parse JSON.");
                return;
            }

            string folder = Path.GetDirectoryName(OutputAssetPath);
            if (!Directory.Exists(folder))
            {
                Directory.CreateDirectory(folder);
            }

            GameForgeDatabaseSO db = AssetDatabase.LoadAssetAtPath<GameForgeDatabaseSO>(OutputAssetPath);
            if (db == null)
            {
                db = ScriptableObject.CreateInstance<GameForgeDatabaseSO>();
                AssetDatabase.CreateAsset(db, OutputAssetPath);
            }

            db.projectName = data.projectName;
            db.items = data.items;
            db.skills = data.skills;
            db.enemies = data.enemies;
            db.synergies = data.synergies;

            EditorUtility.SetDirty(db);
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            Debug.Log($"[GameForge] Imported '{db.projectName}': {db.items.Count} items, {db.skills.Count} skills, {db.enemies.Count} enemies, {db.synergies.Count} synergies.");
        }
    }
}
#endif
`;

export const UNITY_COMBAT_CS = `using System.Collections.Generic;
using UnityEngine;

namespace GameForge
{
    public static class GameForgeCombat
    {
        /// <summary>
        /// Exact same damage formula used in the GameForge Studio Combat Simulator.
        /// </summary>
        public static int CalculateDamage(
            int rawAttack,
            float skillMultiplier,
            float bonusDamagePercent,
            int targetDefense,
            float critChance,
            float critMultiplier,
            out bool isCrit)
        {
            isCrit = Random.value < Mathf.Clamp01(critChance);
            float critFactor = isCrit ? Mathf.Max(1f, critMultiplier) : 1f;
            float mitigation = 100f / (100f + Mathf.Max(0, targetDefense) * 3f);
            float raw = rawAttack * skillMultiplier * (1f + bonusDamagePercent / 100f) * critFactor;
            return Mathf.Max(1, Mathf.RoundToInt(raw * mitigation));
        }

        public static List<ForgeSynergyData> ResolveSynergies(
            IEnumerable<string> equippedTags,
            List<ForgeSynergyData> allSynergies)
        {
            var tagSet = new HashSet<string>(equippedTags);
            var active = new List<ForgeSynergyData>();

            foreach (var syn in allSynergies)
            {
                bool matches = true;
                foreach (var req in syn.requiredTags)
                {
                    if (!tagSet.Contains(req))
                    {
                        matches = false;
                        break;
                    }
                }
                if (matches) active.Add(syn);
            }
            return active;
        }
    }
}
`;
