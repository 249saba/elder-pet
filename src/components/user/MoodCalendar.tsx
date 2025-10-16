"use client";

import { useEffect, useState } from "react";
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
} from "date-fns";
import clsx from "clsx";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { IoIosArrowBack } from "react-icons/io";
import { useRouter } from "next/navigation";
import { useApiRequest } from "../utils/backendService/backendCall";
import { handleToastMessage } from "../toastify";

const moodIcons: Record<string, string> = {
  happy: "/happycalender.svg",
  sad: "/sadcalender.svg",
};

export default function MoodCalendar({ id }: { id: string }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [moodData, setMoodData] = useState<Record<string, { mood: "happy" | "sad"; logId: string | null }>>({});
  const router = useRouter();
  const { apiRequest } = useApiRequest();

 useEffect(() => {
  const start = format(startOfMonth(currentMonth), "yyyy-MM-dd");
  apiRequest(`pet/getCalenderData/${id}?date=${start}`, "GET")
    .then(async ({ ok, data }) => {
      if (!ok) {
        handleToastMessage("error", "failed to load calender data");
        return;
      }

      const moods: Record<string, { mood: "happy" | "sad"; logId: string | null }> = {};

      Object.values(data).forEach((month: any) => {
        Object.values(month).forEach((entries: any) => {
          (entries as any[]).forEach((entry) => {
            if (entry.date) {
              const dayKey = entry.date.split("T")[0];
              moods[dayKey] = {
                mood: entry?.health === 1 ? "happy" : "sad",
                logId: entry?._id ?? null, 
              };
            }
          });
        });
      });

      setMoodData(moods);
    })
    .catch(() => {
      handleToastMessage("error", "failed to load calender data");
    });
}, [currentMonth, id]);


  const renderDays = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

    const days = [];
    let day = startDate;

    while (day <= endDate) {
      const formattedDate = format(day, "d");
      const dayKey = format(day, "yyyy-MM-dd");
      const cloneDay = day;
      const isCurrentMonth = isSameMonth(day, currentMonth);
      const isToday = isSameDay(day, new Date());

      const mood = isCurrentMonth ? moodData[dayKey] : null;

      days.push(
        <div
          key={day.toString()}
          className={clsx(
            "flex flex-col items-center justify-center w-full h-[60px] text-xs cursor-pointer",
            !isCurrentMonth ? "text-gray-400" : "text-[#666666] font-semibold"
          )}
          onClick={() => isCurrentMonth && setSelectedDate(cloneDay)}
        >
          {isCurrentMonth && mood ? (
            <img
              src={moodIcons[mood?.mood]}
              // alt={mood}
              className="w-8 h-8 mb-1"
              onClick={() => {
                router.push(
                  `/user/wellness/${mood?.mood}?id=${id}&date=${format(
                    cloneDay,
                    "yyyy-MM-dd"
                  )}`
                );
              }}
            />
          ) : (
            <button
              className="text-xl border-[#00000029] cursor-pointer border-[2.05px] h-8 w-8 rounded-full flex items-center justify-center mb-1 text-[#000000] hover:text-orange-500"
              onClick={(e) => {
                e.stopPropagation();
               router.push(`/user/pet/pet-details/${id}/pet-log?date=${format(
                    cloneDay,
                    "yyyy-MM-dd"
                  )}`);
              }}
            >
              +
            </button>
          )}

          <div
            className={clsx(
              "w-5 h-5 rounded-full flex items-center justify-center text-[11px]",
              isToday ? "bg-orange-500 text-white" : ""
            )}
          >
            {formattedDate}
          </div>
        </div>
      );

      day = addDays(day, 1);
    }

    return days;
  };

  return (
    <div className="bg-[#FFFFFF] sm:p-2 md:p-4 shadow-[0_0_24.61px_0_rgba(0,0,0,0.08)]">
      <div className="flex md:px-10 justify-between items-center mb-2">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          <IoIosArrowBack className="cursor-pointer text-2xl opacity-50" />
        </button>
        <h2 className="font-extrabold text-center">
          {format(currentMonth, "MMMM yyyy")}
        </h2>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          <MdOutlineKeyboardArrowRight className="cursor-pointer text-3xl " />
        </button>
      </div>

      <div className="grid grid-cols-7 text-center font-bold text-base mt-5 mb-2">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-y-2">{renderDays()}</div>
    </div>
  );
}
