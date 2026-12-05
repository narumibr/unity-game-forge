using System.Collections.Generic;
using UnityEngine;
using UnityEngine.InputSystem;

namespace GameForge
{
    /// <summary>
    /// Playable 3D Roguelike Run controller for GameForge dungeons.
    /// Uses Unity Input System (Keyboard.current) for WASD/Arrow movement and tactical turn-based combat.
    /// </summary>
    public class GameForgeRunController : MonoBehaviour
    {
        [Header("References")]
        public GameForgeDatabaseSO database;
        public GameForgeDungeonBuilder dungeonBuilder;
        public Transform heroVisual;

        [Header("Exploration Settings")]
        public float moveSpeed = 16f;
        public float encounterRadius = 3.2f;
        public int restHealPercent = 20;
        public Vector3 cameraOffset = new Vector3(0f, 26f, -18f);
        public bool followCameraInPlayMode = true;

        public ResolvedHeroBuild HeroBuild { get; private set; }
        public int CurrentHp { get; private set; }
        public int MaxHp => HeroBuild != null ? HeroBuild.stats.hp : 1;
        public int Gold { get; private set; }
        public int Xp { get; private set; }
        public int DefeatedCount { get; private set; }
        public int TotalEncounters { get; private set; }
        public bool DungeonCleared { get; private set; }
        public bool HeroDefeated => CurrentHp <= 0;
        public string BannerMessage { get; private set; } = "";

        public CombatSession ActiveCombat { get; private set; }
        public GameForgeEnemyEncounter ActiveEncounter { get; private set; }
        public List<string> InventoryItemIds { get; } = new List<string>();

        private readonly List<GameForgeEnemyEncounter> _encounters = new List<GameForgeEnemyEncounter>();
        private GUIStyle _boxStyle;
        private GUIStyle _headerStyle;
        private GUIStyle _labelStyle;
        private GUIStyle _buttonStyle;
        private Texture2D _darkTex;
        private Texture2D _cardTex;

        private void Start()
        {
            InitializeRun();
        }

        public void InitializeRun()
        {
            if (dungeonBuilder == null)
            {
                dungeonBuilder = FindFirstObjectByType<GameForgeDungeonBuilder>();
            }
            if (database == null && dungeonBuilder != null)
            {
                database = dungeonBuilder.database;
            }
            if (database == null)
            {
                Debug.LogError("[GameForge] GameForgeRunController is missing a GameForgeDatabaseSO reference.");
                return;
            }

            HeroBuild = GameForgeCombat.ResolveHeroBuild(database.heroPreset, database);
            CurrentHp = HeroBuild.stats.hp;
            Gold = 0;
            Xp = 0;
            DefeatedCount = 0;
            DungeonCleared = false;
            ActiveCombat = null;
            ActiveEncounter = null;
            BannerMessage = "Explore the dungeon (WASD / Arrows). Touch an Enemy Spawn to fight!";

            InventoryItemIds.Clear();
            if (database.heroPreset?.equippedItemIds != null)
            {
                InventoryItemIds.AddRange(database.heroPreset.equippedItemIds);
            }

            if (dungeonBuilder != null)
            {
                transform.position = dungeonBuilder.GetStartRoomWorldCenter();
            }

            RefreshEncounters(resetDefeated: true);
            SnapCameraImmediate();

            Debug.Log($"[GameForge] Run initialized — {database.heroPreset.name} Lv.{database.heroPreset.level} | HP:{HeroBuild.stats.hp} ATK:{HeroBuild.stats.attack} DEF:{HeroBuild.stats.defense} SPD:{HeroBuild.stats.speed} CRIT:{HeroBuild.stats.critChance * 100f:0}% MULT:{HeroBuild.stats.critMultiplier:0.00}x BonusDMG:+{HeroBuild.bonusDamagePercent}%");
        }

