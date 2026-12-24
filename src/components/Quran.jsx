import React, { useState, useEffect, useMemo, useRef } from "react";

const RECITERS = [
  { id: "ar.alafasy", name: "مشاري راشد العفاسي" },
  { id: "ar.husary", name: "محمود خليل الحصري" },
  { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد (مرتل)" },
  { id: "ar.minshawi", name: "محمد صديق المنشاوي" },
  { id: "ar.mahermuaiqly", name: "ماهر المعيقلي" },
];

function Quran() {
  const [surahs, setSurahs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSurah, setSelectedSurah] = useState(() => {
    try {
      return Number(localStorage.getItem("quranLastSurah")) || 1;
    } catch {
      return 1;
    }
  });
  const [reciter, setReciter] = useState(() => {
    try {
      return localStorage.getItem("quranReciter") || "ar.alafasy";
    } catch {
      return "ar.alafasy";
    }
  });

  const [ayahs, setAyahs] = useState([]);
  const [surahMeta, setSurahMeta] = useState(null);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [error, setError] = useState("");
  const [fontSize, setFontSize] = useState(26);

  // مشغل التلاوة المتواصلة
  const audioRef = useRef(null);
  const [playingIndex, setPlayingIndex] = useState(null);
  const [repeatAyah, setRepeatAyah] = useState(false);

  // جلب قائمة السور مرة واحدة
  useEffect(() => {
    let ignore = false;
    const fetchSurahs = async () => {
      setLoadingList(true);
      try {
        const res = await fetch("https://api.alquran.cloud/v1/surah");
        const data = await res.json();
        if (!ignore && data.code === 200) {
          setSurahs(data.data || []);
        }
      } catch {
        if (!ignore) setError("تعذّر تحميل قائمة السور. تحقق من الاتصال.");
      } finally {
        if (!ignore) setLoadingList(false);
      }
    };
    fetchSurahs();
    return () => {
      ignore = true;
    };
  }, []);

  // حفظ القارئ وآخر سورة في localStorage
  useEffect(() => {
    try {
      localStorage.setItem("quranReciter", reciter);
    } catch {}
  }, [reciter]);

  useEffect(() => {
    try {
      localStorage.setItem("quranLastSurah", String(selectedSurah));
    } catch {}
  }, [selectedSurah]);

  // إيقاف الصوت عند تغيير السورة أو القارئ
  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingIndex(null);
  };

  // جلب نص السورة والصوت حسب القارئ المختار
  useEffect(() => {
    let ignore = false;
    stopAudio();

    const fetchSurahEdition = async () => {
      setLoadingSurah(true);
      setError("");
      try {
        const res = await fetch(
          `https://api.alquran.cloud/v1/surah/${selectedSurah}/${reciter}`
        );
        const data = await res.json();
        if (!ignore && data.code === 200) {
          setSurahMeta(data.data);
          setAyahs(data.data.ayahs || []);
        } else if (!ignore) {
          setError("تعذّر تحميل السورة المختارة.");
        }
      } catch {
        if (!ignore) setError("حدث خطأ أثناء الاتصال بخادم القرآن.");
      } finally {
        if (!ignore) setLoadingSurah(false);
      }
    };

    fetchSurahEdition();
    return () => {
      ignore = true;
    };
  }, [selectedSurah, reciter]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter(
      (s) =>
        String(s.number) === q ||
        s.name.includes(searchQuery.trim()) ||
        (s.englishName && s.englishName.toLowerCase().includes(q))
    );
  }, [surahs, searchQuery]);

  const lastSavedSurah = useMemo(
    () => surahs.find((s) => s.number === selectedSurah),
    [surahs, selectedSurah]
  );

  const playAyahAt = (index) => {
    if (!ayahs[index]?.audio) return;
    setPlayingIndex(index);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.src = ayahs[index].audio;
        audioRef.current.play().catch(() => {});
      }
    }, 0);
  };
