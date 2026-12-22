import { useState } from "react";

const azkarData = {
  morning: [
    { text: "أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", target: 1 },
    { text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ", target: 1 },
    { text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ ﷺ نَبِيًّا", target: 3 },
    { text: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", target: 3 },
    { text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ", target: 1 },
  ],
  evening: [
    { text: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ", target: 1 },
    { text: "اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ", target: 1 },
    { text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", target: 3 },
    { text: "اللَّهُمَّ عَافِنِي فِي بَدَنِي، اللَّهُمَّ عَافِنِي فِي سَمْعِي، اللَّهُمَّ عَافِنِي فِي بَصَرِي", target: 3 },
    { text: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", target: 7 },
  ],
  tasbeeh: [
    { text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ ، سُبْحَانَ اللَّهِ الْعَظِيمِ", target: 100 },
    { text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ", target: 100 },
    { text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 10 },
    { text: "سُبْحَانَ اللَّهِ ، وَالْحَمْدُ لِلَّهِ ، وَلَا إِلَهَ إِلَّا اللَّهُ ، وَاللَّهُ أَكْبَرُ", target: 33 },
    { text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ", target: 33 },
  ],
};

export default function Azkar() {
  const [category, setCategory] = useState("morning");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [count, setCount] = useState(0);

  const currentList = azkarData[category];
  const currentZikr = currentList[currentIndex];

  const handleCategoryChange = (newCategory) => {
    setCategory(newCategory);
    setCurrentIndex(0);
    setCount(0);
  };

  const handleTasbeeh = () => {
    if (count + 1 >= currentZikr.target) {
      handleNextZikr();
    } else {
      setCount(count + 1);
    }
  };

  const handleNextZikr = () => {
    setCount(0);
    setCurrentIndex((prevIndex) => (prevIndex + 1) % currentList.length);
  };

  return (
    <div className="azkar-box">
      <div className="azkar-tabs">
        <button
          className={category === "morning" ? "tab-btn active-tab" : "tab-btn"}
          onClick={() => handleCategoryChange("morning")}
        >
          ☀️ أذكار الصباح
        </button>
        <button
          className={category === "evening" ? "tab-btn active-tab" : "tab-btn"}
          onClick={() => handleCategoryChange("evening")}
        >
          🌙 أذكار المساء
        </button>
        <button
          className={category === "tasbeeh" ? "tab-btn active-tab" : "tab-btn"}
          onClick={() => handleCategoryChange("tasbeeh")}
        >
          📿 تسبيح
        </button>
      </div>

      <div className="azkar-header">
        <span>
          الذكر {currentIndex + 1} من {currentList.length}
        </span>
        <span className="azkar-target">التكرار: {currentZikr.target}</span>
      </div>

      <p className="azkar-text">{currentZikr.text}</p>

      <div className="azkar-controls">
        <button className="tasbeeh-btn" onClick={handleTasbeeh}>
          اقرأ / سبّح ({count} / {currentZikr.target})
        </button>

        <button className="next-zikr-btn" onClick={handleNextZikr}>
          التالي ↻
        </button>
      </div>
    </div>
  );
}