        private void RefreshEncounters(bool resetDefeated)
        {
            _encounters.Clear();
            if (dungeonBuilder == null) return;

            var found = dungeonBuilder.GetComponentsInChildren<GameForgeEnemyEncounter>(true);
            foreach (var enc in found)
            {
                if (resetDefeated)
                {
                    enc.defeated = false;
                    enc.gameObject.SetActive(true);
                }
                _encounters.Add(enc);
            }
            TotalEncounters = _encounters.Count;
        }

        private void Update()
        {
            if (database == null || HeroBuild == null) return;

            Keyboard kb = Keyboard.current;
            if (kb != null)
            {
                if ((HeroDefeated || DungeonCleared) && kb.rKey.wasPressedThisFrame)
                {
                    InitializeRun();
                    return;
                }

                if (ActiveCombat != null)
                {
                    HandleCombatHotkeys(kb);
                }
                else if (!DungeonCleared && !HeroDefeated)
                {
                    HandleMovement(kb);
                }
            }

            if (ActiveCombat == null && !DungeonCleared && !HeroDefeated)
            {
                CheckProximityEncounters();
            }
        }

        private void LateUpdate()
        {
            if (!followCameraInPlayMode || Camera.main == null) return;
            Vector3 desired = transform.position + cameraOffset;
            Camera.main.transform.position = Vector3.Lerp(Camera.main.transform.position, desired, Time.deltaTime * 8f);
            Camera.main.transform.LookAt(transform.position + Vector3.up * 0.5f);
        }

        private void SnapCameraImmediate()
        {
            if (!followCameraInPlayMode || Camera.main == null) return;
            Camera.main.transform.position = transform.position + cameraOffset;
            Camera.main.transform.LookAt(transform.position + Vector3.up * 0.5f);
        }

        private void HandleMovement(Keyboard kb)
        {
            float moveX = 0f;
            float moveZ = 0f;

            if (kb.aKey.isPressed || kb.leftArrowKey.isPressed) moveX -= 1f;
            if (kb.dKey.isPressed || kb.rightArrowKey.isPressed) moveX += 1f;
            if (kb.sKey.isPressed || kb.downArrowKey.isPressed) moveZ -= 1f;
            if (kb.wKey.isPressed || kb.upArrowKey.isPressed) moveZ += 1f;

            Vector3 dir = new Vector3(moveX, 0f, moveZ);
            if (dir.sqrMagnitude < 0.001f) return;

            dir.Normalize();
            Vector3 delta = dir * (moveSpeed * Time.deltaTime);

            Vector3 cur = transform.position;
            Vector3 fullStep = cur + delta;
            if (IsWalkable(fullStep))
            {
                transform.position = fullStep;
            }
            else
            {
                Vector3 stepX = cur + new Vector3(delta.x, 0f, 0f);
                Vector3 stepZ = cur + new Vector3(0f, 0f, delta.z);
                if (Mathf.Abs(delta.x) > 0f && IsWalkable(stepX))
                {
                    transform.position = stepX;
                }
                else if (Mathf.Abs(delta.z) > 0f && IsWalkable(stepZ))
                {
                    transform.position = stepZ;
                }
            }
        }

        private bool IsWalkable(Vector3 worldPos)
        {
            Ray ray = new Ray(new Vector3(worldPos.x, 8f, worldPos.z), Vector3.down);
            RaycastHit[] hits = Physics.RaycastAll(ray, 16f);
            for (int i = 0; i < hits.Length; i++)
            {
                Transform hitTransform = hits[i].transform;
                if (hitTransform == transform || hitTransform.IsChildOf(transform)) continue;
                if (dungeonBuilder == null || hitTransform.IsChildOf(dungeonBuilder.transform))
                {
                    return true;
                }
            }
            return false;
        }

        private void CheckProximityEncounters()
        {
            Vector2 heroXZ = new Vector2(transform.position.x, transform.position.z);
            foreach (var enc in _encounters)
            {
                if (enc == null || enc.defeated || !enc.gameObject.activeInHierarchy) continue;
                Vector2 encXZ = new Vector2(enc.transform.position.x, enc.transform.position.z);
                if (Vector2.Distance(heroXZ, encXZ) <= encounterRadius)
                {
                    StartEncounter(enc);
                    break;
                }
            }
        }

