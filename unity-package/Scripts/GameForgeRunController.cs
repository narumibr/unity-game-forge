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
        public GameForgeDialogueRunner dialogueRunner;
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
        public DialogueNodeData ActiveDialogueNode { get; private set; }
        public GameForgeNpcInteractable ActiveNpc { get; private set; }
        public List<string> InventoryItemIds { get; } = new List<string>();
        public List<string> ActiveQuestIds { get; } = new List<string>();

        private readonly List<GameForgeEnemyEncounter> _encounters = new List<GameForgeEnemyEncounter>();
        private readonly List<GameForgeNpcInteractable> _npcs = new List<GameForgeNpcInteractable>();
        private bool _dialogueWired;
        private float _heroPulseTimer;
        private float _enemyPulseTimer;
        private Vector3 _heroBaseScale = Vector3.one;
        private Vector3 _enemyBaseScale = Vector3.one;
        private Transform _pulsedEnemyTransform;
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
            ActiveDialogueNode = null;
            ActiveNpc = null;
            ActiveQuestIds.Clear();
            BannerMessage = "Explore the dungeon (WASD / Arrows). Touch an Enemy Spawn to fight!";

            SetupDialogueRunner();
            RefreshNpcs();
            if (heroVisual == null) heroVisual = transform;
            _heroBaseScale = heroVisual.localScale;
            _heroPulseTimer = 0f;
            _enemyPulseTimer = 0f;
            _pulsedEnemyTransform = null;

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

        private void SetupDialogueRunner()
        {
            if (dialogueRunner == null)
            {
                dialogueRunner = GetComponent<GameForgeDialogueRunner>();
                if (dialogueRunner == null)
                {
                    dialogueRunner = FindFirstObjectByType<GameForgeDialogueRunner>();
                }
            }
            if (dialogueRunner == null) return;

            dialogueRunner.database = database;
            if (_dialogueWired) return;

            dialogueRunner.OnQuestStarted += HandleQuestStarted;
            dialogueRunner.OnItemGranted += HandleItemGranted;
            dialogueRunner.OnXpGranted += HandleXpGranted;
            _dialogueWired = true;
        }

        private void RefreshNpcs()
        {
            _npcs.Clear();
            var found = FindObjectsByType<GameForgeNpcInteractable>(FindObjectsSortMode.None);
            foreach (var npc in found)
            {
                npc.completed = false;
                _npcs.Add(npc);
            }
        }

        private void HandleQuestStarted(string questId)
        {
            if (!string.IsNullOrEmpty(questId) && !ActiveQuestIds.Contains(questId))
            {
                ActiveQuestIds.Add(questId);
                BannerMessage = $"Quest Started: {questId}";
                GameForgeFloatingText.Spawn(transform.position + Vector3.up * 2.4f, "Quest Accepted!", new Color(0.35f, 0.85f, 1f));
            }
        }

        private void HandleItemGranted(string itemId)
        {
            if (string.IsNullOrEmpty(itemId)) return;
            InventoryItemIds.Add(itemId);
            ForgeItemData item = database != null ? database.GetItem(itemId) : null;
            string itemName = item != null ? item.name : itemId;
            BannerMessage = $"Received Item: {itemName}";
            GameForgeFloatingText.Spawn(transform.position + Vector3.up * 2.8f, $"+ {itemName}", new Color(1f, 0.85f, 0.3f));
        }

        private void HandleXpGranted(int xpAmount)
        {
            if (xpAmount <= 0) return;
            Xp += xpAmount;
            GameForgeFloatingText.Spawn(transform.position + Vector3.up * 2.0f, $"+{xpAmount} XP", new Color(0.55f, 1f, 0.65f));
        }

        private GameForgeNpcInteractable GetNearbyNpc()
        {
            foreach (var npc in _npcs)
            {
                if (npc != null && npc.gameObject.activeInHierarchy && npc.IsPlayerInRange(transform.position))
                {
                    return npc;
                }
            }
            return null;
        }

        public bool StartNpcDialogue(GameForgeNpcInteractable npc)
        {
            if (npc == null || dialogueRunner == null) return false;
            dialogueRunner.database = database;
            DialogueNodeData node = dialogueRunner.StartDialogue(npc.dialogueId);
            if (node == null)
            {
                Debug.LogWarning($"[GameForge] Dialogue '{npc.dialogueId}' not found in database.");
                return false;
            }
            ActiveNpc = npc;
            ActiveDialogueNode = node;
            return true;
        }

        public void SelectDialogueChoice(int choiceIndex)
        {
            if (dialogueRunner == null || ActiveDialogueNode == null) return;
            DialogueNodeData next = dialogueRunner.SelectChoice(choiceIndex, id => InventoryItemIds.Contains(id));
            ActiveDialogueNode = next;
            if (ActiveDialogueNode == null)
            {
                if (ActiveNpc != null) ActiveNpc.completed = true;
                ActiveNpc = null;
            }
        }

        public void CloseDialogue()
        {
            ActiveDialogueNode = null;
            ActiveNpc = null;
        }

        private void Update()
        {
            if (database == null || HeroBuild == null) return;
            UpdateHitPulses();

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
                else if (ActiveDialogueNode != null)
                {
                    HandleDialogueHotkeys(kb);
                }
                else if (!DungeonCleared && !HeroDefeated)
                {
                    GameForgeNpcInteractable nearbyNpc = GetNearbyNpc();
                    if (nearbyNpc != null && kb.eKey.wasPressedThisFrame && StartNpcDialogue(nearbyNpc))
                    {
                        return;
                    }
                    HandleMovement(kb);
                }
            }

            if (ActiveCombat == null && ActiveDialogueNode == null && !DungeonCleared && !HeroDefeated)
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

            int prevHeroHp = ActiveCombat.Hero.hp;
            int prevEnemyHp = ActiveCombat.Enemy.hp;
            int prevLogCount = ActiveCombat.Log.Count;

            ActiveCombat.ExecuteRound(skill, autoPickHeroSkill: false);
            SpawnRoundFloatingText(prevHeroHp, prevEnemyHp, prevLogCount);
            SyncPostRoundState();
        }

        public void ExecuteAutoTurn()
        {
            if (ActiveCombat == null || ActiveCombat.IsFinished) return;
            int prevHeroHp = ActiveCombat.Hero.hp;
            int prevEnemyHp = ActiveCombat.Enemy.hp;
            int prevLogCount = ActiveCombat.Log.Count;

            ActiveCombat.ExecuteRound(null, autoPickHeroSkill: true);
            SpawnRoundFloatingText(prevHeroHp, prevEnemyHp, prevLogCount);
            SyncPostRoundState();
        }

        private void SpawnRoundFloatingText(int prevHeroHp, int prevEnemyHp, int prevLogCount)
        {
            if (ActiveCombat == null) return;

            int enemyDmg = Mathf.Max(0, prevEnemyHp - ActiveCombat.Enemy.hp);
            int heroDmg = Mathf.Max(0, prevHeroHp - ActiveCombat.Hero.hp);

            bool hasCrit = false;
            for (int i = prevLogCount; i < ActiveCombat.Log.Count; i++)
            {
                if (ActiveCombat.Log[i].Contains("[CRIT]"))
                {
                    hasCrit = true;
                    break;
                }
            }

            if (enemyDmg > 0)
            {
                Vector3 enemyPos = ActiveEncounter != null
                    ? ActiveEncounter.transform.position + Vector3.up * 2.2f
                    : transform.position + Vector3.forward * 2f + Vector3.up * 2.2f;
                string txt = hasCrit ? $"-{enemyDmg} CRIT!" : $"-{enemyDmg}";
                Color col = hasCrit ? new Color(1f, 0.72f, 0.18f) : new Color(1f, 0.95f, 0.45f);
                GameForgeFloatingText.Spawn(enemyPos, txt, col, scale: hasCrit ? 0.15f : 0.12f);

                if (ActiveEncounter != null)
                {
                    if (_pulsedEnemyTransform != ActiveEncounter.transform)
                    {
                        _pulsedEnemyTransform = ActiveEncounter.transform;
                        _enemyBaseScale = _pulsedEnemyTransform.localScale;
                    }
                    _enemyPulseTimer = 0.22f;
                }
            }

            if (heroDmg > 0)
            {
                GameForgeFloatingText.Spawn(
                    transform.position + Vector3.up * 2.2f,
                    $"-{heroDmg}",
                    new Color(1f, 0.32f, 0.32f)
                );
                _heroPulseTimer = 0.22f;
            }
        }

        private void UpdateHitPulses()
        {
            if (_heroPulseTimer > 0f && heroVisual != null)
            {
                _heroPulseTimer = Mathf.Max(0f, _heroPulseTimer - Time.deltaTime);
                float t = _heroPulseTimer / 0.22f;
                heroVisual.localScale = _heroBaseScale * (1f + Mathf.Sin(t * Mathf.PI) * 0.25f);
                if (_heroPulseTimer <= 0f) heroVisual.localScale = _heroBaseScale;
            }

            if (_enemyPulseTimer > 0f && _pulsedEnemyTransform != null)
            {
                _enemyPulseTimer = Mathf.Max(0f, _enemyPulseTimer - Time.deltaTime);
                float t = _enemyPulseTimer / 0.22f;
                _pulsedEnemyTransform.localScale = _enemyBaseScale * (1f + Mathf.Sin(t * Mathf.PI) * 0.28f);
                if (_enemyPulseTimer <= 0f) _pulsedEnemyTransform.localScale = _enemyBaseScale;
            }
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
                    if (heal > 0)
                    {
                        GameForgeFloatingText.Spawn(
                            transform.position + Vector3.up * 2.5f,
                            $"+{heal} HP",
                            new Color(0.35f, 0.95f, 0.45f)
                        );
                    }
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

        private void HandleDialogueHotkeys(Keyboard kb)
        {
            if (kb.escapeKey.wasPressedThisFrame)
            {
                CloseDialogue();
                return;
            }
            if (ActiveDialogueNode == null || ActiveDialogueNode.choices == null) return;

            for (int i = 0; i < ActiveDialogueNode.choices.Count && i < 9; i++)
            {
                Key key = Key.Digit1 + i;
                if (kb[key].wasPressedThisFrame)
                {
                    SelectDialogueChoice(i);
                    return;
                }
            }
        }

        private float _appliedOpacity = -1f;
        private string _appliedAccent = "";

        private void EnsureGuiStyles()
        {
            ForgeUiLayoutData layout = database != null ? database.uiLayout : null;
            float targetOpacity = layout != null && layout.panelOpacity > 0.1f ? Mathf.Clamp(layout.panelOpacity, 0.5f, 0.98f) : 0.92f;
            string targetAccent = layout != null && !string.IsNullOrEmpty(layout.accentColor) ? layout.accentColor : "#f5d15c";

            if (_boxStyle != null && Mathf.Approximately(_appliedOpacity, targetOpacity) && _appliedAccent == targetAccent)
            {
                return;
            }

            _appliedOpacity = targetOpacity;
            _appliedAccent = targetAccent;

            Color accentColor = new Color(0.96f, 0.82f, 0.36f);
            if (ColorUtility.TryParseHtmlString(targetAccent, out Color parsed))
            {
                accentColor = parsed;
            }

            _darkTex = MakeSolidTex(new Color(0.08f, 0.10f, 0.15f, targetOpacity));
            _cardTex = MakeSolidTex(new Color(0.13f, 0.17f, 0.25f, Mathf.Min(0.98f, targetOpacity + 0.03f)));

            _boxStyle = new GUIStyle(GUI.skin.box)
            {
                normal = { background = _darkTex, textColor = Color.white },
                padding = new RectOffset(12, 12, 8, 8),
            };
            _headerStyle = new GUIStyle(GUI.skin.label)
            {
                fontSize = 14,
                fontStyle = FontStyle.Bold,
                normal = { textColor = accentColor },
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

        private static Rect ResolvePanelRect(UiPanelLayoutData panel, float fallbackW, float fallbackH, string fallbackAnchor, float fallbackOffX, float fallbackOffY)
        {
            string anchor = panel != null && !string.IsNullOrEmpty(panel.anchor) ? panel.anchor : fallbackAnchor;
            float w = panel != null && panel.width > 50f ? panel.width : fallbackW;
            float h = panel != null && panel.height > 50f ? panel.height : fallbackH;
            float ox = panel != null ? panel.offsetX : fallbackOffX;
            float oy = panel != null ? panel.offsetY : fallbackOffY;

            w = Mathf.Min(w, Screen.width - 24f);
            h = Mathf.Min(h, Screen.height - 24f);

            float x = 0f;
            float y = 0f;
            switch (anchor)
            {
                case "top-left":
                    x = ox;
                    y = oy;
                    break;
                case "top-right":
                    x = Screen.width - w - ox;
                    y = oy;
                    break;
                case "bottom-left":
                    x = ox;
                    y = Screen.height - h - oy;
                    break;
                case "bottom-right":
                    x = Screen.width - w - ox;
                    y = Screen.height - h - oy;
                    break;
                case "bottom-center":
                    x = (Screen.width - w) * 0.5f + ox;
                    y = Screen.height - h - oy;
                    break;
                default: // "center"
                    x = (Screen.width - w) * 0.5f + ox;
                    y = (Screen.height - h) * 0.5f + oy;
                    break;
            }
            return new Rect(x, y, w, h);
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

            ForgeUiLayoutData uiLayout = database.uiLayout;
            Rect hudRect = ResolvePanelRect(uiLayout?.hudPanel, 410f, 158f, "top-left", 14f, 14f);

            // Exploration & Build HUD
            GUILayout.BeginArea(hudRect, _boxStyle);
            GUILayout.Label($"{database.heroPreset.name} (Lv.{database.heroPreset.level}) — HP: {CurrentHp}/{MaxHp}", _headerStyle);
            GUILayout.Label(
                $"ATK {HeroBuild.stats.attack}  |  DEF {HeroBuild.stats.defense}  |  SPD {HeroBuild.stats.speed}  |  CRIT {HeroBuild.stats.critChance * 100f:0}% ({HeroBuild.stats.critMultiplier:0.00}x)",
                _labelStyle
            );
            GUILayout.Label(
                $"Encounters: {DefeatedCount}/{TotalEncounters}  |  XP: {Xp}  |  Gold: {Gold}g  |  Quests: {ActiveQuestIds.Count}",
                _labelStyle
            );
            GUILayout.Label(BannerMessage, _labelStyle);
            GUILayout.Label("Controls: WASD Move | E Talk | 1-3/Space Fight | R Restart", _labelStyle);
            GUILayout.EndArea();

            if (ActiveCombat != null)
            {
                DrawCombatModal();
            }
            else if (ActiveDialogueNode != null)
            {
                DrawDialogueModal();
            }
            else if (DungeonCleared || HeroDefeated)
            {
                DrawEndBanner();
            }
            else
            {
                GameForgeNpcInteractable nearbyNpc = GetNearbyNpc();
                if (nearbyNpc != null)
                {
                    Rect promptRect = new Rect((Screen.width - 300f) * 0.5f, Screen.height - 76f, 300f, 44f);
                    GUILayout.BeginArea(promptRect, _boxStyle);
                    GUILayout.Label($"[E] Talk to {nearbyNpc.npcName}", _headerStyle);
                    GUILayout.EndArea();
                }
            }
        }

        private void DrawCombatModal()
        {
            ForgeUiLayoutData uiLayout = database != null ? database.uiLayout : null;
            Rect dockRect = ResolvePanelRect(uiLayout?.combatBar, 760f, 195f, "bottom-center", 0f, 14f);

            GUILayout.BeginArea(dockRect, _boxStyle);
            GUILayout.BeginHorizontal();
            GUILayout.Label(
                $"TACTICAL COMBAT — Turn {ActiveCombat.Turn} ({ActiveCombat.EnemyData.tier}: {ActiveCombat.Enemy.name})",
                _headerStyle
            );
            GUILayout.FlexibleSpace();
            string heroShield = ActiveCombat.Hero.shield > 0 ? $" [+{ActiveCombat.Hero.shield}]" : "";
            string enemyShield = ActiveCombat.Enemy.shield > 0 ? $" [+{ActiveCombat.Enemy.shield}]" : "";
            GUILayout.Label(
                $"Hero {ActiveCombat.Hero.hp}/{ActiveCombat.Hero.maxHp}{heroShield}  vs  {ActiveCombat.Enemy.name} {ActiveCombat.Enemy.hp}/{ActiveCombat.Enemy.maxHp}{enemyShield}",
                _labelStyle
            );
            GUILayout.EndHorizontal();
            GUILayout.Space(4);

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
                    if (GUILayout.Button(label, _buttonStyle, GUILayout.Height(30)))
                    {
                        ExecutePlayerSkill(i);
                    }
                }
                GUI.enabled = true;
                if (GUILayout.Button("[Space] Basic (1x)", _buttonStyle, GUILayout.Height(30)))
                {
                    ExecutePlayerSkill(-1);
                }
                if (GUILayout.Button("[Q] Auto", _buttonStyle, GUILayout.Height(30)))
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
                    if (GUILayout.Button("[Space] Continue Exploring", _buttonStyle, GUILayout.Height(32)))
                    {
                        CloseFinishedCombatModal();
                        GUILayout.EndArea();
                        return;
                    }
                }
                else
                {
                    if (GUILayout.Button("[R] Restart Run", _buttonStyle, GUILayout.Height(32)))
                    {
                        InitializeRun();
                        GUILayout.EndArea();
                        return;
                    }
                }
                GUILayout.EndHorizontal();
            }

            if (ActiveCombat == null)
            {
                GUILayout.EndArea();
                return;
            }

            GUILayout.Space(4);
            int startIdx = Mathf.Max(0, ActiveCombat.Log.Count - 3);
            for (int i = startIdx; i < ActiveCombat.Log.Count; i++)
            {
                GUILayout.Label(ActiveCombat.Log[i], _labelStyle);
            }
            GUILayout.EndArea();
        }

        private void DrawDialogueModal()
        {
            if (ActiveDialogueNode == null) return;
            ForgeUiLayoutData uiLayout = database != null ? database.uiLayout : null;
            Rect modalRect = ResolvePanelRect(uiLayout?.dialogueBox, 600f, 240f, "bottom-center", 0f, 18f);

            GUILayout.BeginArea(modalRect, _boxStyle);
            string speaker = !string.IsNullOrEmpty(ActiveDialogueNode.speaker)
                ? ActiveDialogueNode.speaker
                : (ActiveNpc != null ? ActiveNpc.npcName : "NPC");
            GUILayout.Label(speaker, _headerStyle);
            GUILayout.Space(6);
            GUILayout.Label(ActiveDialogueNode.text, _labelStyle);
            GUILayout.FlexibleSpace();

            if (ActiveDialogueNode.choices != null)
            {
                for (int i = 0; i < ActiveDialogueNode.choices.Count; i++)
                {
                    DialogueChoiceData ch = ActiveDialogueNode.choices[i];
                    bool hasReq = string.IsNullOrEmpty(ch.requiredItemId) || InventoryItemIds.Contains(ch.requiredItemId);
                    GUI.enabled = hasReq;
                    string label = hasReq
                        ? $"[{i + 1}] {ch.text}"
                        : $"[{i + 1}] {ch.text} (Requires {ch.requiredItemId})";
                    if (GUILayout.Button(label, _buttonStyle, GUILayout.Height(30)))
                    {
                        SelectDialogueChoice(i);
                        GUI.enabled = true;
                        GUILayout.EndArea();
                        return;
                    }
                }
            }
            GUI.enabled = true;
            if (GUILayout.Button("[Esc] Close", _buttonStyle, GUILayout.Height(26)))
            {
                CloseDialogue();
            }
            GUILayout.EndArea();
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
