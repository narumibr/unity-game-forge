using System.Collections.Generic;
using UnityEngine;

namespace GameForge
{
    public class ResolvedHeroBuild
    {
        public StatBlock stats = new StatBlock();
        public List<ForgeSynergyData> activeSynergies = new List<ForgeSynergyData>();
        public float bonusDamagePercent;
        public List<string> allTags = new List<string>();
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
    }

    public class CombatantRuntime
    {
        public string name;
        public int maxHp;
        public int hp;
        public int shield;
        public int attack;
        public int defense;
        public int speed;
        public float critChance;
        public float critMultiplier;
        public float bonusDamagePercent;
        public List<ForgeSkillData> skills = new List<ForgeSkillData>();
        public Dictionary<string, int> cooldowns = new Dictionary<string, int>();
        public int burnTurns;
        public int burnPower;
        public int poisonTurns;
        public int poisonPower;
        public bool stunned;

        public int GetCooldown(string skillId)
        {
            return !string.IsNullOrEmpty(skillId) && cooldowns.TryGetValue(skillId, out int cd) ? cd : 0;
        }

        public bool IsSkillReady(ForgeSkillData skill)
        {
            return skill != null && skill.type != "Passive" && GetCooldown(skill.id) <= 0;
        }
    }

    public class CombatSession
    {
        public const int MaxTurns = 60;

        public CombatantRuntime Hero { get; }
        public CombatantRuntime Enemy { get; }
        public ForgeEnemyData EnemyData { get; }
        public int Turn { get; private set; }
        public bool IsFinished { get; private set; }
        public bool HeroWon { get; private set; }
        public List<string> Log { get; } = new List<string>();

        public CombatSession(
            string heroName,
            ResolvedHeroBuild heroBuild,
            ForgeEnemyData enemy,
            GameForgeDatabaseSO db,
            int initialHeroHp = -1)
        {
            EnemyData = enemy;
            int startHp = initialHeroHp > 0
                ? Mathf.Clamp(initialHeroHp, 1, heroBuild.stats.hp)
                : heroBuild.stats.hp;

            Hero = new CombatantRuntime
            {
                name = string.IsNullOrEmpty(heroName) ? "Hero" : heroName,
                maxHp = heroBuild.stats.hp,
                hp = startHp,
                attack = heroBuild.stats.attack,
                defense = heroBuild.stats.defense,
                speed = heroBuild.stats.speed,
                critChance = heroBuild.stats.critChance,
                critMultiplier = heroBuild.stats.critMultiplier,
                bonusDamagePercent = heroBuild.bonusDamagePercent,
                skills = new List<ForgeSkillData>(heroBuild.skills),
            };

            var enemySkills = new List<ForgeSkillData>();
            if (db != null && enemy.skillIds != null)
            {
                foreach (string id in enemy.skillIds)
                {
                    ForgeSkillData sk = db.GetSkill(id);
                    if (sk != null) enemySkills.Add(sk);
                }
            }

            Enemy = new CombatantRuntime
            {
                name = enemy.name,
                maxHp = Mathf.Max(1, enemy.stats.hp),
                hp = Mathf.Max(1, enemy.stats.hp),
                attack = Mathf.Max(1, enemy.stats.attack),
                defense = Mathf.Max(0, enemy.stats.defense),
                speed = Mathf.Max(1, enemy.stats.speed),
                critChance = Mathf.Clamp01(enemy.stats.critChance),
                critMultiplier = Mathf.Max(1f, enemy.stats.critMultiplier),
                bonusDamagePercent = 0f,
                skills = enemySkills,
            };

            if (heroBuild.activeSynergies.Count > 0)
            {
                var names = new List<string>();
                foreach (var s in heroBuild.activeSynergies) names.Add(s.name);
                Log.Add($"[Synergies] {string.Join(", ", names)} (+{heroBuild.bonusDamagePercent}% DMG)");
            }
            Log.Add($"Encounter started: {Hero.name} ({Hero.hp}/{Hero.maxHp} HP) vs {Enemy.name} ({Enemy.hp}/{Enemy.maxHp} HP)!");
        }

