import type {
  ForgeEnemy,
  ForgeItem,
  ForgeProject,
  ForgeSkill,
  ForgeSynergy,
  HeroPreset,
  StatBlock,
} from '../types/forge';

export interface ResolvedBuild {
  stats: StatBlock;
  activeSynergies: ForgeSynergy[];
  bonusDamagePercent: number;
  allTags: string[];
  skills: ForgeSkill[];
}

export interface CombatLogEntry {
  turn: number;
  actor: 'Hero' | 'Enemy' | 'System';
  message: string;
}

export interface SimulationSummary {
  iterations: number;
  wins: number;
  losses: number;
  winRate: number;
  avgTurns: number;
  avgHeroHpRemainingOnWin: number;
  avgDamageDealtPerFight: number;
  avgDps: number;
  hpRemainingBuckets: number[]; // 10 buckets: 0-10%, 10-20%, ..., 90-100%
  sampleLog: CombatLogEntry[];
  resolvedHero: ResolvedBuild;
}

export function resolveHeroBuild(
  hero: HeroPreset,
  project: ForgeProject
): ResolvedBuild {
  const stats: StatBlock = { ...hero.baseStats };
  const tagSet = new Set<string>();

  const equippedItems: ForgeItem[] = hero.equippedItemIds
    .map((id) => project.items.find((i) => i.id === id))
    .filter((i): i is ForgeItem => Boolean(i));

  const skills: ForgeSkill[] = hero.skillIds
    .map((id) => project.skills.find((s) => s.id === id))
    .filter((s): s is ForgeSkill => Boolean(s));

  for (const item of equippedItems) {
    item.tags.forEach((t) => tagSet.add(t));
    stats.hp += item.stats.hp ?? 0;
    stats.attack += item.stats.attack ?? 0;
    stats.defense += item.stats.defense ?? 0;
    stats.speed += item.stats.speed ?? 0;
    stats.critChance += item.stats.critChance ?? 0;
    stats.critMultiplier += item.stats.critMultiplier ?? 0;
  }

  for (const skill of skills) {
    skill.tags.forEach((t) => tagSet.add(t));
  }

  const activeSynergies: ForgeSynergy[] = [];
  let bonusDamagePercent = 0;

  for (const syn of project.synergies) {
    const hasAll = syn.requiredTags.every((t) => tagSet.has(t));
    if (hasAll) {
      activeSynergies.push(syn);
      bonusDamagePercent += syn.bonusDamagePercent;
      stats.hp += syn.bonusStats.hp ?? 0;
      stats.attack += syn.bonusStats.attack ?? 0;
      stats.defense += syn.bonusStats.defense ?? 0;
      stats.speed += syn.bonusStats.speed ?? 0;
      stats.critChance += syn.bonusStats.critChance ?? 0;
      stats.critMultiplier += syn.bonusStats.critMultiplier ?? 0;
    }
  }

  // Clamp sensible bounds
  stats.hp = Math.max(1, Math.round(stats.hp));
  stats.attack = Math.max(1, Math.round(stats.attack));
  stats.defense = Math.max(0, Math.round(stats.defense));
  stats.speed = Math.max(1, Math.round(stats.speed));
  stats.critChance = Math.min(1, Math.max(0, stats.critChance));
  stats.critMultiplier = Math.max(1, stats.critMultiplier);

  return {
    stats,
    activeSynergies,
    bonusDamagePercent,
    allTags: Array.from(tagSet),
    skills,
  };
}

interface CombatantState {
  name: string;
  maxHp: number;
  hp: number;
  shield: number;
  attack: number;
  defense: number;
  speed: number;
  critChance: number;
  critMultiplier: number;
  bonusDamagePercent: number;
  skills: ForgeSkill[];
  cooldowns: Record<string, number>;
  burnTurns: number;
  burnPower: number;
  poisonTurns: number;
  poisonPower: number;
  stunned: boolean;
}

function calcDamage(
  rawAttack: number,
  multiplier: number,
  bonusDmgPct: number,
  targetDefense: number,
  critChance: number,
  critMultiplier: number
): { damage: number; isCrit: boolean } {
  const isCrit = Math.random() < critChance;
  const critFactor = isCrit ? critMultiplier : 1;
  const mitigation = 100 / (100 + Math.max(0, targetDefense) * 3);
  const raw = rawAttack * multiplier * (1 + bonusDmgPct / 100) * critFactor;
  return {
    damage: Math.max(1, Math.round(raw * mitigation)),
    isCrit,
  };
}

