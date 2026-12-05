#if UNITY_EDITOR
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

namespace GameForge.Editor
{
    public static class GameForgeImporter
    {
        public const string BundledDataJsonPath = "Assets/GameForge/Data/gameforge-data.json";
        public const string BundledDungeonJsonPath = "Assets/GameForge/Data/dungeon-seed.json";
        public const string OutputAssetPath = "Assets/GameForge/Data/GameForgeDatabase.asset";

        [MenuItem("Tools/GameForge/Import Bundled Data")]
        public static void ImportBundledJson()
        {
            ImportFromPath(BundledDataJsonPath);
        }

        [MenuItem("Tools/GameForge/Import JSON Database...")]
        public static void ImportJson()
        {
            string path = EditorUtility.OpenFilePanel("Select gameforge-data.json", Application.dataPath, "json");
            if (string.IsNullOrEmpty(path)) return;
            ImportFromPath(path);
        }

        public static GameForgeDatabaseSO ImportFromPath(string jsonPath, bool refreshAssets = true)
        {
            string fullPath = Path.IsPathRooted(jsonPath)
                ? jsonPath
                : Path.GetFullPath(Path.Combine(Directory.GetParent(Application.dataPath).FullName, jsonPath));

            if (!File.Exists(fullPath))
            {
                Debug.LogError($"[GameForge] JSON file not found at: {fullPath}");
                return null;
            }

            string json = File.ReadAllText(fullPath);
            ForgeProjectData data = JsonUtility.FromJson<ForgeProjectData>(json);
            if (data == null)
            {
                Debug.LogError("[GameForge] Failed to parse JSON.");
                return null;
            }

            EnsureFolder("Assets", "GameForge");
            EnsureFolder("Assets/GameForge", "Data");

            GameForgeDatabaseSO db = AssetDatabase.LoadAssetAtPath<GameForgeDatabaseSO>(OutputAssetPath);
            if (db == null)
            {
                db = ScriptableObject.CreateInstance<GameForgeDatabaseSO>();
                AssetDatabase.CreateAsset(db, OutputAssetPath);
            }

            db.projectName = data.projectName;
            db.updatedAt = data.updatedAt;
            db.items = data.items;
            db.skills = data.skills;
            db.enemies = data.enemies;
            db.synergies = data.synergies;
            db.heroPreset = data.heroPreset;
            db.dialogues = data.dialogues;
            db.quests = data.quests;
            db.uiLayout = data.uiLayout ?? new ForgeUiLayoutData();

            EditorUtility.SetDirty(db);
            AssetDatabase.SaveAssets();
            if (refreshAssets)
            {
                AssetDatabase.Refresh();
            }

            Debug.Log($"[GameForge] Imported '{db.projectName}' -> {OutputAssetPath} (hero: {db.heroPreset?.name}, {db.items.Count} items, {db.skills.Count} skills, {db.enemies.Count} enemies, {db.synergies.Count} synergies, {db.dialogues.Count} dialogues, {db.quests.Count} quests).");
            return db;
        }

        [MenuItem("Tools/GameForge/Build Dungeon In Scene")]
        public static void BuildDungeonInScene()
        {
            GameForgeDatabaseSO db = AssetDatabase.LoadAssetAtPath<GameForgeDatabaseSO>(OutputAssetPath);
            if (db == null && File.Exists(Path.Combine(Directory.GetParent(Application.dataPath).FullName, BundledDataJsonPath)))
            {
                db = ImportFromPath(BundledDataJsonPath);
            }

            TextAsset dungeonAsset = AssetDatabase.LoadAssetAtPath<TextAsset>(BundledDungeonJsonPath);
            if (dungeonAsset == null)
            {
                Debug.LogError($"[GameForge] Bundled dungeon JSON not found at '{BundledDungeonJsonPath}'.");
                return;
            }

            GameObject dungeonRoot = GameObject.Find("GameForgeDungeon");
            if (dungeonRoot == null)
            {
                dungeonRoot = new GameObject("GameForgeDungeon");
            }

            GameForgeDungeonBuilder builder = dungeonRoot.GetComponent<GameForgeDungeonBuilder>();
            if (builder == null)
            {
                builder = dungeonRoot.AddComponent<GameForgeDungeonBuilder>();
            }

            builder.dungeonJson = dungeonAsset;
            builder.database = db;
            builder.BuildDungeon(dungeonAsset.text);

            SetupPlayableHero(builder, db);
            FrameMainCameraOnBounds(builder.CalculateWorldBounds());

            Selection.activeGameObject = dungeonRoot;
            EditorSceneManager.MarkSceneDirty(SceneManager.GetActiveScene());
            AssetDatabase.SaveAssets();
        }