        public void ExecuteRound(ForgeSkillData chosenHeroSkill = null, bool autoPickHeroSkill = false)
        {
            if (IsFinished) return;

            Turn++;
            ForgeSkillData heroSkill = autoPickHeroSkill
                ? GameForgeCombat.PickSkill(Hero)
                : (Hero.IsSkillReady(chosenHeroSkill) ? chosenHeroSkill : null);

            bool heroFirst = Hero.speed >= Enemy.speed;
            if (heroFirst)
            {
                PerformAction(Hero, Enemy, heroSkill);
                if (Hero.hp > 0 && Enemy.hp > 0)
                {
                    PerformAction(Enemy, Hero, GameForgeCombat.PickSkill(Enemy));
                }
            }
            else
            {
                PerformAction(Enemy, Hero, GameForgeCombat.PickSkill(Enemy));
                if (Hero.hp > 0 && Enemy.hp > 0)
                {
                    PerformAction(Hero, Enemy, heroSkill);
                }
            }

            if (Hero.hp <= 0 || Enemy.hp <= 0 || Turn >= MaxTurns)
            {
                IsFinished = true;
                HeroWon = Hero.hp > 0 && Enemy.hp <= 0;
                Log.Add(HeroWon
                    ? $"[Victory] {Enemy.name} defeated in {Turn} turn(s)!"
                    : $"[Defeat] {Hero.name} fell on turn {Turn}.");
            }
        }

        private void PerformAction(CombatantRuntime attacker, CombatantRuntime defender, ForgeSkillData skill)
        {
            if (attacker.burnTurns > 0)
            {
                int dmg = GameForgeCombat.ApplyDamage(attacker, attacker.burnPower);
                attacker.burnTurns--;
                Log.Add($"[T{Turn}] {attacker.name} takes {dmg} Burn dmg ({attacker.hp}/{attacker.maxHp} HP).");
                if (attacker.hp <= 0) return;
            }

            if (attacker.poisonTurns > 0)
            {
                int dmg = GameForgeCombat.ApplyDamage(attacker, attacker.poisonPower);
                attacker.poisonTurns--;
                Log.Add($"[T{Turn}] {attacker.name} takes {dmg} Poison dmg ({attacker.hp}/{attacker.maxHp} HP).");
                if (attacker.hp <= 0) return;
            }

            if (attacker.stunned)
            {
                attacker.stunned = false;
                Log.Add($"[T{Turn}] {attacker.name} is Stunned and skips the turn!");
                GameForgeCombat.TickCooldowns(attacker);
                return;
            }

            if (skill != null && !attacker.IsSkillReady(skill))
            {
                skill = null;
            }

            float mult = skill != null ? skill.damageMultiplier : 1.0f;
            int damage = GameForgeCombat.CalculateDamage(
                attacker.attack,
                mult,
                attacker.bonusDamagePercent,
                defender.defense,
                attacker.critChance,
                attacker.critMultiplier,
                out bool isCrit
            );

            int hpLost = GameForgeCombat.ApplyDamage(defender, damage);

            if (skill != null)
            {
                attacker.cooldowns[skill.id] = skill.cooldown;
                switch (skill.statusEffect)
                {
                    case "Burn":
                        defender.burnTurns = skill.statusDuration;
                        defender.burnPower = skill.statusPower;
                        break;
                    case "Poison":
                        defender.poisonTurns = skill.statusDuration;
                        defender.poisonPower = skill.statusPower;
                        break;
                    case "Shield":
                        attacker.shield += skill.statusPower;
                        break;
                    case "Stun":
                        defender.stunned = true;
                        break;
                    case "Lifesteal":
                        int heal = Mathf.RoundToInt((hpLost * skill.statusPower) / 100f);
                        attacker.hp = Mathf.Min(attacker.maxHp, attacker.hp + heal);
                        break;
                }
            }

            string skillName = skill != null ? skill.name : "Basic Attack";
            string critTag = isCrit ? " [CRIT!]" : "";
            string effectTag = skill != null && !string.IsNullOrEmpty(skill.statusEffect) && skill.statusEffect != "None"
                ? $" (+{skill.statusEffect})"
                : "";
            Log.Add($"[T{Turn}] {attacker.name} uses {skillName}{critTag} for {damage} dmg{effectTag}. {defender.name}: {defender.hp}/{defender.maxHp} HP.");

            GameForgeCombat.TickCooldowns(attacker);
        }
    }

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