function applyDamage(target: CombatantState, amount: number): number {
  let remaining = amount;
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, remaining);
    target.shield -= absorbed;
    remaining -= absorbed;
  }
  target.hp = Math.max(0, target.hp - remaining);
  return remaining;
}

function pickSkill(c: CombatantState): ForgeSkill | null {
  const ready = c.skills.filter(
    (s) => s.type !== 'Passive' && (c.cooldowns[s.id] ?? 0) <= 0
  );
  if (ready.length === 0) return null;
  // Prefer Ultimate, then highest damageMultiplier
  ready.sort((a, b) => {
    if (a.type === 'Ultimate' && b.type !== 'Ultimate') return -1;
    if (b.type === 'Ultimate' && a.type !== 'Ultimate') return 1;
    return b.damageMultiplier - a.damageMultiplier;
  });
  return ready[0];
}

function tickCooldowns(c: CombatantState) {
  for (const id of Object.keys(c.cooldowns)) {
    if (c.cooldowns[id] > 0) c.cooldowns[id] -= 1;
  }
}

function runSingleFight(
  heroBuild: ResolvedBuild,
  enemy: ForgeEnemy,
  project: ForgeProject,
  recordLog: boolean,
  initialHeroHp?: number
): {
  heroWon: boolean;
  turns: number;
  heroHpRemaining: number;
  heroDamageDealt: number;
  log: CombatLogEntry[];
} {
  const enemySkills = enemy.skillIds
    .map((id) => project.skills.find((s) => s.id === id))
    .filter((s): s is ForgeSkill => Boolean(s));

  const hero: CombatantState = {
    name: project.heroPreset.name,
    maxHp: heroBuild.stats.hp,
    hp: initialHeroHp !== undefined ? Math.min(heroBuild.stats.hp, Math.max(1, initialHeroHp)) : heroBuild.stats.hp,
    shield: 0,
    attack: heroBuild.stats.attack,
    defense: heroBuild.stats.defense,
    speed: heroBuild.stats.speed,
    critChance: heroBuild.stats.critChance,
    critMultiplier: heroBuild.stats.critMultiplier,
    bonusDamagePercent: heroBuild.bonusDamagePercent,
    skills: heroBuild.skills,
    cooldowns: {},
    burnTurns: 0,
    burnPower: 0,
    poisonTurns: 0,
    poisonPower: 0,
    stunned: false,
  };

  const foe: CombatantState = {
    name: enemy.name,
    maxHp: enemy.stats.hp,
    hp: enemy.stats.hp,
    shield: 0,
    attack: enemy.stats.attack,
    defense: enemy.stats.defense,
    speed: enemy.stats.speed,
    critChance: enemy.stats.critChance,
    critMultiplier: enemy.stats.critMultiplier,
    bonusDamagePercent: 0,
    skills: enemySkills,
    cooldowns: {},
    burnTurns: 0,
    burnPower: 0,
    poisonTurns: 0,
    poisonPower: 0,
    stunned: false,
  };

  const log: CombatLogEntry[] = [];
  let turns = 0;
  let heroDamageDealt = 0;
  const maxTurns = 60;

  if (recordLog && heroBuild.activeSynergies.length > 0) {
    log.push({
      turn: 0,
      actor: 'System',
      message: `Active Synergies: ${heroBuild.activeSynergies.map((s) => s.name).join(', ')} (+${heroBuild.bonusDamagePercent}% DMG)`,
    });
  }

  const performAction = (
    attacker: CombatantState,
    defender: CombatantState,
    actorLabel: 'Hero' | 'Enemy',
    turn: number
  ) => {
    // Status DoTs at start of turn
    if (attacker.burnTurns > 0) {
      const dmg = applyDamage(attacker, attacker.burnPower);
      attacker.burnTurns -= 1;
      if (recordLog) {
        log.push({
          turn,
          actor: 'System',
          message: `${attacker.name} takes ${dmg} Burn damage (${attacker.hp}/${attacker.maxHp} HP).`,
        });
      }
      if (attacker.hp <= 0) return;
    }

    if (attacker.poisonTurns > 0) {
      const dmg = applyDamage(attacker, attacker.poisonPower);
      attacker.poisonTurns -= 1;
      if (recordLog) {
        log.push({
          turn,
          actor: 'System',
          message: `${attacker.name} takes ${dmg} Poison damage (${attacker.hp}/${attacker.maxHp} HP).`,
        });
      }
      if (attacker.hp <= 0) return;
    }

    if (attacker.stunned) {
      attacker.stunned = false;
      if (recordLog) {
        log.push({ turn, actor: actorLabel, message: `${attacker.name} is Stunned and skips the turn!` });
      }
      tickCooldowns(attacker);
      return;
    }

    const skill = pickSkill(attacker);
    const mult = skill ? skill.damageMultiplier : 1.0;
    const { damage, isCrit } = calcDamage(
      attacker.attack,
      mult,
      attacker.bonusDamagePercent,
      defender.defense,
      attacker.critChance,
      attacker.critMultiplier
    );

    const hpLost = applyDamage(defender, damage);
    if (actorLabel === 'Hero') heroDamageDealt += damage;

    if (skill) {
      attacker.cooldowns[skill.id] = skill.cooldown;
      if (skill.statusEffect === 'Burn') {
        defender.burnTurns = skill.statusDuration;
        defender.burnPower = skill.statusPower;
      } else if (skill.statusEffect === 'Poison') {
        defender.poisonTurns = skill.statusDuration;
        defender.poisonPower = skill.statusPower;
      } else if (skill.statusEffect === 'Shield') {
        attacker.shield += skill.statusPower;
      } else if (skill.statusEffect === 'Stun') {
        defender.stunned = true;
      } else if (skill.statusEffect === 'Lifesteal') {
        const heal = Math.round((hpLost * skill.statusPower) / 100);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
      }
    }

    if (recordLog) {
      const skillName = skill ? skill.name : 'Basic Attack';
      const critTag = isCrit ? ' [CRIT!]' : '';
      const effectTag =
        skill && skill.statusEffect !== 'None' ? ` (+${skill.statusEffect})` : '';
      log.push({
        turn,
        actor: actorLabel,
        message: `${attacker.name} uses ${skillName}${critTag} for ${damage} dmg${effectTag}. ${defender.name}: ${defender.hp}/${defender.maxHp} HP.`,
      });
    }

    tickCooldowns(attacker);
  };

  while (hero.hp > 0 && foe.hp > 0 && turns < maxTurns) {
    turns += 1;
    const heroFirst = hero.speed >= foe.speed;

    if (heroFirst) {
      performAction(hero, foe, 'Hero', turns);
      if (foe.hp <= 0 || hero.hp <= 0) break;
      performAction(foe, hero, 'Enemy', turns);
    } else {
      performAction(foe, hero, 'Enemy', turns);
      if (hero.hp <= 0 || foe.hp <= 0) break;
      performAction(hero, foe, 'Hero', turns);
    }
  }

  return {
    heroWon: hero.hp > 0 && foe.hp <= 0,
    turns,
    heroHpRemaining: hero.hp,
    heroDamageDealt,
    log,
  };
}

