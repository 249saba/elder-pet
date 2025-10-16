"use client";

import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
  XAxis,
  Tooltip,
} from "recharts";
import { useState, useEffect } from "react";
import { IoIosArrowBack } from "react-icons/io";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { useApiRequest } from "../utils/backendService/backendCall";

const getDaysInMonth = (month: number, year: number) =>
  new Date(year, month + 1, 0).getDate();

const generateMonthlyData = (month: number, year: number) => {
  const days = getDaysInMonth(month, year);
  return Array.from({ length: days }, (_, i) => ({
    day: i + 1,
    moodScore: Math.floor(Math.random() * 10) + 1,
  }));
};

const monthNames = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getFormattedDate = (day: number, month: number, year: number) => {
  const date = new Date(year, month, day);
  const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
  const daySuffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
      ? "nd"
      : day % 10 === 3 && day !== 13
      ? "rd"
      : "th";
  return `${weekday}, ${monthNames[month]} ${day}${daySuffix}`;
};

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const { day } = payload[0].payload;
    const mood = value > 6 ? "😊 Happy" : value > 3 ? "😐 Neutral" : "😢 Sad";
    const moodLabel = value > 6 ? "Happy" : value > 3 ? "Neutral" : "Sad";
    const fullDate = getFormattedDate(day, payload[0].payload.month, payload[0].payload.year);

    return (
      <div className="bg-white rounded-md p-3 shadow text-sm text-[#DB7E2D] font-semibold">
        <div className="flex items-center gap-2">
          <span className="text-lg">{mood.split(" ")[0]}</span>
          <span className="text-[#DB7E2D]">{moodLabel}</span>
        </div>
        <div className="text-gray-500 text-xs mt-1">{fullDate}</div>
      </div>
    );
  }
  return null;
};

export default function WellnessGraph({id}:any) {
  const today = new Date();
  const [month, setMonth] = useState(today.getMonth());
  const [year, setYear] = useState(today.getFullYear());
  const [startIndex, setStartIndex] = useState(0);
  const [visibleDays, setVisibleDays] = useState(10);
  const [isMobile, setIsMobile] = useState(false);
  const {apiRequest}=useApiRequest();

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 640;
      setIsMobile(mobile);
      setVisibleDays(mobile ? 10 : 21);
      setStartIndex(0);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);
useEffect(()=>{},[])
  const handlePrev = () => {
    setStartIndex((prev) => Math.max(prev - visibleDays, 0));
  };

  const handleNext = () => {
    const daysInMonth = getDaysInMonth(month, year);
    setStartIndex((prev) =>
      Math.min(prev + visibleDays, daysInMonth - visibleDays)
    );
  };

  const data = generateMonthlyData(month, year).map((entry) => ({
    ...entry,
    month,
    year,
  }));

  const displayedData = data.slice(startIndex, startIndex + visibleDays);

  return (
    <div className="bg-[#FFFFFF] p-4 sm:mt-5 md:mt-10 shadow-[0_0_16.22px_0_rgba(0,0,0,0.08)]">
      <div className="text-center text-[#DB7F2D] font-extrabold text-lg">
        Wellness Graph
      </div>

      <div className="flex items-center justify-between my-2 gap-4">
        <button onClick={handlePrev} disabled={startIndex === 0}>
          <IoIosArrowBack
            className={`cursor-pointer text-2xl ${
              startIndex === 0 ? "opacity-30" : "opacity-70"
            }`}
          />
        </button>
        <h2 className="text-lg font-extrabold text-[#000000]">
          {monthNames[month]} {year}
        </h2>
        <button
          onClick={handleNext}
          disabled={startIndex + visibleDays >= getDaysInMonth(month, year)}
        >
          <MdOutlineKeyboardArrowRight
            className={`cursor-pointer text-3xl ${
              startIndex + visibleDays >= getDaysInMonth(month, year)
                ? "opacity-30"
                : "opacity-70"
            }`}
          />
        </button>
      </div>

      <ResponsiveContainer width="100%" height={250}>
        <ComposedChart data={displayedData}>
          <XAxis
            dataKey="day"
            interval={0}
            tick={{ fontSize: 16, fontWeight: 500, fill: "#000000" }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="moodScore"
            barSize={20}
            radius={[4, 4, 0, 0]}
            fill="rgba(219,126,45,0.2)"
            activeBar={{ fill: "#DB7E2D" }}
          />
          <Line
            type="monotone"
            dataKey="moodScore"
            stroke="#DB7E2D"
            strokeWidth={4.49}
            dot={{
              r: 4,
              stroke: "#fff",
              fill: "#fff",
              strokeWidth: 2,
            }}
            activeDot={{
              r: 6,
              fill: "#DB7E2D",
              stroke: "white",
              strokeWidth: 2,
            }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