        /// <summary>
        /// Exact parity with studio/src/engine/combatSimulator.ts -> resolveHeroBuild.
        /// </summary>
        public static ResolvedHeroBuild ResolveHeroBuild(HeroPresetData hero, GameForgeDatabaseSO db)
        {
            var result = new ResolvedHeroBuild();
            if (hero == null) return result;

            var stats = new StatBlock
            {
                hp = hero.baseStats != null ? hero.baseStats.hp : 100,
                attack = hero.baseStats != null ? hero.baseStats.attack : 10,
                defense = hero.baseStats != null ? hero.baseStats.defense : 0,
                speed = hero.baseStats != null ? hero.baseStats.speed : 10,
                critChance = hero.baseStats != null ? hero.baseStats.critChance : 0f,
                critMultiplier = hero.baseStats != null ? hero.baseStats.critMultiplier : 1.5f,
            };

            var tagSet = new HashSet<string>();

            if (db != null && hero.equippedItemIds != null)
            {
                foreach (string itemId in hero.equippedItemIds)
                {
                    ForgeItemData item = db.GetItem(itemId);
                    if (item == null) continue;

                    if (item.tags != null)
                    {
                        foreach (string t in item.tags)
                        {
                            if (tagSet.Add(t)) result.allTags.Add(t);
                        }
                    }

                    if (item.stats != null)
                    {
                        stats.hp += item.stats.hp;
                        stats.attack += item.stats.attack;
                        stats.defense += item.stats.defense;
                        stats.speed += item.stats.speed;
                        stats.critChance += item.stats.critChance;
                        stats.critMultiplier += item.stats.critMultiplier;
                    }
                }
            }

            if (db != null && hero.skillIds != null)
            {
                foreach (string skillId in hero.skillIds)
                {
                    ForgeSkillData skill = db.GetSkill(skillId);
                    if (skill == null) continue;
                    result.skills.Add(skill);

                    if (skill.tags != null)
                    {
                        foreach (string t in skill.tags)
                        {
                            if (tagSet.Add(t)) result.allTags.Add(t);
                        }
                    }
                }
            }

            if (db != null && db.synergies != null)
            {
                result.activeSynergies = ResolveSynergies(tagSet, db.synergies);
                foreach (var syn in result.activeSynergies)
                {
                    result.bonusDamagePercent += syn.bonusDamagePercent;
                    if (syn.bonusStats != null)
                    {
                        stats.hp += syn.bonusStats.hp;
                        stats.attack += syn.bonusStats.attack;
                        stats.defense += syn.bonusStats.defense;
                        stats.speed += syn.bonusStats.speed;
                        stats.critChance += syn.bonusStats.critChance;
                        stats.critMultiplier += syn.bonusStats.critMultiplier;
                    }
                }
            }

            stats.hp = Mathf.Max(1, stats.hp);
            stats.attack = Mathf.Max(1, stats.attack);
            stats.defense = Mathf.Max(0, stats.defense);
            stats.speed = Mathf.Max(1, stats.speed);
            stats.critChance = Mathf.Clamp01(stats.critChance);
            stats.critMultiplier = Mathf.Max(1f, stats.critMultiplier);

            result.stats = stats;
            return result;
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

        public static int ApplyDamage(CombatantRuntime target, int amount)
        {
            int remaining = Mathf.Max(0, amount);
            if (target.shield > 0)
            {
                int absorbed = Mathf.Min(target.shield, remaining);
                target.shield -= absorbed;
                remaining -= absorbed;
            }
            target.hp = Mathf.Max(0, target.hp - remaining);
            return remaining;
        }

        public static ForgeSkillData PickSkill(CombatantRuntime combatant)
        {
            var ready = new List<ForgeSkillData>();
            foreach (var s in combatant.skills)
            {
                if (combatant.IsSkillReady(s)) ready.Add(s);
            }
            if (ready.Count == 0) return null;

            ready.Sort((a, b) =>
            {
                bool aUlt = a.type == "Ultimate";
                bool bUlt = b.type == "Ultimate";
                if (aUlt && !bUlt) return -1;
                if (bUlt && !aUlt) return 1;
                return b.damageMultiplier.CompareTo(a.damageMultiplier);
            });
            return ready[0];
        }

        public static void TickCooldowns(CombatantRuntime combatant)
        {
            var keys = new List<string>(combatant.cooldowns.Keys);
            foreach (string key in keys)
            {
                if (combatant.cooldowns[key] > 0)
                {
                    combatant.cooldowns[key] -= 1;
                }
            }
        }
    }
}
