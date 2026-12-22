import { useState, useEffect } from "react";

export default function Quran() {
    const [surahs, setSurahs] = useState([]);
    const [selectedSurah, setSelectedSurah] = useState(1); // سورة الفاتحة افتراضياً
    const [ayahs, setAyahs] = useState([]);
    const [surahName, setSurahName] = useState("سُورَةُ ٱلْفَاتِحَةِ");
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false); // التحكم في فتح وإغلاق نص السورة

    // 1. جلب قائمة أسماء السور الـ 114 مرة واحدة عند فتح الصفحة
    useEffect(() => {
        fetch('https://api.alquran.cloud/v1/surah')
            .then((res) => res.json())
            .then((data) => {
                if (data.code === 200) {
                    setSurahs(data.data);
                }
            })
            .catch((err) => console.error("خطأ في جلب قائمة السور:", err));
    }, []);

    // 2. جلب آيات السورة المختارة عند تغييرها
    useEffect(() => {
        setLoading(true);
        fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}`)
            .then((res) => res.json())
            .then((data) => {
                if (data.code === 200) {
                    setAyahs(data.data.ayahs);
                    setSurahName(data.data.name);
                }
                setLoading(false);
            })
            .catch((err) => {
                console.error("خطأ في جلب الآيات:", err);
                setLoading(false);
            });
    }, [selectedSurah]);

    // رابط التلاوة بصوت الشيخ مشاري العفاسي
    const audioUrl = `https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy/${selectedSurah}.mp3`;

    return (
        <div className="quran-box">
            <div className="quran-header">
                <span>📖 القرآن الكريم</span>
                <button
                    className="toggle-quran-btn"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? "إخفاء النص ▲" : "قراءة السورة ▼"}
                </button>
            </div>

            {/* شريط اختيار السورة والمشغل الصوتي */}
            <div className="quran-controls">
                <select
                    className="surah-select"
                    value={selectedSurah}
                    onChange={(e) => {
                        setSelectedSurah(Number(e.target.value));
                        setIsOpen(true); // فتح النص تلقائياً عند اختيار سورة جديدة
                    }}
                >
                    {surahs.map((surah) => (
                        <option key={surah.number} value={surah.number}>
                            {surah.number}. {surah.name} ({surah.numberOfAyahs} آية)
                        </option>
                    ))}
                </select>

                {/* مشغل صوتي للتلاوة */}
                <audio key={audioUrl} controls className="quran-audio">
                    <source src={audioUrl} type="audio/mpeg" />
                    متصفحك لا يدعم تشغيل الصوت.
                </audio>
            </div>

            {/* صندوق عرض الآيات يظهر فقط عند الضغط على "قراءة السورة" */}
            {isOpen && (
                <div className="quran-reader">
                    <h3 className="surah-title">{surahName}</h3>
                    {selectedSurah !== 1 && selectedSurah !== 9 && (
                        <p className="bismillah">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
                    )}

                    {loading ? (
                        <p className="loading-text">جاري تحميل الآيات...</p>
                    ) : (
                        <div className="ayahs-container">
                            {ayahs.map((ayah) => {
                                // إزالة البسملة المكررة في بداية الآية الأولى لغير الفاتحة
                                const cleanText =
                                    ayah.numberInSurah === 1 && selectedSurah !== 1
                                        ? ayah.text.replace("بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ", "")
                                        : ayah.text;
              return (
                                    <span key={ayah.number} className="ayah-text">
                                        {cleanText}{" "}
                                        <span className="ayah-number">﴿{ayah.numberInSurah}﴾</span>{" "}
                                    </span>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}