export function runMonteCarloSimulation(
  project: ForgeProject,
  enemyId: string,
  iterations = 1000
): SimulationSummary | null {
  const enemy = project.enemies.find((e) => e.id === enemyId);
  if (!enemy) return null;

  const resolvedHero = resolveHeroBuild(project.heroPreset, project);

  let wins = 0;
  let totalTurns = 0;
  let totalWinHp = 0;
  let totalDamageDealt = 0;
  const buckets = new Array(10).fill(0);
  let sampleLog: CombatLogEntry[] = [];

  for (let i = 0; i < iterations; i++) {
    const res = runSingleFight(resolvedHero, enemy, project, i === 0);
    if (i === 0) sampleLog = res.log;

    totalTurns += res.turns;
    totalDamageDealt += res.heroDamageDealt;

    if (res.heroWon) {
      wins += 1;
      totalWinHp += res.heroHpRemaining;
      const pct = res.heroHpRemaining / resolvedHero.stats.hp;
      const idx = Math.min(9, Math.floor(pct * 10));
      buckets[idx] += 1;
    }
  }

  const losses = iterations - wins;
  const avgTurns = totalTurns / iterations;
  const avgDamageDealtPerFight = totalDamageDealt / iterations;

  return {
    iterations,
    wins,
    losses,
    winRate: (wins / iterations) * 100,
    avgTurns,
    avgHeroHpRemainingOnWin: wins > 0 ? totalWinHp / wins : 0,
    avgDamageDealtPerFight,
    avgDps: avgTurns > 0 ? avgDamageDealtPerFight / avgTurns : 0,
    hpRemainingBuckets: buckets,
    sampleLog,
    resolvedHero,
  };
}

