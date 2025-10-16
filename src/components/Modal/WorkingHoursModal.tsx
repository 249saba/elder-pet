"use client";
import React, { useState } from "react";
import { FaRegClock } from "react-icons/fa";

const initialDays = [
  { name: "Sunday", open: false, from: "", to: "" },
  { name: "Monday", open: true, from: "", to: "" },
  { name: "Tuesday", open: true, from: "", to: "" },
  { name: "Wednesday", open: true, from: "", to: "" },
  { name: "Thursday", open: true, from: "", to: "" },
  { name: "Friday", open: true, from: "", to: "" },
  { name: "Saturday", open: true, from: "", to: "" },
];

export default function WorkingHoursModal({
  onClose,
  onSave,
  roleValue,
  availability,
}: {
  onClose: () => void;
  onSave: (workingHours: any) => void;
  availability?: any;
  roleValue: any;
}) {
  const updateinitialDays = [
    {
      name: "Sunday",
      open: availability?.sunday?.available,
      from: availability?.sunday?.start,
      to: availability?.sunday?.end,
    },
    {
      name: "Monday",
      open: availability?.monday?.available,
      from: availability?.monday?.start,
      to: availability?.monday?.end,
    },
    {
      name: "Tuesday",
      open: availability?.tuesday?.available,
      from: availability?.tuesday?.start,
      to: availability?.tuesday?.end,
    },
    {
      name: "Wednesday",
      open: availability?.wednesday?.available,
      from: availability?.wednesday?.start,
      to: availability?.wednesday?.end,
    },
    {
      name: "Thursday",
      open: availability?.thursday?.available,
      from: availability?.thursday?.start,
      to: availability?.thursday?.end,
    },
    {
      name: "Friday",
      open: availability?.friday?.available,
      from: availability?.friday?.start,
      to: availability?.friday?.end,
    },
    {
      name: "Saturday",
      open: availability?.saturday?.available,
      from: availability?.saturday?.start,
      to: availability?.saturday?.end,
    },
  ];

  const [days, setDays] = useState(
    updateinitialDays
  );
  const [error, setError] = useState("");

  const toggleDay = (index: number) => {
    const updatedDays = [...days];
    updatedDays[index].open = !updatedDays[index].open;
    if (!updatedDays[index].open) {
      updatedDays[index].from = "";
      updatedDays[index].to = "";
    }
    setDays(updatedDays);
  };

  const handleTimeChange = (
    index: number,
    field: "from" | "to",
    value: string
  ) => {
    const updatedDays = [...days];
    updatedDays[index][field] = value;
    setDays(updatedDays);
  };

  const handleSave = () => {
    for (const day of days) {
      if (day.open && (!day.from || !day.to)) {
        setError(`Please select start and end time for ${day.name}`);
        return;
      }
    }
    setError("");

    const formatted: any = {};
    days.forEach((day) => {
      formatted[day.name.toLowerCase()] = {
        available: day.open,
        start: day.from,
        end: day.to,
      };
    });

    onSave(formatted);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl sm:p-4 lg:p-6 w-[450px] max-h-[90vh] overflow-y-auto shadow-lg">
        <h2 className="text-lg font-semibold text-[#212121]">
          Set Working Hours
        </h2>
        <p className="text-sm text-gray-400 mt-2 mb-4">
          Set your working hour’s for
        </p>

        {days.map((day, i) => (
          <div key={i} className="flex items-center justify-between mb-4">
            <span className="w-24 text-[#212121] font-medium">{day.name}</span>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center cursor-pointer relative">
                <input
                  type="checkbox"
                  checked={day?.open}
                  onChange={() => toggleDay(i)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5 bg-[#333333] rounded-full peer peer-checked:bg-[#DB7E2D] after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
              </label>
              <span
                className={`text-sm ${
                  day.open ? "text-[#212121]" : "text-gray-400"
                }`}
              >
                {day.open ? "Open" : "Closed"}
              </span>
            </div>

            {day.open && (
              <div className="flex gap-2 items-center sm:ml-4 md:ml-2">
                {/* From time */}
                <div className="relative">
                  <input
                    type="time"
                    value={day.from}
                    onClick={(e) =>
                      (e.currentTarget as HTMLInputElement).showPicker?.()
                    }
                    onChange={(e) =>
                      handleTimeChange(i, "from", e.target.value)
                    }
                    className="px-1 py-1 text-sm w-[86px] border border-[#333333] rounded-md text-[#212121]"
                  />
                </div>

                <span>-</span>

                {/* To time */}
                <div className="relative">
                  <input
                    type="time"
                    value={day.to}
                     onClick={(e) =>
                      (e.currentTarget as HTMLInputElement).showPicker?.()
                    }
                    onChange={(e) => handleTimeChange(i, "to", e.target.value)}
                    className="time-input px-1 py-1 text-sm w-[86px] border border-[#333333]  rounded-md text-[#212121] "
                  />
                  {/* <FaRegClock
                    className="absolute right-2 top-2.5 text-gray-500 cursor-pointer"
                    onClick={(e) =>
                      (
                        e.currentTarget
                          .previousElementSibling as HTMLInputElement
                      )?.showPicker?.()
                    }
                  /> */}
                </div>
              </div>
            )}
          </div>
        ))}

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <button
          onClick={handleSave}
          className="w-full mt-3 cursor-pointer bg-[#DB7E2D] text-white py-2 rounded-lg text-center font-semibold hover:bg-[#c66c24]"
        >
          Save
        </button>
      </div>
    </div>
  );
}
