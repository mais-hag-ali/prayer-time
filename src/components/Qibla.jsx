import React, { useState, useEffect, useMemo } from "react";

const KAABA_LAT = 21.422487;
const KAABA_LON = 39.826206;

const toRad = (deg) => (deg * Math.PI) / 180;
const toDeg = (rad) => (rad * 180) / Math.PI;

function calculateQiblaBearing(lat, lon) {
  const lat1 = toRad(lat);
  const lat2 = toRad(KAABA_LAT);
  const dLon = toRad(KAABA_LON - lon);

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function Qibla() {
  const [coords, setCoords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("qiblaCoords") || "null");
      return saved || { lat: 36.21, lon: 36.77, label: "إدلب / ريفها (افتراضي)" };
    } catch {
      return { lat: 36.21, lon: 36.77, label: "إدلب / ريفها (افتراضي)" };
    }
  });

  const [heading, setHeading] = useState(null);
  const [status, setStatus] = useState("");
  const [needsIosPermission, setNeedsIosPermission] = useState(false);

  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.lat, coords.lon),
    [coords.lat, coords.lon]
  );

  const requestGPS = () => {
    if (!navigator.geolocation) {
      setStatus("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      return;
    }

    setStatus("جاري تحديد موقعك...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextCoords = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: "موقعي الحالي (GPS)",
        };
        setCoords(nextCoords);
        try {
          localStorage.setItem("qiblaCoords", JSON.stringify(nextCoords));
        } catch {}
        setStatus("تم تحديث الموقع بنجاح.");
      },
      () => {
        setStatus("تعذّر الوصول لـ GPS. يتم استخدام الموقع المحفوظ.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  useEffect(() => {
    const handleOrientation = (e) => {
      if (typeof e.webkitCompassHeading === "number") {
        setHeading(e.webkitCompassHeading);
      } else if (e.absolute && typeof e.alpha === "number") {
        setHeading((360 - e.alpha) % 360);
      }
    };

    if (
      typeof DeviceOrientationEvent !== "undefined" &&
      typeof DeviceOrientationEvent.requestPermission === "function"
    ) {
      setNeedsIosPermission(true);
    } else if (typeof window !== "undefined") {
      window.addEventListener("deviceorientationabsolute", handleOrientation, true);
      window.addEventListener("deviceorientation", handleOrientation, true);
    }

    return () => {
      window.removeEventListener("deviceorientationabsolute", handleOrientation, true);
      window.removeEventListener("deviceorientation", handleOrientation, true);
    };
  }, []);

  const enableIosCompass = async () => {
    try {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res === "granted") {
        setNeedsIosPermission(false);
        const onIosOrient = (e) => {
          if (typeof e.webkitCompassHeading === "number") {
            setHeading(e.webkitCompassHeading);
          }
        };
        window.addEventListener("deviceorientation", onIosOrient, true);
      } else {
        setStatus("تم رفض إذن حساس البوصلة.");
      }
    } catch {
      setStatus("تعذّر تفعيل البوصلة على هذا الجهاز.");
    }
  };

  const arrowRotation =
    heading !== null ? (qiblaBearing - heading + 360) % 360 : qiblaBearing;

  return (
    <div className="qibla-box">
      <div className="qibla-header">
        <h3>اتجاه القبلة</h3>
        <span className="qibla-bearing">
          {Math.round(qiblaBearing)}° عن الشمال
        </span>
      </div>

      <p className="qibla-location">الموقع: {coords.label}</p>

      <div className="compass-ring">
     <div className="compass-n">N</div>
        <div
          className="qibla-needle"
          style={{ transform: `rotate(${arrowRotation}deg)` }}
          title="اتجاه القبلة"
        >
          <span className="qibla-kaaba-icon">🕋</span>
        </div>
      </div>

      <div className="qibla-actions">
        <button type="button" className="tasbeeh-btn" onClick={requestGPS}>
          تحديث موقعي (GPS)
        </button>

        {needsIosPermission && (
          <button
            type="button"
            className="next-zikr-btn"
            onClick={enableIosCompass}
          >
            تفعيل حساس البوصلة
          </button>
        )}
      </div>

      <p className="qibla-hint">
        {heading !== null
          ? "البوصلة الحية مفعّلة — وجّه هاتفك حتى يشير الرمز للأعلى."
          : "على أجهزة الكمبيوتر يظهر الاتجاه الثابت بالنسبة للشمال (N)."}
      </p>

      {status && <div className="qibla-status">{status}</div>}
    </div>
  );
}

export default Qibla;