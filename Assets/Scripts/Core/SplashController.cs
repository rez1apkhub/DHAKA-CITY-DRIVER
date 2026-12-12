using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.UI;

namespace DhakaTraffic.Core
{
    /// <summary>Shows the branded icon on a splash screen, then loads the main menu.</summary>
    public class SplashController : MonoBehaviour
    {
        [SerializeField] float duration = 2.5f;

        void Start()
        {
            var canvasGo = new GameObject("Canvas", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            var canvas = canvasGo.GetComponent<Canvas>();
            canvas.renderMode = RenderMode.ScreenSpaceOverlay;
            var scaler = canvasGo.GetComponent<CanvasScaler>();
            scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            scaler.referenceResolution = new Vector2(1920, 1080);

            var bg = new GameObject("BG", typeof(Image));
            bg.transform.SetParent(canvasGo.transform, false);
            var bgImg = bg.GetComponent<Image>();
            bgImg.color = new Color(0.03f, 0.05f, 0.15f);
            Stretch(bg.GetComponent<RectTransform>());

            var tex = Resources.Load<Texture2D>("Branding/AppIcon");
            if (tex != null)
            {
                var logo = new GameObject("Logo", typeof(RawImage));
                logo.transform.SetParent(canvasGo.transform, false);
                logo.GetComponent<RawImage>().texture = tex;
                var rt = logo.GetComponent<RectTransform>();
                rt.sizeDelta = new Vector2(700, 700);
            }
            Invoke(nameof(Next), duration);
        }

        static void Stretch(RectTransform rt)
        {
            rt.anchorMin = Vector2.zero; rt.anchorMax = Vector2.one;
            rt.offsetMin = rt.offsetMax = Vector2.zero;
        }

        void Next() => SceneManager.LoadScene("MainMenu");
    }
}