        public bool StartEncounter(GameForgeEnemyEncounter encounter)
        {
            if (encounter == null || encounter.defeated || database == null) return false;
            ForgeEnemyData enemy = database.GetEnemy(encounter.enemyId);
            if (enemy == null)
            {
                Debug.LogWarning($"[GameForge] Enemy '{encounter.enemyId}' not found in database.");
                return false;
            }

            ActiveEncounter = encounter;
            ActiveCombat = new CombatSession(
                database.heroPreset.name,
                HeroBuild,
                enemy,
                database,
                CurrentHp
            );
            BannerMessage = $"Engaged {enemy.name} ({enemy.tier})!";
            Debug.Log($"[GameForge] Combat started against '{enemy.name}' ({enemy.tier}).");
            return true;
        }

        public void TeleportToEncounter(GameForgeEnemyEncounter encounter)
        {
            if (encounter == null) return;
            transform.position = new Vector3(
                encounter.transform.position.x,
                transform.position.y,
                encounter.transform.position.z
            );
            SnapCameraImmediate();
            StartEncounter(encounter);
        }

        public void ExecutePlayerSkill(int skillIndex)
        {
            if (ActiveCombat == null || ActiveCombat.IsFinished) return;
            ForgeSkillData skill = (skillIndex >= 0 && skillIndex < ActiveCombat.Hero.skills.Count)
                ? ActiveCombat.Hero.skills[skillIndex]
                : null;

            if (skill != null && !ActiveCombat.Hero.IsSkillReady(skill))
            {
                return;
            }

            ActiveCombat.ExecuteRound(skill, autoPickHeroSkill: false);
            SyncPostRoundState();
        }

        public void ExecuteAutoTurn()
        {
            if (ActiveCombat == null || ActiveCombat.IsFinished) return;
            ActiveCombat.ExecuteRound(null, autoPickHeroSkill: true);
            SyncPostRoundState();
        }

        private void SyncPostRoundState()
        {
            if (ActiveCombat == null) return;
            CurrentHp = ActiveCombat.Hero.hp;

            if (!ActiveCombat.IsFinished) return;

            if (ActiveCombat.HeroWon)
            {
                ForgeEnemyData foe = ActiveCombat.EnemyData;
                Xp += foe.xpReward;
                Gold += foe.goldReward;
                DefeatedCount++;

                string lootNote = "";
                if (foe.lootTable != null)
                {
                    foreach (var drop in foe.lootTable)
                    {
                        if (Random.value < drop.dropChance)
                        {
                            InventoryItemIds.Add(drop.itemId);
                            ForgeItemData item = database.GetItem(drop.itemId);
                            lootNote = $" + Loot: {(item != null ? item.name : drop.itemId)}!";
                        }
                    }
                }

                bool wasBoss = false;
                if (ActiveEncounter != null)
                {
                    wasBoss = ActiveEncounter.roomType == "Boss" || foe.tier == "Boss";
                    ActiveEncounter.defeated = true;
                    ActiveEncounter.gameObject.SetActive(false);
                }

                if (wasBoss || DefeatedCount >= TotalEncounters)
                {
                    DungeonCleared = true;
                    BannerMessage = $"DUNGEON CLEARED! {foe.name} defeated! (+{foe.xpReward} XP, +{foe.goldReward}g{lootNote})";
                }
                else
                {
                    int heal = Mathf.RoundToInt((MaxHp * restHealPercent) / 100f);
                    CurrentHp = Mathf.Min(MaxHp, CurrentHp + heal);
                    BannerMessage = $"Victory vs {foe.name}! +{foe.xpReward} XP, +{foe.goldReward}g, +{heal} Rest HP{lootNote}";
                }
            }
            else
            {
                BannerMessage = $"Defeated by {ActiveCombat.EnemyData.name}! Press [R] or click Restart Run.";
            }
        }

        public void CloseFinishedCombatModal()
        {
            if (ActiveCombat != null && ActiveCombat.IsFinished)
            {
                ActiveCombat = null;
                ActiveEncounter = null;
            }
        }

