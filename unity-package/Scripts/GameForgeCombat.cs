using System.Collections.Generic;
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
