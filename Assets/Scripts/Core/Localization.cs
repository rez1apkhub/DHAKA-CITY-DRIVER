using System.Collections.Generic;

namespace DhakaTraffic.Core
{
    public enum Lang { Bangla, English }

    public static class Localization
    {
        public static Lang Current = Lang.English;

        static readonly Dictionary<string, (string bn, string en)> T = new()
        {
            ["play"] = ("খেলা শুরু", "Play"),
            ["career"] = ("ক্যারিয়ার নির্বাচন", "Select Career"),
            ["rickshaw"] = ("রিকশাচালক", "Rickshaw Driver"),
            ["police"] = ("ট্রাফিক পুলিশ", "Traffic Police"),
            ["language"] = ("ভাষা: বাংলা", "Language: English"),
            ["quit"] = ("বের হও", "Quit"),
            ["back"] = ("ফিরে যাও", "Back"),
            ["comingSoon"] = ("এই ক্যারিয়ারের গেমপ্লে এখনো তৈরি হয়নি", "Gameplay for this career is not built yet"),
        };

        public static string Get(string key) =>
            T.TryGetValue(key, out var v) ? (Current == Lang.Bangla ? v.bn : v.en) : key;
    }
}