        private void HandleCombatHotkeys(Keyboard kb)
        {
            if (ActiveCombat.IsFinished)
            {
                if (kb.spaceKey.wasPressedThisFrame || kb.enterKey.wasPressedThisFrame)
                {
                    CloseFinishedCombatModal();
                }
                return;
            }

            if (kb.digit1Key.wasPressedThisFrame) ExecutePlayerSkill(0);
            else if (kb.digit2Key.wasPressedThisFrame) ExecutePlayerSkill(1);
            else if (kb.digit3Key.wasPressedThisFrame) ExecutePlayerSkill(2);
            else if (kb.digit4Key.wasPressedThisFrame || kb.spaceKey.wasPressedThisFrame) ExecutePlayerSkill(-1);
            else if (kb.qKey.wasPressedThisFrame) ExecuteAutoTurn();
        }

        private void EnsureGuiStyles()
        {
            if (_boxStyle != null) return;

            _darkTex = MakeSolidTex(new Color(0.08f, 0.10f, 0.15f, 0.93f));
            _cardTex = MakeSolidTex(new Color(0.13f, 0.17f, 0.25f, 0.95f));

            _boxStyle = new GUIStyle(GUI.skin.box)
            {
                normal = { background = _darkTex, textColor = Color.white },
                padding = new RectOffset(12, 12, 10, 10),
            };
            _headerStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 15,
                fontStyle = FontStyle.Bold,
                normal = { textColor = new Color(0.96f, 0.82f, 0.36f) },
            };
            _labelStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 12,
                wordWrap = true,
                normal = { textColor = new Color(0.90f, 0.93f, 0.98f) },
            };
            _buttonStyle = new GUIStyle(GUI.skin.button)
            {
                fontSize = 12,
                fontStyle = FontStyle.Bold,
            };
        }

        private static Texture2D MakeSolidTex(Color col)
        {
            var tex = new Texture2D(1, 1);
            tex.SetPixel(0, 0, col);
            tex.Apply();
            return tex;
        }

        private void OnGUI()
        {
            if (database == null || HeroBuild == null) return;
            EnsureGuiStyles();

            // Top-left Exploration & Build HUD
            GUILayout.BeginArea(new Rect(14, 14, 390, 145), _boxStyle);
            GUILayout.Label($"{database.heroPreset.name} (Lv.{database.heroPreset.level}) — HP: {CurrentHp}/{MaxHp}", _headerStyle);
            GUILayout.Label(
                $"ATK {HeroBuild.stats.attack}  |  DEF {HeroBuild.stats.defense}  |  SPD {HeroBuild.stats.speed}  |  CRIT {HeroBuild.stats.critChance * 100f:0}% ({HeroBuild.stats.critMultiplier:0.00}x)",
                _labelStyle
            );
            GUILayout.Label(
                $"Encounters: {DefeatedCount}/{TotalEncounters}  |  XP: {Xp}  |  Gold: {Gold}g  |  Bonus DMG: +{HeroBuild.bonusDamagePercent}%",
                _labelStyle
            );
            GUILayout.Label(BannerMessage, _labelStyle);
            GUILayout.EndArea();

            if (ActiveCombat != null)
            {
                DrawCombatModal();
            }
            else if (DungeonCleared || HeroDefeated)
            {
                DrawEndBanner();
            }
        }

        private void DrawCombatModal()
        {
            float w = Mathf.Min(680f, Screen.width - 32f);
            float h = Mathf.Min(430f, Screen.height - 32f);
            Rect modalRect = new Rect((Screen.width - w) * 0.5f, (Screen.height - h) * 0.5f, w, h);

            GUILayout.BeginArea(modalRect, _boxStyle);
            GUILayout.Label(
                $"TACTICAL COMBAT — Turn {ActiveCombat.Turn}  ({ActiveCombat.EnemyData.tier}: {ActiveCombat.Enemy.name})",
                _headerStyle
            );
            GUILayout.Space(4);

            // Fighter status row
            GUILayout.BeginHorizontal();
            DrawCombatantCard(ActiveCombat.Hero, isHero: true, w * 0.47f);
            GUILayout.FlexibleSpace();
            DrawCombatantCard(ActiveCombat.Enemy, isHero: false, w * 0.47f);
            GUILayout.EndHorizontal();

            GUILayout.Space(8);

            // Action buttons
            if (!ActiveCombat.IsFinished)
            {
                GUILayout.BeginHorizontal();
                for (int i = 0; i < ActiveCombat.Hero.skills.Count; i++)
                {
                    ForgeSkillData sk = ActiveCombat.Hero.skills[i];
                    int cd = ActiveCombat.Hero.GetCooldown(sk.id);
                    GUI.enabled = cd <= 0 && sk.type != "Passive";
                    string label = cd > 0
                        ? $"[{i + 1}] {sk.name} (CD:{cd})"
                        : $"[{i + 1}] {sk.name} ({sk.damageMultiplier:0.0#}x)";
                    if (GUILayout.Button(label, _buttonStyle, GUILayout.Height(32)))
                    {
                        ExecutePlayerSkill(i);
                    }
                }
                GUI.enabled = true;
                if (GUILayout.Button("[Space] Basic (1x)", _buttonStyle, GUILayout.Height(32)))
                {
                    ExecutePlayerSkill(-1);
                }
                if (GUILayout.Button("[Q] Auto", _buttonStyle, GUILayout.Height(32)))
                {
                    ExecuteAutoTurn();
                }
                GUILayout.EndHorizontal();
            }
            else
            {
                GUILayout.BeginHorizontal();
                if (ActiveCombat.HeroWon)
                {
                    if (GUILayout.Button("[Space] Continue Exploring", _buttonStyle, GUILayout.Height(34)))
                    {
                        CloseFinishedCombatModal();
                    }
                }
                else
                {
                    if (GUILayout.Button("[R] Restart Run", _buttonStyle, GUILayout.Height(34)))
                    {
                        InitializeRun();
                    }
                }
                GUILayout.EndHorizontal();
            }

            GUILayout.Space(8);
            GUILayout.Label("Combat Log:", _headerStyle);
            int startIdx = Mathf.Max(0, ActiveCombat.Log.Count - 6);
            for (int i = startIdx; i < ActiveCombat.Log.Count; i++)
            {
                GUILayout.Label(ActiveCombat.Log[i], _labelStyle);
            }
            GUILayout.EndArea();
        }

        private void DrawCombatantCard(CombatantRuntime c, bool isHero, float width)
        {
            var cardStyle = new GUIStyle(_boxStyle) { normal = { background = _cardTex } };
            GUILayout.BeginVertical(cardStyle, GUILayout.Width(width));
            GUILayout.Label($"{(isHero ? "HERO" : "ENEMY")}: {c.name}", _headerStyle);
            string shieldTxt = c.shield > 0 ? $"  [+{c.shield} Shield]" : "";
            GUILayout.Label($"HP: {c.hp} / {c.maxHp}{shieldTxt}", _labelStyle);

            var statuses = new List<string>();
            if (c.burnTurns > 0) statuses.Add($"Burn({c.burnTurns}t)");
            if (c.poisonTurns > 0) statuses.Add($"Poison({c.poisonTurns}t)");
            if (c.stunned) statuses.Add("Stunned");
            string statusLine = statuses.Count > 0 ? string.Join(", ", statuses) : "Normal";
            GUILayout.Label($"ATK {c.attack} | DEF {c.defense} | SPD {c.speed} | Status: {statusLine}", _labelStyle);
            GUILayout.EndVertical();
        }

        private void DrawEndBanner()
        {
            Rect r = new Rect((Screen.width - 420f) * 0.5f, Screen.height - 110f, 420f, 85f);
            GUILayout.BeginArea(r, _boxStyle);
            GUILayout.Label(DungeonCleared ? "DUNGEON CLEARED!" : "RUN FAILED", _headerStyle);
            if (GUILayout.Button("Play Again [R]", _buttonStyle, GUILayout.Height(32)))
            {
                InitializeRun();
            }
            GUILayout.EndArea();
        }
    }
}