const handleAudioEnded = () => {
    if (playingIndex === null) return;
    if (repeatAyah) {
      playAyahAt(playingIndex);
      return;
    }
    if (playingIndex + 1 < ayahs.length) {
      playAyahAt(playingIndex + 1);
    } else {
      setPlayingIndex(null);
    }
  };

  return (
    <div className="quran-box">
      <div className="quran-toolbar">
        <input
          type="text"
          className="quran-search"
          placeholder="ابحث عن سورة بالاسم أو الرقم..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <select
          className="quran-select"
          value={reciter}
          onChange={(e) => setReciter(e.target.value)}
          aria-label="اختيار القارئ"
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>

        <select
          className="quran-select"
          value={selectedSurah}
          onChange={(e) => setSelectedSurah(Number(e.target.value))}
          disabled={loadingList}
          aria-label="اختيار السورة"
        >
          {filteredSurahs.map((s) => (
            <option key={s.number} value={s.number}>
              {s.number}. {s.name}
            </option>
          ))}
        </select>

        <div className="quran-font-controls">
          <button
            type="button"
            className="next-zikr-btn"
            onClick={() => setFontSize((f) => Math.max(20, f - 2))}
            title="تصغير الخط"
          >
            A-
          </button>
          <button
            type="button"
            className="next-zikr-btn"
            onClick={() => setFontSize((f) => Math.min(40, f + 2))}
            title="تكبير الخط"
          >
            A+
          </button>
        </div>
      </div>

      {lastSavedSurah && (
        <div className="quran-resume-bar">
          <span>
            آخر سورة محفوظة: <strong>{lastSavedSurah.name}</strong>
          </span>
          <button
            type="button"
            className="next-zikr-btn"
            onClick={() => setSelectedSurah(lastSavedSurah.number)}
          >
            متابعة القراءة
          </button>
        </div>
      )}

      {error && <div className="quran-error">{error}</div>}

      {loadingSurah ? (
        <div className="quran-loading">جاري تحميل السورة...</div>
      ) : (
        surahMeta && (
          <div className="quran-reader">
            <div className="quran-surah-header">
              <h3>{surahMeta.name}</h3>
              <span>
                {surahMeta.revelationType === "Meccan" ? "مكية" : "مدنية"} •{" "}
                {surahMeta.numberOfAyahs} آية
              </span>
            </div>

            <div className="quran-player-bar">
              <button
                type="button"
                className="tasbeeh-btn"
                onClick={() => playAyahAt(playingIndex ?? 0)}
                disabled={!ayahs.length}
              >
                ▶ تشغيل السورة كاملة
              </button>

              <button
                type="button"
                className="next-zikr-btn"
                onClick={stopAudio}
                disabled={playingIndex === null}
              >
                ⏹ إيقاف
              </button>

              <button
                type="button"
                className={`next-zikr-btn ${repeatAyah ? "active-tab" : ""}`}
                onClick={() => setRepeatAyah((r) => !r)}
              >
                🔁 تكرار الآية: {repeatAyah ? "مفعّل" : "إيقاف"}
              </button>

              {playingIndex !== null && (
                <span className="quran-now-playing">
                  يتلى الآن: آية {ayahs[playingIndex]?.numberInSurah}
                </span>
              )}

              <audio
                ref={audioRef}
                onEnded={handleAudioEnded}
                controls
                className="quran-main-audio"
              />
            </div>
              <div className="quran-ayahs" style={{ fontSize:` ${fontSize}px `}}>
              {ayahs.map((ayah, idx) => (
                <div
                  key={ayah.number}
                  className={`quran-ayah-row ${
                    playingIndex === idx ? "active-ayah" : ""
                  }`}
                >
                  <p className="quran-ayah-text">
                    {ayah.text}{" "}
                    <button
                      type="button"
                      className="ayah-badge-btn"
                      onClick={() => playAyahAt(idx)}
                      title="تشغيل من هذه الآية"
                    >
                      ﴿{ayah.numberInSurah}﴾
                    </button>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )
      )}
    </div>
  );
}

export default Quran;