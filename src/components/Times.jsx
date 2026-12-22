import React, { useEffect, useState, useRef } from 'react';
import MiniTime from './MiniTime';
import axios from 'axios';
import { syrianCities } from "../data/syrianCities";
import Azkar from './Azkar';
import Quran from './Quran';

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
        weekday: ""
    });

    const [isAdhanEnabled, setIsAdhanEnabled] = useState(true);
    const [isPlayingTest, setIsPlayingTest] = useState(false);

    // رابط ملف صوت الأذان بصيغة MP3
    const adhanAudio = useRef(new Audio('/azan.mp3'));

    // دالة لتبديل حالة تفعيل/كتم الأذان التلقائي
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

    // دالة لتجربة صوت الأذان أو إيقافه يدوياً
    const testAdhan = () => {
        if (isPlayingTest) {
            adhanAudio.current.pause();
            adhanAudio.current.currentTime = 0;
            setIsPlayingTest(false);
        } else {
            adhanAudio.current.play().then(() => {
                setIsPlayingTest(true);
            }).catch((err) => {
                console.log("تعذر تشغيل الصوت:", err);
            });
        }
    };

    const targetDate = new Date().toISOString().slice(0, 10);
    const [selectedCity, setSelectedCity] = useState(syrianCities[0]);
    const [selectedDate, setSelectedDate] = useState(targetDate);

    // حالات العداد التنازلي للصلاة القادمة
    const [nextPrayer, setNextPrayer] = useState("");
    const [countdown, setCountdown] = useState("");

    const toDDMMYYYYY = (yyyy_mm_dd) => {
        const [y, m, d] = yyyy_mm_dd.split("-");
        return `${d}-${m}-${y}`;
    };

    const getData = async () => {
        try {
            const dateForApi = toDDMMYYYYY(selectedDate);
            const res = await axios.get(
                `https://api.aladhan.com/v1/timingsByCity/${dateForApi}?city=${selectedCity.city}&country=${selectedCity.country}`
            );

            const data = res.data.data;
            const timings = data.timings;
            const gregorianDate = data.date.gregorian.date;

            // استخراج اسم اليوم والتاريخ الهجري بالعربية
            const weekdayAr = data.date.hijri.weekday.ar;
            const hijriDate = `${data.date.hijri.day} ${data.date.hijri.month.ar} ${data.date.hijri.year} هـ`;

            setTime({
                Fajr: timings.Fajr,
                Sunrise: timings.Sunrise,
                Dhuhr: timings.Dhuhr,
                Asr: timings.Asr,
                Maghrib: timings.Maghrib,
                Isha: timings.Isha,
                day: gregorianDate,
                hijri: hijriDate,
                weekday: weekdayAr
            });
        } catch (error) {
            console.error("خطأ في جلب مواقيت الصلاة:", error);
        }
    };

    useEffect(() => {
        getData();
    }, [selectedCity, selectedDate]);

    // تحديث العداد التنازلي كل ثانية وتشغيل الأذان عند دخول الوقت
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

            // إذا انتهت صلاة العشاء، تكون الصلاة القادمة هي فجر اليوم التالي
            if (!upcoming) {
                const cleanTime = time.Fajr.split(" ")[0];
                const [hours, minutes] = cleanTime.split(":").map(Number);
                const tomorrowFajr = new Date();
                tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
                tomorrowFajr.setHours(hours, minutes, 0, 0);
                upcoming = { name: "الفجر", date: tomorrowFajr };
            }

            setNextPrayer(upcoming.name);

            const diff = upcoming.date - now;
            const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
            const m = Math.floor((diff / 1000 / 60) % 60);
            const s = Math.floor((diff / 1000) % 60);

            setCountdown(
                `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
            );

            // تشغيل الأذان تلقائياً عند وصول العداد إلى الصفر (باستثناء الشروق)
            if (h === 0 && m === 0 && s === 0 && upcoming.name !== "الشروق" && isAdhanEnabled) {
                adhanAudio.current.play().catch((err) => {
                    console.log("المتصفح يتطلب نقرة على الصفحة لتشغيل الصوت:", err);
                });
            }
        };

        updateCountdown();
        const interval = setInterval(updateCountdown, 1000);
        return () => clearInterval(interval);
    }, [time, isAdhanEnabled]);

    return (
        <div className='main-box'>
            <div className="top-bar">
                <select
                    value={selectedCity.city}
                    onChange={(e) => setSelectedCity(syrianCities.find((city) => city.city === e.target.value))}
                >
                    {syrianCities.map((city) => (
                        <option key={city.city} value={city.city}>
                            {city.nameAr}
                        </option>
                    ))}
                </select>

                <h1>برنامج مواقيت الصلاة</h1>

                <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                />
            </div>

            <h2>مواقيت الصلاة حسب التوقيت المحلي لمدينة {selectedCity.nameAr}</h2>

            {/* شريط المعلومات: التاريخ الهجري والميلادي + العداد التنازلي + أزرار الأذان */}
            <div className="info-bar">
                <div className="date-badge">
                    <span>{time.weekday} | {time.hijri}</span>
                    <span className="gregorian-date">({time.day})</span>
                </div>

                {selectedDate === targetDate && nextPrayer && (
                    <div className="countdown-badge">
                        <span>المتبقي لصلاة <strong>{nextPrayer}</strong>: </span>
                        <span className="timer-digits">{countdown}</span>
                    </div>
                )}

                <div className="adhan-controls" style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <button onClick={toggleAdhan} className="adhan-btn">
                        {isAdhanEnabled ? "🔔 تنبيه الأذان مُفعّل" : "🔕 تنبيه الأذان صامت"}
                    </button>

                    <button onClick={testAdhan} className="adhan-btn">
                        {isPlayingTest ? "⏹️ إيقاف الصوت" : "🔊 تجربة الأذان"}
                    </button>
                </div>
            </div>

            <div className="container">
                <MiniTime name="الفجر" time={time.Fajr} isNext={selectedDate === targetDate && nextPrayer === "الفجر"} />
                <MiniTime name="الشروق" time={time.Sunrise} isNext={selectedDate === targetDate && nextPrayer === "الشروق"} />
                <MiniTime name="الظهر" time={time.Dhuhr} isNext={selectedDate === targetDate && nextPrayer === "الظهر"} />
                <MiniTime name="العصر" time={time.Asr} isNext={selectedDate === targetDate && nextPrayer === "العصر"} />
                <MiniTime name="المغرب" time={time.Maghrib} isNext={selectedDate === targetDate && nextPrayer === "المغرب"} />
                <MiniTime name="العشاء" time={time.Isha} isNext={selectedDate === targetDate && nextPrayer === "العشاء"} />
            </div>
            <Azkar/>
            <Quran/>
        </div>
    );
}

export default Times;