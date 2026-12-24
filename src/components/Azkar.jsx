 import React, { useState, useEffect } from "react";

const defaultAzkarData = {
  morning: [
    {
      id: "m1",
      text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.",
      target: 1,
      virtue: "بداية اليوم بالتوحيد والحمد والشكر لله.",
    },
    {
      id: "m2",
      text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ النُّشُورُ.",
      target: 1,
      virtue: "التوكل على الله في سائر شؤون اليوم.",
    },
    {
      id: "m3",
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ.",
      target: 3,
      virtue: "من أعظم الأذكار أجراً ومضاعفة للحسنات.",
    },
  ],
  evening: [
    {
      id: "e1",
      text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ.",
      target: 1,
      virtue: "بداية المساء بالتوحيد والحمد لله.",
    },
    {
      id: "e2",
      text: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ.",
      target: 1,
      virtue: "الاطمئنان والتوكل على الله عند المساء.",
    },
    {
      id: "e3",
      text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ.",
      target: 3,
      virtue: "حفظٌ من الشرور بإذن الله.",
    },
  ],
  afterPrayer: [
    {
      id: "p1",
      text: "أَسْتَغْفِرُ اللَّهَ",
      target: 3,
      virtue: "كان النبي ﷺ يستغفر ثلاثاً بعد السلام من الصلاة.",
    },
    {
      id: "p2",
      text: "سُبْحَانَ اللَّهِ",
      target: 33,
      virtue: "تُغفر بها الخطايا وإن كانت مثل زبد البحر.",
    },
    {
      id: "p3",
      text: "الْحَمْدُ لِلَّهِ",
      target: 33,
      virtue: "تملأ الميزان يوم القيامة.",
    },
    {
      id: "p4",
      text: "اللَّهُ أَكْبَرُ",
      target: 33,
      virtue: "إتمام التسبيح بعد الصلاة المكتوبة.",
    },
  ],
  tasbeeh: [
    {
      id: "t1",
      text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ.",
      target: 100,
      virtue: "كلمتان خفيفتان على اللسان، ثقيلتان في الميزان.",
    },
    {
      id: "t2",
      text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ.",
      target: 100,
      virtue: "كنزٌ من كنوز الجنة.",
    },
    {
      id: "t3",
      text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ.",
      target: 100,
      virtue: "من صلى عليه صلاة صلى الله عليه بها عشراً.",
    },
  ],
};

const categoryLabels = {
  morning: "أذكار الصباح",
  evening: "أذكار المساء",
  afterPrayer: "بعد الصلاة",
  tasbeeh: "تسبيح عام",
};

const getTodayKey = () => new Date().toISOString().slice(0, 10);

