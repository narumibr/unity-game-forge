using System;
using System.Collections.Generic;
using UnityEngine;

namespace GameForge
{
    [Serializable]
    public class DungeonRoomData
    {
        public string id;
        public int index;
        public string type; // Start, Combat, Treasure, Boss
        public int x;
        public int z;
        public int width;
        public int depth;
        public List<string> enemyIds = new List<string>();
    }

    [Serializable]
    public class DungeonCorridorData
    {
        public int x;
        public int z;
        public int width;
        public int depth;
    }

    [Serializable]
    public class DungeonLayoutData
    {
        public int seed;
        public int gridSize;
        public float tileSize = 4f;
        public List<DungeonRoomData> rooms = new List<DungeonRoomData>();
        public List<DungeonCorridorData> corridors = new List<DungeonCorridorData>();
    }

    /// <summary>
    /// Instantiates a 3D Dungeon exported from GameForge Dungeon Architect.
    /// Compatible with both Edit Mode (persisted URP/Standard materials) and Play Mode.
    /// </summary>
    public class GameForgeDungeonBuilder : MonoBehaviour
    {
        [Header("Data from GameForge Studio")]
        public TextAsset dungeonJson;
        public GameForgeDatabaseSO database;

        [Header("Optional Prefabs (uses Primitives if empty)")]
        public GameObject floorTilePrefab;
        public GameObject enemySpawnMarkerPrefab;

        [Header("Build Options")]
        public bool buildOnStart = true;

        private readonly Dictionary<string, Material> _runtimeMaterials = new Dictionary<string, Material>();

        private void Start()
        {
            if (buildOnStart && dungeonJson != null && transform.childCount == 0)
            {
                BuildDungeon(dungeonJson.text);
            }
        }

        [ContextMenu("Build Dungeon")]
        public void BuildFromAssignedAsset()
        {
            if (dungeonJson == null)
            {
                Debug.LogWarning("[GameForge] Assign a dungeonJson TextAsset before building.");
                return;
            }
            BuildDungeon(dungeonJson.text);
        }

        public void BuildDungeon(string json)
        {
            if (string.IsNullOrEmpty(json))
            {
                Debug.LogError("[GameForge] Empty Dungeon JSON.");
                return;
            }

            DungeonLayoutData layout = JsonUtility.FromJson<DungeonLayoutData>(json);
            if (layout == null)
            {
                Debug.LogError("[GameForge] Invalid Dungeon JSON.");
                return;
            }

            ClearChildren();

            float tile = layout.tileSize > 0f ? layout.tileSize : 4f;
            int markerCount = 0;

            foreach (var room in layout.rooms)
            {
                Vector3 center = new Vector3(
                    (room.x + room.width * 0.5f) * tile,
                    0f,
                    (room.z + room.depth * 0.5f) * tile
                );
                float floorThickness = room.type == "Boss" ? 0.6f : 0.4f;
                Vector3 scale = new Vector3(room.width * tile, floorThickness, room.depth * tile);
                string matKey = $"Room_{room.type}";
                GameObject floor = CreateBlock(
                    $"Room_{room.index}_{room.type}",
                    center,
                    scale,
                    matKey,
                    GetRoomColor(room.type)
                );
                floor.transform.SetParent(transform, true);

                for (int i = 0; i < room.enemyIds.Count; i++)
                {
                    string enemyId = room.enemyIds[i];
                    ForgeEnemyData enemyData = database != null ? database.GetEnemy(enemyId) : null;
                    string tier = enemyData != null && !string.IsNullOrEmpty(enemyData.tier) ? enemyData.tier : "Minion";
                    bool isBoss = tier == "Boss" || room.type == "Boss";

                    float yHeight = isBoss ? 2.0f : 1.2f;
                    Vector3 spawnPos = center + new Vector3((i - (room.enemyIds.Count - 1) * 0.5f) * 3.0f, yHeight, 0f);

                    GameObject marker;
                    if (enemySpawnMarkerPrefab != null)
                    {
                        marker = Instantiate(enemySpawnMarkerPrefab, spawnPos, Quaternion.identity);
                    }
                    else
                    {
                        marker = GameObject.CreatePrimitive(PrimitiveType.Capsule);
                        marker.transform.position = spawnPos;
                        marker.transform.localScale = isBoss
                            ? new Vector3(2.2f, 2.0f, 2.2f)
                            : new Vector3(1.2f, 1.1f, 1.2f);
                        ApplyMaterial(marker, $"Enemy_{tier}", GetEnemyTierColor(tier));
                    }

                    marker.name = $"EnemySpawn_{enemyId}";
                    var encounter = marker.GetComponent<GameForgeEnemyEncounter>();
                    if (encounter == null)
                    {
                        encounter = marker.AddComponent<GameForgeEnemyEncounter>();
                    }
                    encounter.enemyId = enemyId;
                    encounter.roomId = room.id;
                    encounter.roomType = room.type;
                    encounter.defeated = false;

                    marker.transform.SetParent(floor.transform, true);
                    markerCount++;
                }
            }

            foreach (var c in layout.corridors)
            {
                Vector3 center = new Vector3(
                    (c.x + c.width * 0.5f) * tile,
                    -0.08f,
                    (c.z + c.depth * 0.5f) * tile
                );
                Vector3 scale = new Vector3(c.width * tile, 0.28f, c.depth * tile);
                GameObject corridor = CreateBlock(
                    "Corridor",
                    center,
                    scale,
                    "Corridor",
                    new Color(0.28f, 0.32f, 0.38f)
                );
                corridor.transform.SetParent(transform, true);
            }

#if UNITY_EDITOR
            if (!Application.isPlaying)
            {
                UnityEditor.AssetDatabase.SaveAssets();
            }
#endif

            Debug.Log($"[GameForge] Built 3D Dungeon (seed {layout.seed}): {layout.rooms.Count} rooms, {layout.corridors.Count} corridors, {markerCount} enemy spawns.");
        }

