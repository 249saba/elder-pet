"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { HiBriefcase } from "react-icons/hi";
import { TbClockHour3Filled } from "react-icons/tb";
import { useApiRequest } from "../utils/backendService/backendCall";

type BookingCounts = {
  AllBooking: number;
  ActiveBooking: number;
  CompletedBooking: number;
  InCompletedBooking: number;
};

function Dashboard() {
  const { apiRequest } = useApiRequest();
  const [counts, setCounts] = useState<BookingCounts>({
    AllBooking: 0,
    ActiveBooking: 0,
    CompletedBooking: 0,
    InCompletedBooking: 0,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let alive = true;

    const toNumber = (data: any) =>
      typeof data === "number"
        ? data
        : typeof data?.count === "number"
        ? data.count
        : Number(data) || 0;

    (async () => {
      setLoading(true);
      try {
        const [
          allRes,
          activeRes,
          completedRes,
          incompletedRes,
        ] = await Promise.all([
          apiRequest("booking/get-all-bookings-count", "GET"),
          apiRequest("booking/get-all-active-bookings-count", "GET"),
          apiRequest("booking/get-all-completed-bookings-count", "GET"),
          apiRequest("booking/get-all-incompleted-bookings-count", "GET"),
        ]);

        if (!alive) return;

        setCounts({
          AllBooking: allRes.ok && !allRes.data?.error ? toNumber(allRes.data) : 0,
          ActiveBooking:
            activeRes.ok && !activeRes.data?.error ? toNumber(activeRes.data) : 0,
          CompletedBooking:
            completedRes.ok && !completedRes.data?.error
              ? toNumber(completedRes.data)
              : 0,
          InCompletedBooking:
            incompletedRes.ok && !incompletedRes.data?.error
              ? toNumber(incompletedRes.data)
              : 0,
        });
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-2 sm:gap-5 md:gap-10">
      <div className="flex flex-col sm:gap-5 md:gap-10 p-5 bg-[#FFFFFF] rounded-[29px] shadow-[0_0_17px_0_rgba(0,0,0,0.08)]">
        <p className="text-[#424242] md:font-normal sm:font-semibold md:text-lg sm:text-sm">
          All Bookings
        </p>
        <div className="flex items-center justify-between md:px-7">
          <p className="text-[#212121] sm:font-bold sm:text-xl md:font-extrabold md:text-2xl">
            {loading ? "…" : counts.AllBooking}
          </p>
          <div className="bg-[#F8E7D7] sm:w-8 sm:h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center">
            <HiBriefcase className="text-[#DB7F2D] sm:w-[20px] md:w-[30px]" />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:gap-5 md:gap-10 p-5 bg-[#FFFFFF] rounded-[29px] shadow-[0_0_17px_0_rgba(0,0,0,0.08)]">
        <p className="text-[#424242] md:font-normal sm:font-semibold md:text-lg sm:text-sm">
          Active Bookings
        </p>
        <div className="flex items-center justify-between md:px-7">
          <p className="text-[#212121] sm:font-bold sm:text-xl md:font-extrabold md:text-2xl">
            {loading ? "…" : counts.ActiveBooking}
          </p>
          <div className="bg-[#4AAF57]/15 sm:w-8 sm:h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center">
            <TbClockHour3Filled className="text-[#4AAF57] sm:w-[20px] md:w-[30px]" />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:gap-5 md:gap-10 p-5 bg-[#FFFFFF] rounded-[29px] shadow-[0_0_17px_0_rgba(0,0,0,0.08)]">
        <p className="text-[#424242] md:font-normal sm:font-semibold md:text-lg sm:text-sm">
          Completed
        </p>
        <div className="flex items-center justify-between md:px-7">
          <p className="text-[#212121] sm:font-bold sm:text-xl md:font-extrabold md:text-2xl">
            {loading ? "…" : counts.CompletedBooking}
          </p>
          <div className="bg-[#1564BF]/15 sm:w-8 sm:h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center">
            <Image
              src="/AlertsStatus.svg"
              height={25}
              width={25}
              alt="alert"
              className="sm:w-[20px] md:w-[25px]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:gap-5 md:gap-10 p-5 bg-[#FFFFFF] rounded-[29px] shadow-[0_0_17px_0_rgba(0,0,0,0.08)]">
        <p className="text-[#424242] md:font-normal sm:font-semibold md:text-lg sm:text-sm">
          Incompleted
        </p>
        <div className="flex items-center justify-between md:px-7">
          <p className="text-[#212121] sm:font-bold sm:text-xl md:font-extrabold md:text-2xl">
            {loading ? "…" : counts.InCompletedBooking}
          </p>
          <div className="bg-[#FF2121]/15 sm:w-8 sm:h-8 md:w-12 md:h-12 rounded-full flex items-center justify-center">
            <Image
              src="/AlertsStatusError.svg"
              height={25}
              width={25}
              alt="alert"
              className="sm:w-[20px] md:w-[30px]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
