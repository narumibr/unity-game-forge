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
    /// Attach to an empty GameObject in Unity, assign your JSON TextAsset and optional prefabs.
    /// </summary>
    public class GameForgeDungeonBuilder : MonoBehaviour
    {
        [Header("Dungeon JSON from GameForge Studio")]
        public TextAsset dungeonJson;

        [Header("Optional Prefabs (uses Cubes if empty)")]
        public GameObject floorTilePrefab;
        public GameObject enemySpawnMarkerPrefab;

        [Header("Build Options")]
        public bool buildOnStart = true;

        private void Start()
        {
            if (buildOnStart && dungeonJson != null)
            {
                BuildDungeon(dungeonJson.text);
            }
        }

        public void BuildDungeon(string json)
        {
            DungeonLayoutData layout = JsonUtility.FromJson<DungeonLayoutData>(json);
            if (layout == null)
            {
                Debug.LogError("[GameForge] Invalid Dungeon JSON.");
                return;
            }

            // Clear previous children
            for (int i = transform.childCount - 1; i >= 0; i--)
            {
                DestroyImmediate(transform.GetChild(i).gameObject);
            }

            float tile = layout.tileSize > 0 ? layout.tileSize : 4f;

            foreach (var room in layout.rooms)
            {
                Vector3 center = new Vector3(
                    (room.x + room.width * 0.5f) * tile,
                    0f,
                    (room.z + room.depth * 0.5f) * tile
                );
                Vector3 scale = new Vector3(room.width * tile, 0.4f, room.depth * tile);
                GameObject floor = CreateBlock($"Room_{room.index}_{room.type}", center, scale, GetRoomColor(room.type));
                floor.transform.SetParent(transform);

                // Spawn enemy markers
                for (int i = 0; i < room.enemyIds.Count; i++)
                {
                    Vector3 spawnPos = center + new Vector3((i - (room.enemyIds.Count - 1) * 0.5f) * 2f, 1.0f, 0f);
                    GameObject marker = enemySpawnMarkerPrefab != null
                        ? Instantiate(enemySpawnMarkerPrefab, spawnPos, Quaternion.identity, floor.transform)
                        : GameObject.CreatePrimitive(PrimitiveType.Capsule);
                    marker.name = $"EnemySpawn_{room.enemyIds[i]}";
                    marker.transform.position = spawnPos;
                    marker.transform.SetParent(floor.transform);
                }
            }

            foreach (var c in layout.corridors)
            {
                Vector3 center = new Vector3(
                    (c.x + c.width * 0.5f) * tile,
                    -0.05f,
                    (c.z + c.depth * 0.5f) * tile
                );
                Vector3 scale = new Vector3(c.width * tile, 0.3f, c.depth * tile);
                GameObject corridor = CreateBlock("Corridor", center, scale, new Color(0.28f, 0.32f, 0.38f));
                corridor.transform.SetParent(transform);
            }

            Debug.Log($"[GameForge] Built 3D Dungeon (seed {layout.seed}): {layout.rooms.Count} rooms, {layout.corridors.Count} corridors.");
        }

        private GameObject CreateBlock(string name, Vector3 pos, Vector3 scale, Color color)
        {
            GameObject obj = floorTilePrefab != null
                ? Instantiate(floorTilePrefab, pos, Quaternion.identity)
                : GameObject.CreatePrimitive(PrimitiveType.Cube);
            obj.name = name;
            obj.transform.position = pos;
            obj.transform.localScale = scale;

            var rend = obj.GetComponent<Renderer>();
            if (rend != null)
            {
                rend.material.color = color;
            }
            return obj;
        }

        private Color GetRoomColor(string type)
        {
            switch (type)
            {
                case "Start": return new Color(0.18f, 0.65f, 0.42f);
                case "Treasure": return new Color(0.85f, 0.68f, 0.18f);
                case "Boss": return new Color(0.78f, 0.22f, 0.25f);
                default: return new Color(0.24f, 0.30f, 0.44f);
            }
        }
    }
}
