using UnityEngine;
using UnityEngine.Events;
using UnityEngine.UI;

namespace DhakaTraffic.UI
{
    /// <summary>Builds simple runtime UI so scenes need no hand-wired references.</summary>
    public static class UiFactory
    {
        public static Canvas CreateCanvas()
        {
            var go = new GameObject("Canvas", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
            var c = go.GetComponent<Canvas>();
            c.renderMode = RenderMode.ScreenSpaceOverlay;
            var s = go.GetComponent<CanvasScaler>();
            s.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
            s.referenceResolution = new Vector2(1920, 1080);
            s.matchWidthOrHeight = 0.5f;
            if (Object.FindObjectOfType<UnityEngine.EventSystems.EventSystem>() == null)
                new GameObject("EventSystem", typeof(UnityEngine.EventSystems.EventSystem),
                    typeof(UnityEngine.EventSystems.StandaloneInputModule));
            return c;
        }

        public static Font DefaultFont => Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");

        public static Text Label(Transform parent, string text, int size, Vector2 pos, Vector2 dims)
        {
            var go = new GameObject("Label", typeof(Text));
            go.transform.SetParent(parent, false);
            var t = go.GetComponent<Text>();
            t.font = DefaultFont; t.text = text; t.fontSize = size;
            t.alignment = TextAnchor.MiddleCenter; t.color = Color.white;
            var rt = t.rectTransform; rt.anchoredPosition = pos; rt.sizeDelta = dims;
            return t;
        }

        public static Button Button(Transform parent, string text, Vector2 pos, Vector2 dims, UnityAction onClick)
        {
            var go = new GameObject("Button", typeof(Image), typeof(Button));
            go.transform.SetParent(parent, false);
            go.GetComponent<Image>().color = new Color(0.1f, 0.35f, 0.8f, 0.95f);
            var rt = (RectTransform)go.transform; rt.anchoredPosition = pos; rt.sizeDelta = dims;
            var b = go.GetComponent<Button>();
            b.onClick.AddListener(onClick);
            Label(go.transform, text, 40, Vector2.zero, dims);
            return b;
        }

        public static void Background(Transform parent, Color c)
        {
            var go = new GameObject("BG", typeof(Image));
            go.transform.SetParent(parent, false);
            go.GetComponent<Image>().color = c;
            var rt = go.GetComponent<RectTransform>();
            rt.anchorMin = Vector2.zero; rt.anchorMax = Vector2.one; rt.offsetMin = rt.offsetMax = Vector2.zero;
        }
    }
}
