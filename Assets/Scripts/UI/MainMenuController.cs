using DhakaTraffic.Core;
using DhakaTraffic.SaveSystem;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace DhakaTraffic.UI
{
    public class MainMenuController : MonoBehaviour
    {
        Transform root; Button langBtn, playBtn, quitBtn;

        void Start()
        {
            SaveManager.Load();
            Localization.Current = SaveManager.Data.language == 0 ? Lang.Bangla : Lang.English;
            var canvas = UiFactory.CreateCanvas();
            root = canvas.transform;
            UiFactory.Background(root, new Color(0.03f, 0.05f, 0.15f));
            var tex = Resources.Load<Texture2D>("Branding/AppIcon");
            if (tex != null)
            {
                var go = new GameObject("Logo", typeof(RawImage));
                go.transform.SetParent(root, false);
                go.GetComponent<RawImage>().texture = tex;
                var rt = go.GetComponent<RectTransform>();
                rt.anchoredPosition = new Vector2(-480, 0); rt.sizeDelta = new Vector2(760, 760);
            }
            Build();
        }

        void Build()
        {
            playBtn = UiFactory.Button(root, Localization.Get("play"), new Vector2(480, 150), new Vector2(520, 110), () => SceneManager.LoadScene("CareerSelection"));
            langBtn = UiFactory.Button(root, Localization.Get("language"), new Vector2(480, 0), new Vector2(520, 110), ToggleLang);
            quitBtn = UiFactory.Button(root, Localization.Get("quit"), new Vector2(480, -150), new Vector2(520, 110), Application.Quit);
        }

        void ToggleLang()
        {
            Localization.Current = Localization.Current == Lang.Bangla ? Lang.English : Lang.Bangla;
            SaveManager.Data.language = Localization.Current == Lang.Bangla ? 0 : 1;
            SaveManager.Save();
            Destroy(playBtn.gameObject); Destroy(langBtn.gameObject); Destroy(quitBtn.gameObject);
            Build();
        }
    }
}
