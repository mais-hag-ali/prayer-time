import React, { useEffect, useState, useRef } from "react";
import MiniTime from "./MiniTime";
import axios from "axios";
import { syrianCities } from "../data/syrianCities";
import Azkar from "./Azkar";
import Quran from "./Quran";
import Qibla from "./Qibla";

function Times() {
  const [time, setTime] = useState({
    Fajr: "",
    Sunrise: "",
    Dhuhr: "",
    Asr: "",
    Maghrib: "",
    Isha: "",
    day: "",
    hijri: "",
    weekday: "",
  });

  // الوضع الليلي والنهاري
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem("theme") !== "light";
  });

  useEffect(() => {
    document.body.classList.toggle("light-mode", !isDarkMode);
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  const [isAdhanEnabled, setIsAdhanEnabled] = useState(true);
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  const adhanAudio = useRef(new Audio("/azan.mp3"));
  const lastPlayedPrayerKeyRef = useRef("");

  useEffect(() => {
    const audio = adhanAudio.current;
    const handleEnded = () => setIsPlayingTest(false);
    audio.addEventListener("ended", handleEnded);
    return () => audio.removeEventListener("ended", handleEnded);
  }, []);

  const toggleAdhan = () => {
    setIsAdhanEnabled((prev) => {
      const newState = !prev;
      if (!newState) {
        adhanAudio.current.pause();
        adhanAudio.current.currentTime = 0;
        setIsPlayingTest(false);
      }
      return newState;
    });
  };

  const testAdhan = () => {
    if (isPlayingTest) {
      adhanAudio.current.pause();
      adhanAudio.current.currentTime = 0;
      setIsPlayingTest(false);
    } else {
      adhanAudio.current
        .play()
        .then(() => {
          setIsPlayingTest(true);
        })
        .catch((err) => {
          console.log("تعذر تشغيل الصوت:", err);
        });
    }
  };

  const targetDate = new Date().toISOString().slice(0, 10);

  const [selectedCity, setSelectedCity] = useState(syrianCities[0]);
  const [selectedDate, setSelectedDate] = useState(targetDate);
  const [nextPrayer, setNextPrayer] = useState("");
  const [countdown, setCountdown] = useState("");

  const toArabicDigits = (str) => {
    const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];
    return String(str).replace(/\d/g, (d) => arabicDigits[d]);
  };

  const toDDMMYYYYY = (yyyy_mm_dd) => {
    const [y, m, d] = yyyy_mm_dd.split("-");
    return `${d}-${m}-${y}`;
  };

  const getData = async () => {
    try {
      const dateForApi = toDDMMYYYYY(selectedDate);

      const res = await axios.get(
        `https://api.aladhan.com/v1/timingsByCity/${dateForApi}?city=${encodeURIComponent(
          selectedCity.city
        )}&country=${encodeURIComponent(selectedCity.country)}`
      );

      const data = res.data.data;
      const timings = data.timings;
      const gregorianDate = data.date.gregorian.date;
      const weekdayAr = data.date.hijri.weekday.ar;

      const hijriDate = toArabicDigits(
        `${data.date.hijri.day} ${data.date.hijri.month.ar} ${data.date.hijri.year} هـ`
      );

      setTime({
        Fajr: timings.Fajr,
        Sunrise: timings.Sunrise,
        Dhuhr: timings.Dhuhr,
        Asr: timings.Asr,
        Maghrib: timings.Maghrib,
        Isha: timings.Isha,
        day: gregorianDate,
        hijri: hijriDate,
        weekday: weekdayAr,
      });
    } catch (error) {
      console.error("خطأ في جلب مواقيت الصلاة:", error);
    }
  };

  useEffect(() => {
    getData();
  }, [selectedCity, selectedDate]);

  useEffect(() => {
    if (!time.Fajr) return;

    const prayersList = [
      { name: "الفجر", time: time.Fajr },
      { name: "الشروق", time: time.Sunrise },
      { name: "الظهر", time: time.Dhuhr },
      { name: "العصر", time: time.Asr },
      { name: "المغرب", time: time.Maghrib },
      { name: "العشاء", time: time.Isha },
    ];

    const updateCountdown = () => {
      const now = new Date();
      let upcoming = null;
      for (let prayer of prayersList) {
        const cleanTime = prayer.time.split(" ")[0];
        const [hours, minutes] = cleanTime.split(":").map(Number);

        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);

        if (prayerDate > now) {
          upcoming = { name: prayer.name, date: prayerDate };
          break;
        }
      }

      if (!upcoming) {
        const cleanTime = time.Fajr.split(" ")[0];
        const [hours, minutes] = cleanTime.split(":").map(Number);

        const tomorrowFajr = new Date();
        tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
        tomorrowFajr.setHours(hours, minutes, 0, 0);

        upcoming = { name: "الفجر", date: tomorrowFajr };
      }

      setNextPrayer(upcoming.name);

      const diff = Math.max(0, upcoming.date - now);

      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / 1000 / 60) % 60);
      const s = Math.floor((diff / 1000) % 60);

      setCountdown(
        `${String(h).padStart(2, "0")}:${String(m).padStart(
          2,
          "0"
        )}:${String(s).padStart(2, "0")}`
      );

      const prayerKey = `${upcoming.date.toISOString().slice(0, 16)}-${upcoming.name}`;

      if (
        selectedDate === targetDate &&
        diff <= 1000 &&
        upcoming.name !== "الشروق" &&
        isAdhanEnabled &&
        lastPlayedPrayerKeyRef.current !== prayerKey
      ) {
        lastPlayedPrayerKeyRef.current = prayerKey;

        adhanAudio.current.play().catch((err) => {
          console.log("المتصفح يتطلب نقرة على الصفحة لتشغيل الصوت:", err);
        });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [time, isAdhanEnabled, selectedDate, targetDate]);

  const [activeTab, setActiveTab] = useState("none");

  // "none" | "qibla" | "azkar" | "quran" | "all"
  const toggleTab = (tabName) => {
    setActiveTab((prev) => (prev === tabName ? "none" : tabName));
  };

  return (
    <div className="main-box">
      <div className="top-bar">
        <select
          value={selectedCity.city}
          onChange={(e) => {
            const found = syrianCities.find(
              (city) => city.city === e.target.value
            );
            if (found) setSelectedCity(found);
          }}
        >
          {syrianCities.map((city) => (
            <option key={city.city} value={city.city}>
              {city.nameAr}
            </option>
          ))}
        </select>

        <h1>برنامج مواقيت الصلاة</h1>

        {/* زر تغيير الوضع */}
        <button
          type="button"
          className={`theme-switch ${isDarkMode ? "dark" : "light"}`}
          onClick={toggleTheme}
          title={isDarkMode ? "تفعيل الوضع النهاري" : "تفعيل الوضع الليلي"}
          aria-label="تبديل الوضع"
        >
          <span className="theme-switch-icon">
            {isDarkMode ? "🌙" : "☀️"}
          </span>
        </button>
      </div>

      <div className="meta-bar">
        <span>
          {time.weekday} — {time.hijri} — {time.day}
        </span>

        {nextPrayer && (
          <span>
            الصلاة القادمة: {nextPrayer} ({countdown})
          </span>
        )}

        <div className="adhan-controls">
          <button
            type="button"
            className="tab-btn"
            onClick={toggleAdhan}
          >
            {isAdhanEnabled ? "🔊 الأذان مفعّل" : "🔇 الأذان متوقف"}
          </button>

          <button
            type="button"
            className="tab-btn"
            onClick={testAdhan}
          >
            {isPlayingTest ? "⏹️ إيقاف التجربة" : "▶️ تجربة الأذان"}
          </button>
        </div>
      </div>

      <div className="times-grid">
        <MiniTime
          name="الفجر"
          time={time.Fajr}
          isNext={selectedDate === targetDate && nextPrayer === "الفجر"}
        />
        <MiniTime
          name="الشروق"
          time={time.Sunrise}
          isNext={selectedDate === targetDate && nextPrayer === "الشروق"}
        />
        <MiniTime
          name="الظهر"
          time={time.Dhuhr}
          isNext={selectedDate === targetDate && nextPrayer === "الظهر"}
        />
        <MiniTime
          name="العصر"
          time={time.Asr}
          isNext={selectedDate === targetDate && nextPrayer === "العصر"}
        />
        <MiniTime
          name="المغرب"
          time={time.Maghrib}
          isNext={selectedDate === targetDate && nextPrayer === "المغرب"}
        />
        <MiniTime
          name="العشاء"
          time={time.Isha}
          isNext={selectedDate === targetDate && nextPrayer === "العشاء"}
        />
      </div>

      <div
        className="section-tabs"
        role="tablist"
        aria-label="أقسام التطبيق"
      >
        <button
          type="button"
          className={`tab-btn ${activeTab === "qibla" ? "active-tab" : ""}`}
          onClick={() => toggleTab("qibla")}
        >
          🧭 القبلة
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === "azkar" ? "active-tab" : ""}`}
          onClick={() => toggleTab("azkar")}
        >
          📿 الأذكار
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === "quran" ? "active-tab" : ""}`}
          onClick={() => toggleTab("quran")}
        >
          📖 القرآن
        </button>

        <button
          type="button"
          className={`tab-btn ${activeTab === "all" ? "active-tab" : ""}`}
          onClick={() => setActiveTab("all")}
        >
          الكل
        </button>
      </div>

      {(activeTab === "qibla" || activeTab === "all") && <Qibla />}
      {(activeTab === "azkar" || activeTab === "all") && <Azkar />}
      {(activeTab === "quran" || activeTab === "all") &&  <Quran/>}
      </div>

);
}
export default Times;