export interface GauntletFloorResult {
  floor: number;
  enemyId: string;
  enemyName: string;
  survivalRate: number;
  avgHpAfterFloor: number;
}

export interface GauntletSummary {
  iterations: number;
  fullClears: number;
  clearRate: number;
  avgFloorsCleared: number;
  floors: GauntletFloorResult[];
  sampleLog: CombatLogEntry[];
  resolvedHero: ResolvedBuild;
}

export function runGauntletSimulation(
  project: ForgeProject,
  enemyIds: string[],
  restHealPercent = 20,
  iterations = 1000
): GauntletSummary | null {
  const floorEnemies = enemyIds
    .map((id) => project.enemies.find((e) => e.id === id))
    .filter((e): e is ForgeEnemy => Boolean(e));

  if (floorEnemies.length === 0) return null;

  const resolvedHero = resolveHeroBuild(project.heroPreset, project);
  const floorSurvivals = new Array(floorEnemies.length).fill(0);
  const floorHpTotals = new Array(floorEnemies.length).fill(0);
  let fullClears = 0;
  let totalFloorsCleared = 0;
  let sampleLog: CombatLogEntry[] = [];

  for (let i = 0; i < iterations; i++) {
    let currentHp = resolvedHero.stats.hp;
    let clearedThisRun = 0;

    for (let f = 0; f < floorEnemies.length; f++) {
      const enemy = floorEnemies[f];
      const recordThis = i === 0;
      const res = runSingleFight(resolvedHero, enemy, project, recordThis, currentHp);

      if (recordThis) {
        sampleLog.push({
          turn: f + 1,
          actor: 'System',
          message: `--- Floor ${f + 1}: ${enemy.name} (Hero starts with ${currentHp}/${resolvedHero.stats.hp} HP) ---`,
        });
        sampleLog.push(...res.log);
      }

      if (!res.heroWon) {
        if (recordThis) {
          sampleLog.push({
            turn: f + 1,
            actor: 'System',
            message: `Defeated on Floor ${f + 1} (${enemy.name}).`,
          });
        }
        break;
      }

      clearedThisRun += 1;
      floorSurvivals[f] += 1;
      currentHp = res.heroHpRemaining;

      // Apply rest heal between floors (except after final floor)
      if (f < floorEnemies.length - 1 && restHealPercent > 0) {
        const healAmt = Math.round((resolvedHero.stats.hp * restHealPercent) / 100);
        currentHp = Math.min(resolvedHero.stats.hp, currentHp + healAmt);
        if (recordThis) {
          sampleLog.push({
            turn: f + 1,
            actor: 'System',
            message: `Rest after Floor ${f + 1}: +${healAmt} HP (${currentHp}/${resolvedHero.stats.hp} HP).`,
          });
        }
      }

      floorHpTotals[f] += currentHp;
    }

    totalFloorsCleared += clearedThisRun;
    if (clearedThisRun === floorEnemies.length) {
      fullClears += 1;
    }
  }

  return {
    iterations,
    fullClears,
    clearRate: (fullClears / iterations) * 100,
    avgFloorsCleared: totalFloorsCleared / iterations,
    floors: floorEnemies.map((enemy, idx) => ({
      floor: idx + 1,
      enemyId: enemy.id,
      enemyName: enemy.name,
      survivalRate: (floorSurvivals[idx] / iterations) * 100,
      avgHpAfterFloor:
        floorSurvivals[idx] > 0 ? floorHpTotals[idx] / floorSurvivals[idx] : 0,
    })),
    sampleLog,
    resolvedHero,
  };
}
