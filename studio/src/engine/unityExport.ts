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
    uiLayout: project.uiLayout ?? {
      presetName: 'Bottom Tactical Dock',
      accentColor: '#f5d15c',
      panelOpacity: 0.92,
      hudPanel: { anchor: 'top-left', offsetX: 14, offsetY: 14, width: 410, height: 158 },
      combatBar: { anchor: 'bottom-center', offsetX: 0, offsetY: 14, width: 760, height: 195 },
      dialogueBox: { anchor: 'bottom-center', offsetX: 0, offsetY: 18, width: 600, height: 240 },
    },
  };
}

export function generateUnityJson(project: ForgeProject): string {
  return JSON.stringify(normalizeForUnity(project, new Date().toISOString()), null, 2);
}
