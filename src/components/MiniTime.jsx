import React from "react";

function MiniTime({ name, time, isNext }) {
  const formatTime = (timeStr) => {
    if (!timeStr || !timeStr.includes(":")) {
      return { formatted: timeStr, period: "" };
    }

    const cleanTime = timeStr.split(" ")[0];
    let [hours, minutes] = cleanTime.split(":").map(Number);

    const period = hours >= 12 ? "مساءً" : "صباحاً";
    hours = hours % 12 || 12;

    const formattedHours = String(hours).padStart(2, "0");
    const formattedMinutes = String(minutes).padStart(2, "0");

    return {
      formatted: `${formattedHours}:${formattedMinutes}`,
      period: period,
    };
  };

  const { formatted, period } = formatTime(time);

  return (
    <div className={`mini-time ${isNext ? "next-prayer" : ""}`}>
      <div className="inner-name">{name}</div>

      <div className="clock">
        <span>{formatted}</span>
        <span>{period}</span>
      </div>
    </div>
  );
}

export default MiniTime;