function Azkar() {
  const [azkarMap, setAzkarMap] = useState(() => {
    try {
      const saved = localStorage.getItem("customAzkarMap");
      return saved ? JSON.parse(saved) : defaultAzkarData;
    } catch {
      return defaultAzkarData;
    }
  });

  const [category, setCategory] = useState("morning");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fontSize, setFontSize] = useState(19);

  // حفظ التقدم لكل ذكر بتاريخ اليوم
  const [progress, setProgress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("azkarDailyProgress") || "{}");
      if (saved.date === getTodayKey()) {
        return saved.counts || {};
      }
      return {};
    } catch {
      return {};
    }
  });

  // نموذج إضافة ذكر جديد
  const [showAddForm, setShowAddForm] = useState(false);
  const [newText, setNewText] = useState("");
  const [newTarget, setNewTarget] = useState(33);
  const [newVirtue, setNewVirtue] = useState("");

  useEffect(() => {
    localStorage.setItem("customAzkarMap", JSON.stringify(azkarMap));
  }, [azkarMap]);

  useEffect(() => {
    localStorage.setItem(
      "azkarDailyProgress",
      JSON.stringify({ date: getTodayKey(), counts: progress })
    );
  }, [progress]);
 const currentList = azkarMap[category] || [];
  const safeIndex = currentList.length > 0 ? currentIndex % currentList.length : 0;
  const currentZikr = currentList[safeIndex] || {
    id: "empty",
    text: "لا توجد أذكار في هذا القسم.",
    target: 1,
    virtue: "",
  };

  const zikrKey = `${category}-${currentZikr.id}`;
  const currentCount = progress[zikrKey] || 0;
  const percent = Math.min(100, Math.round((currentCount / (currentZikr.target || 1)) * 100));

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setCurrentIndex(0);
  };

  const handleTasbeeh = () => {
    if (currentZikr.id === "empty") return;
    setProgress((prev) => {
      const nextCount = (prev[zikrKey] || 0) + 1;
      return { ...prev, [zikrKey]: nextCount };
    });

    if (currentCount + 1 === currentZikr.target && currentList.length > 1) {
      setTimeout(() => {
        setCurrentIndex((prev) => (prev + 1) % currentList.length);
      }, 450);
    }
  };

  const handleResetCurrent = () => {
    setProgress((prev) => ({ ...prev, [zikrKey]: 0 }));
  };

  const handleNext = () => {
    if (currentList.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % currentList.length);
  };

  const handlePrev = () => {
    if (currentList.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + currentList.length) % currentList.length);
  };

  const handleAddZikr = (e) => {
    e.preventDefault();
    if (!newText.trim()) return;

    const newItem = {
      id: custom-`${Date.now()}`,
      text: newText.trim(),
      target: Math.max(1, Number(newTarget) || 1),
      virtue: newVirtue.trim(),
      isCustom: true,
    };

    setAzkarMap((prev) => ({
      ...prev,
      [category]: [...(prev[category] || []), newItem],
    }));

    setCurrentIndex(currentList.length);
    setNewText("");
    setNewTarget(33);
    setNewVirtue("");
    setShowAddForm(false);
  };

  const handleDeleteCurrent = () => {
    if (!currentZikr.isCustom) return;
    setAzkarMap((prev) => ({
      ...prev,
      [category]: prev[category].filter((item) => item.id !== currentZikr.id),
    }));
    setCurrentIndex(0);
  };

  const handleRestoreDefaults = () => {
    setAzkarMap(defaultAzkarData);
    setCurrentIndex(0);
  };

  return (
    <div className="azkar-box">
      <div className="azkar-tabs">
        {Object.keys(categoryLabels).map((catKey) => (
          <button
            key={catKey}
            className={`tab-btn ${category === catKey ? "active-tab" : ""}`}
            onClick={() => handleCategoryChange(catKey)}
          >
            {categoryLabels[catKey]}
          </button>
        ))}
      </div>

      <div className="azkar-header">
        <span>
          {categoryLabels[category]} ({currentList.length > 0 ? safeIndex + 1 : 0} /{" "}
          {currentList.length})
        </span>

        <div className="azkar-tools">
          <button
            className="next-zikr-btn"
            onClick={() => setFontSize((s) => Math.max(14, s - 2))}
            title="تصغير الخط"
          >
            A-
          </button>
          <button
            className="next-zikr-btn"
            onClick={() => setFontSize((s) => Math.min(30, s + 2))}
            title="تكبير الخط"
          >
            A+
          </button>
          <span className="azkar-target">
            العد: {currentCount} / {currentZikr.target}
          </span>
        </div>
      </div>

      <div className="progress-container">
        <div className="progress-fill" style={{ width: `${percent}% `}} />
      </div>

      <div className="azkar-text" style={{ fontSize:` ${fontSize}px `}}>
        {currentZikr.text}
      </div>

      {currentZikr.virtue && <div className="azkar-virtue">{currentZikr.virtue}</div>}

      <div className="azkar-controls">
        <button className="next-zikr-btn" onClick={handlePrev}>
          السابق
        </button>

        <button className="tasbeeh-btn" onClick={handleTasbeeh}>
          {currentCount >= currentZikr.target ? "✅ تم — تسبيح إضافي" : "سبّح (+1)"}
        </button>
      <button className="next-zikr-btn" onClick={handleNext}>
          التالي
        </button>

        <button className="next-zikr-btn" onClick={handleResetCurrent}>
          تصفير العداد
        </button>

        <button
          className="next-zikr-btn"
          onClick={() => setShowAddForm((prev) => !prev)}
        >
          {showAddForm ? "إغلاق النموذج" : "+ إضافة ذكر"}
        </button>

        {currentZikr.isCustom && (
          <button className="next-zikr-btn delete-zikr-btn" onClick={handleDeleteCurrent}>
            حذف هذا الذكر
          </button>
        )}
      </div>

      {showAddForm && (
        <form className="add-zikr-form" onSubmit={handleAddZikr}>
          <textarea
            placeholder="اكتب نص الذكر الجديد..."
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            required
          />
          <div className="add-zikr-row">
            <input
              type="number"
              min="1"
              placeholder="العدد"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
            />
            <input
              type="text"
              placeholder="الفضيلة أو الملاحظة (اختياري)"
              value={newVirtue}
              onChange={(e) => setNewVirtue(e.target.value)}
            />
          </div>
          <div className="azkar-controls">
            <button type="submit" className="tasbeeh-btn">
              حفظ في {categoryLabels[category]}
            </button>
            <button
              type="button"
              className="next-zikr-btn"
              onClick={handleRestoreDefaults}
            >
              استعادة الافتراضي
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Azkar;