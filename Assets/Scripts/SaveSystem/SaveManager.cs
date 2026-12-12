using System;
using System.IO;
using UnityEngine;

namespace DhakaTraffic.SaveSystem
{
    [Serializable] public class CareerProfile { public int money; public int experience; public int reputation; public int level; }

    [Serializable]
    public class SaveData
    {
        public int version = 1;
        public int language;          // 0 = Bangla, 1 = English
        public string activeCareer = "";
        public CareerProfile rickshaw = new CareerProfile();
        public CareerProfile police = new CareerProfile();   // separate bank per career
    }

    public static class SaveManager
    {
        static string PathMain => Application.persistentDataPath + "/save.json";
        static string PathBak => Application.persistentDataPath + "/save.bak";
        public static SaveData Data { get; private set; } = new SaveData();

        public static void Load()
        {
            try
            {
                if (File.Exists(PathMain)) { Data = JsonUtility.FromJson<SaveData>(File.ReadAllText(PathMain)) ?? new SaveData(); return; }
            }
            catch (Exception e) { Debug.LogWarning("Save corrupt, trying backup: " + e.Message); }
            try
            {
                if (File.Exists(PathBak)) { Data = JsonUtility.FromJson<SaveData>(File.ReadAllText(PathBak)) ?? new SaveData(); return; }
            }
            catch (Exception e) { Debug.LogWarning("Backup corrupt: " + e.Message); }
            Data = new SaveData();
        }

        public static void Save()
        {
            try
            {
                if (File.Exists(PathMain)) File.Copy(PathMain, PathBak, true);
                File.WriteAllText(PathMain, JsonUtility.ToJson(Data, true));
            }
            catch (Exception e) { Debug.LogError("Save failed: " + e.Message); }
        }
    }
}
