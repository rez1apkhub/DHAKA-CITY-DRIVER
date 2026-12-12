using DhakaTraffic.Core;
using DhakaTraffic.SaveSystem;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace DhakaTraffic.UI
{
    public class CareerSelectionController : MonoBehaviour
    {
        Text status;

        void Start()
        {
            SaveManager.Load();
            var canvas = UiFactory.CreateCanvas();
            var root = canvas.transform;
            UiFactory.Background(root, new Color(0.03f, 0.05f, 0.15f));
            UiFactory.Label(root, Localization.Get("career"), 70, new Vector2(0, 380), new Vector2(1200, 120));
            UiFactory.Button(root, Localization.Get("rickshaw"), new Vector2(-340, 80), new Vector2(560, 160), () => Choose("rickshaw"));
            UiFactory.Button(root, Localization.Get("police"), new Vector2(340, 80), new Vector2(560, 160), () => Choose("police"));
            status = UiFactory.Label(root, "", 38, new Vector2(0, -150), new Vector2(1500, 100));
            UiFactory.Button(root, Localization.Get("back"), new Vector2(0, -330), new Vector2(420, 100), () => SceneManager.LoadScene("MainMenu"));
        }

        void Choose(string career)
        {
            SaveManager.Data.activeCareer = career;
            SaveManager.Save();
            // Honest status: Phase 2/3 gameplay scenes do not exist yet.
            status.text = Localization.Get("comingSoon");
        }
    }
}