        public Vector3 GetStartRoomWorldCenter()
        {
            for (int i = 0; i < transform.childCount; i++)
            {
                Transform child = transform.GetChild(i);
                if (child.name.EndsWith("_Start"))
                {
                    return child.position + Vector3.up * 1.25f;
                }
            }
            if (transform.childCount > 0)
            {
                return transform.GetChild(0).position + Vector3.up * 1.25f;
            }
            return transform.position + Vector3.up * 1.25f;
        }

        public Bounds CalculateWorldBounds()
        {
            Renderer[] renderers = GetComponentsInChildren<Renderer>();
            if (renderers.Length == 0)
            {
                return new Bounds(transform.position, Vector3.one * 20f);
            }

            Bounds bounds = renderers[0].bounds;
            for (int i = 1; i < renderers.Length; i++)
            {
                bounds.Encapsulate(renderers[i].bounds);
            }
            return bounds;
        }

        private void ClearChildren()
        {
            for (int i = transform.childCount - 1; i >= 0; i--)
            {
                GameObject child = transform.GetChild(i).gameObject;
                if (Application.isPlaying)
                {
                    Destroy(child);
                }
                else
                {
                    DestroyImmediate(child);
                }
            }
        }

        private GameObject CreateBlock(string blockName, Vector3 pos, Vector3 scale, string materialKey, Color color)
        {
            GameObject obj = floorTilePrefab != null
                ? Instantiate(floorTilePrefab, pos, Quaternion.identity)
                : GameObject.CreatePrimitive(PrimitiveType.Cube);
            obj.name = blockName;
            obj.transform.position = pos;
            obj.transform.localScale = scale;

            if (floorTilePrefab == null)
            {
                ApplyMaterial(obj, materialKey, color);
            }
            return obj;
        }

        private void ApplyMaterial(GameObject obj, string materialKey, Color color)
        {
            Renderer rend = obj.GetComponent<Renderer>();
            if (rend == null) return;
            rend.sharedMaterial = GetOrCreateMaterial(materialKey, color);
        }

        private Material GetOrCreateMaterial(string key, Color color)
        {
#if UNITY_EDITOR
            if (!Application.isPlaying)
            {
                const string matFolder = "Assets/GameForge/Materials";
                if (!UnityEditor.AssetDatabase.IsValidFolder("Assets/GameForge"))
                {
                    UnityEditor.AssetDatabase.CreateFolder("Assets", "GameForge");
                }
                if (!UnityEditor.AssetDatabase.IsValidFolder(matFolder))
                {
                    UnityEditor.AssetDatabase.CreateFolder("Assets/GameForge", "Materials");
                }

                string assetPath = $"{matFolder}/GF_{key}.mat";
                Material existing = UnityEditor.AssetDatabase.LoadAssetAtPath<Material>(assetPath);
                if (existing == null)
                {
                    existing = new Material(ResolveLitShader()) { name = $"GF_{key}" };
                    SetMaterialColor(existing, color);
                    UnityEditor.AssetDatabase.CreateAsset(existing, assetPath);
                }
                else
                {
                    SetMaterialColor(existing, color);
                    UnityEditor.EditorUtility.SetDirty(existing);
                }
                return existing;
            }
#endif
            if (_runtimeMaterials.TryGetValue(key, out Material runtimeMat) && runtimeMat != null)
            {
                return runtimeMat;
            }

            runtimeMat = new Material(ResolveLitShader()) { name = $"GF_Runtime_{key}" };
            SetMaterialColor(runtimeMat, color);
            _runtimeMaterials[key] = runtimeMat;
            return runtimeMat;
        }

        private static Shader ResolveLitShader()
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            if (shader == null) shader = Shader.Find("Sprites/Default");
            return shader;
        }

        private static void SetMaterialColor(Material mat, Color color)
        {
            if (mat.HasProperty("_BaseColor"))
            {
                mat.SetColor("_BaseColor", color);
            }
            if (mat.HasProperty("_Color"))
            {
                mat.SetColor("_Color", color);
            }
        }

        private static Color GetRoomColor(string type)
        {
            switch (type)
            {
                case "Start": return new Color(0.18f, 0.68f, 0.44f);
                case "Treasure": return new Color(0.88f, 0.70f, 0.18f);
                case "Boss": return new Color(0.80f, 0.20f, 0.24f);
                default: return new Color(0.24f, 0.34f, 0.52f);
            }
        }

        private static Color GetEnemyTierColor(string tier)
        {
            switch (tier)
            {
                case "Boss": return new Color(0.95f, 0.15f, 0.45f);
                case "Elite": return new Color(0.95f, 0.50f, 0.12f);
                default: return new Color(0.92f, 0.82f, 0.30f);
            }
        }
    }
}
