#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using System.IO;

namespace DhakaTraffic.EditorTools
{
    /// <summary>
    /// Applies Android settings + the app icon, and generates the Phase 1 scenes.
    /// Runs automatically once on first open; also available from the "Dhaka" menu.
    /// </summary>
    [InitializeOnLoad]
    public static class ProjectBootstrap
    {
        const string IconPath = "Assets/Art/Icons/AppIcon.png";
        const string FgPath = "Assets/Art/Icons/AppIcon_Foreground.png";
        const string BgPath = "Assets/Art/Icons/AppIcon_Background.png";
        const string DoneKey = "DhakaTraffic.Bootstrap.v1";

        static ProjectBootstrap()
        {
            EditorApplication.delayCall += () =>
            {
                if (!EditorPrefs.GetBool(DoneKey + Application.dataPath, false))
                {
                    ApplyAll();
                    EditorPrefs.SetBool(DoneKey + Application.dataPath, true);
                }
            };
        }

        [MenuItem("Dhaka/Apply Android Settings + Icon")]
        public static void ApplyAll()
        {
            ConfigureImporter(IconPath);
            ConfigureImporter(FgPath);
            ConfigureImporter(BgPath);
            AssetDatabase.Refresh();

            PlayerSettings.companyName = "DhakaTraffic";
            PlayerSettings.productName = "DHAKA TRAFFIC GAME";
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.dhakatraffic.game");
            PlayerSettings.defaultInterfaceOrientation = UIOrientation.LandscapeLeft;
            PlayerSettings.Android.minSdkVersion = AndroidSdkVersions.AndroidApiLevel24;
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Android, ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;

            SetIcons();
            AddScenesToBuildSettings();
            AssetDatabase.SaveAssets();
            Debug.Log("[Dhaka] Android settings and app icon applied.");
        }

        static void ConfigureImporter(string path)
        {
            var imp = AssetImporter.GetAtPath(path) as TextureImporter;
            if (imp == null) return;
            imp.textureType = TextureImporterType.Default;
            imp.npotScale = TextureImporterNPOTScale.None;
            imp.mipmapEnabled = false;
            imp.alphaIsTransparency = true;
            imp.maxTextureSize = 1024;
            imp.SaveAndReimport();
        }

        static void SetIcons()
        {
            var icon = AssetDatabase.LoadAssetAtPath<Texture2D>(IconPath);
            var fg = AssetDatabase.LoadAssetAtPath<Texture2D>(FgPath);
            var bg = AssetDatabase.LoadAssetAtPath<Texture2D>(BgPath);
            if (icon == null) { Debug.LogError("[Dhaka] AppIcon.png missing"); return; }

            // Legacy + Round: single source image for every size.
            foreach (var kind in new[] { AndroidPlatformIconKind.Legacy, AndroidPlatformIconKind.Round })
            {
                var icons = PlayerSettings.GetPlatformIcons(BuildTargetGroup.Android, kind);
                foreach (var i in icons) i.SetTextures(icon);
                PlayerSettings.SetPlatformIcons(BuildTargetGroup.Android, kind, icons);
            }
            // Adaptive: background + foreground layers.
            var adaptive = PlayerSettings.GetPlatformIcons(BuildTargetGroup.Android, AndroidPlatformIconKind.Adaptive);
            foreach (var i in adaptive) i.SetTextures(bg, fg);
            PlayerSettings.SetPlatformIcons(BuildTargetGroup.Android, AndroidPlatformIconKind.Adaptive, adaptive);
            // Default (fallback) icon
            PlayerSettings.SetIconsForTargetGroup(BuildTargetGroup.Unknown, new[] { icon });
        }

        [MenuItem("Dhaka/Generate Phase 1 Scenes")]
        public static void GenerateScenes()
        {
            Directory.CreateDirectory("Assets/Scenes");
            MakeScene("Assets/Scenes/Splash.unity", s =>
            {
                new GameObject("Bootstrap").AddComponent<DhakaTraffic.Core.SplashController>();
            });
            MakeScene("Assets/Scenes/MainMenu.unity", s =>
            {
                new GameObject("Menu").AddComponent<DhakaTraffic.UI.MainMenuController>();
            });
            MakeScene("Assets/Scenes/CareerSelection.unity", s =>
            {
                new GameObject("Career").AddComponent<DhakaTraffic.UI.CareerSelectionController>();
            });
            AddScenesToBuildSettings();
            Debug.Log("[Dhaka] Phase 1 scenes generated.");
        }

        static void MakeScene(string path, System.Action<Scene> populate)
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects, NewSceneMode.Single);
            populate(scene);
            EditorSceneManager.SaveScene(scene, path);
        }

        static void AddScenesToBuildSettings()
        {
            string[] names = { "Splash", "MainMenu", "CareerSelection" };
            var list = new System.Collections.Generic.List<EditorBuildSettingsScene>();
            foreach (var n in names)
            {
                var p = $"Assets/Scenes/{n}.unity";
                if (File.Exists(p)) list.Add(new EditorBuildSettingsScene(p, true));
            }
            if (list.Count > 0) EditorBuildSettings.scenes = list.ToArray();
        }

        // Used by CI: unity -executeMethod DhakaTraffic.EditorTools.ProjectBootstrap.CiPrepare
        public static void CiPrepare() { GenerateScenes(); ApplyAll(); }
    }
}
#endif
