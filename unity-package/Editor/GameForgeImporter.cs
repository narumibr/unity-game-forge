#if UNITY_EDITOR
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
            db.updatedAt = data.updatedAt;
            db.items = data.items;
            db.skills = data.skills;
            db.enemies = data.enemies;
            db.synergies = data.synergies;
            db.heroPreset = data.heroPreset;
            db.dialogues = data.dialogues;
            db.quests = data.quests;

            EditorUtility.SetDirty(db);
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();

            Debug.Log($"[GameForge] Imported '{db.projectName}' (hero: {db.heroPreset?.name}): {db.items.Count} items, {db.skills.Count} skills, {db.enemies.Count} enemies, {db.synergies.Count} synergies, {db.dialogues.Count} dialogues, {db.quests.Count} quests.");
        }
    }
}
#endif