        private static void SetupPlayableHero(GameForgeDungeonBuilder builder, GameForgeDatabaseSO db)
        {
            GameObject playerObj = GameObject.Find("GameForgePlayer");
            if (playerObj == null)
            {
                playerObj = GameObject.CreatePrimitive(PrimitiveType.Capsule);
                playerObj.name = "GameForgePlayer";
            }

            Collider col = playerObj.GetComponent<Collider>();
            if (col != null)
            {
                col.isTrigger = true;
            }

            playerObj.transform.position = builder.GetStartRoomWorldCenter();
            playerObj.transform.localScale = new Vector3(1.35f, 1.35f, 1.35f);

            EnsureFolder("Assets", "GameForge");
            EnsureFolder("Assets/GameForge", "Materials");
            const string heroMatPath = "Assets/GameForge/Materials/GF_Hero.mat";
            Material heroMat = AssetDatabase.LoadAssetAtPath<Material>(heroMatPath);
            if (heroMat == null)
            {
                Shader shader = Shader.Find("Universal Render Pipeline/Lit");
                if (shader == null) shader = Shader.Find("Standard");
                heroMat = new Material(shader) { name = "GF_Hero" };
                Color cyan = new Color(0.15f, 0.82f, 0.98f);
                if (heroMat.HasProperty("_BaseColor")) heroMat.SetColor("_BaseColor", cyan);
                if (heroMat.HasProperty("_Color")) heroMat.SetColor("_Color", cyan);
                AssetDatabase.CreateAsset(heroMat, heroMatPath);
            }

            Renderer rend = playerObj.GetComponent<Renderer>();
            if (rend != null)
            {
                rend.sharedMaterial = heroMat;
            }

            GameForgeRunController controller = playerObj.GetComponent<GameForgeRunController>();
            if (controller == null)
            {
                controller = playerObj.AddComponent<GameForgeRunController>();
            }
            controller.database = db;
            controller.dungeonBuilder = builder;
            controller.heroVisual = playerObj.transform;
            EditorUtility.SetDirty(playerObj);
        }

        private static void FrameMainCameraOnBounds(Bounds bounds)
        {
            Camera cam = Camera.main;
            if (cam == null) return;

            float span = Mathf.Max(bounds.size.x, bounds.size.z, 30f);
            float height = span * 0.78f;
            float zBack = span * 0.58f;

            cam.transform.position = bounds.center + new Vector3(0f, height, -zBack);
            cam.transform.LookAt(bounds.center);
            cam.farClipPlane = Mathf.Max(cam.farClipPlane, span * 3f);
            EditorUtility.SetDirty(cam.gameObject);
        }

        [MenuItem("Tools/GameForge/Export Commercial Package (.unitypackage)")]
        public static void ExportCommercialPackage()
        {
            string defaultDir = Directory.GetParent(Application.dataPath).FullName;
            string outputPath = EditorUtility.SaveFilePanel(
                "Export GameForge UnityPackage",
                defaultDir,
                "unity-game-forge-v1.4.unitypackage",
                "unitypackage"
            );
            if (string.IsNullOrEmpty(outputPath)) return;
            ExportCommercialPackageTo(outputPath);
        }

        public static string ExportCommercialPackageTo(string outputPath)
        {
            var paths = new System.Collections.Generic.List<string> { "Assets/GameForge" };
            if (AssetDatabase.LoadAssetAtPath<SceneAsset>("Assets/Scenes/SampleScene.unity") != null)
            {
                paths.Add("Assets/Scenes/SampleScene.unity");
            }
            AssetDatabase.ExportPackage(paths.ToArray(), outputPath, ExportPackageOptions.Recurse);
            Debug.Log($"[GameForge] Exported commercial package -> {outputPath}");
            return outputPath;
        }

        private static void EnsureFolder(string parent, string folderName)
        {
            string full = $"{parent}/{folderName}";
            if (!AssetDatabase.IsValidFolder(full))
            {
                AssetDatabase.CreateFolder(parent, folderName);
            }
        }
    }

    public class GameForgeAutoSyncPostprocessor : AssetPostprocessor
    {
        private static void OnPostprocessAllAssets(
            string[] importedAssets,
            string[] deletedAssets,
            string[] movedAssets,
            string[] movedFromAssetPaths)
        {
            foreach (string assetPath in importedAssets)
            {
                if (assetPath == GameForgeImporter.BundledDataJsonPath)
                {
                    GameForgeImporter.ImportFromPath(GameForgeImporter.BundledDataJsonPath, refreshAssets: false);
                    break;
                }
            }
        }
    }
}
#endif
