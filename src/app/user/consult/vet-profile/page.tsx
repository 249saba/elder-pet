"use client";

import React, { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { differenceInMinutes } from "date-fns";
import { IoCalendarClearSharp } from "react-icons/io5";
import { AiFillInfoCircle, AiFillClockCircle } from "react-icons/ai";
import { useRouter, useSearchParams } from "next/navigation";
import { format } from "date-fns";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { useAppSelector } from "../../../../../redux/store";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { handleToastMessage } from "@/components/toastify";
import { json } from "stream/consumers";
import { useDispatch } from "react-redux";
import { setUserInfo } from "../../../../../redux/slices/authSlice";
import DotSpinnerSVG from "@/components/other/DotSpinner";

const AppointmentPage = () => {
  const [startTime, setStartTime] = useState<Date | null>(null);
  const [endTime, setEndTime] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const searchParams = useSearchParams();
  const vetID = searchParams.get("vetID") || "unknown";
  const [selected, setSelected] = useState<any>(new Date());
  const [consultData, setConsultData] = useState<any>();
  const { petInfo } = useAppSelector((state) => state.pet);
  const [petData, setPetData] = useState<any>();
  const [open, setOpen] = useState(false);
  const { apiRequest } = useApiRequest();
  const [timeSlots, setTimeSlot] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    apiRequest(`users/veternia-profile-by-id/${vetID}`, "GET").then(
      async ({ ok, data }) => {
        // const data = await res.json();
        if (ok && !data.error) setConsultData(data);
      }
    );
    apiRequest(`pet/${petInfo?.id}`, "GET").then(async ({ ok, data }) => {
      // const data = await res.json();
      if (ok && !data.error) setPetData(data);
    });
  }, []);

  useEffect(() => {
    apiRequest(
      `users/available-slots?date=${format(
        selected,
        "yyyy-MM-dd"
      )}&veterniaId=${vetID}`,
      "GET"
    ).then(async ({ ok, data }) => {
      // const data = await res.json();
      if (ok && !data.error) setTimeSlot(data?.availableSlots || []);
    });
  }, [selected]);

  const duration = useMemo(() => {
    if (!startTime || !endTime) return null;
    const diff = (endTime.getTime() - startTime.getTime()) / (1000 * 60);
    return diff > 0 ? diff : null;
  }, [startTime, endTime]);

  const handleChange = async (date: Date | null) => {
    setSelected(date);
    setOpen(false);
    setStartTime(null);
    setEndTime(null);
    setError("");
  };

  const handleAppointment = () => {
    setIsLoading(true);
    if (!startTime || !endTime) {
      setError("Please select both start and end time");
      setIsLoading(false);
      return;
    }
    if (!duration) {
      setError("End time must be later than start time");
      setIsLoading(false);
      return;
    }

    const parsedDuration = Number(duration);
    if (parsedDuration <= 14) {
      handleToastMessage(
        "error",
        "Appointment duration must be at least 15 mins"
      );
      setIsLoading(false);
      return;
    }
    if (!isNaN(parsedDuration)) {
    

      const parsedDuration = Number(duration);
      if (!isNaN(parsedDuration)) {
     


      

        const obj = {
          veterniaId: vetID,
          petId: petInfo?.id,
          date: format(selected, "yyyy-MM-dd"),
          startTime: format(new Date(startTime), "HH:mm"),
          endTime: format(new Date(endTime), "HH:mm"),
        
        };

        try {
          apiRequest(`booking/preview`,"POST",JSON.stringify(obj),    { "Content-Type": "application/json" })
            .then(async ({ ok, data }) => {
             

              if (ok && !data.error) {
                

                if (data?.preview?.pricing?.amountToCharge > 0) {
                  router.push(
                    `/user/payment?vetID=${vetID}&petID=${
                      petInfo?.id
                    }&Date=${format(selected, "yyyy-MM-dd")}&endTime=${format(
                      new Date(endTime),
                      "HH:mm"
                    )}&time=${format(
                      new Date(startTime),
                      "HH:mm"
                    )}&duration=${(() => {
                      const hours = Math.floor(duration / 60);
                      const minutes = Math.round(duration % 60);
                      if (hours && minutes) return `${hours} hr ${minutes} min`;
                      if (hours) return `${hours} hr`;
                      return `${minutes} min`;
                    })()
                  }&charges=${data?.preview?.pricing?.amountToCharge}`
                  );
                } else {
                  router.push(
                    `/user/appointment-summary?vetID=${vetID}&petID=${
                      petInfo?.id
                    }&Date=${format(selected, "yyyy-MM-dd")}&endTime=${format(
                      new Date(endTime),
                      "HH:mm"
                    )}&time=${format(
                      new Date(startTime),
                      "HH:mm"
                    )}&duration=${(() => {
                      const hours = Math.floor(duration / 60);
                      const minutes = Math.round(duration % 60);
                      if (hours && minutes) return `${hours} hr ${minutes} min`;
                      if (hours) return `${hours} hr`;
                      return `${minutes} min`;
                    })()}&charges=0`
                  );
                }
                 setIsLoading(false);
              } else {
                handleToastMessage(
                  "success",
                  data?.message || "Something went wrong"
                );
              }
            })
            .catch((error: any) => {
               setIsLoading(false);
              handleToastMessage("error", error?.message);
            });
        } catch (error: any) {
           setIsLoading(false);
          handleToastMessage("error", "Something went wrong");
        }
      }
    }

    // else {
    //   setError("Invalid duration value");
    // }
  };

  const fallbackMin = new Date();
  fallbackMin.setHours(0, 0, 0, 0);

  const fallbackMax = new Date();
  fallbackMax.setHours(23, 59, 59, 999);

  return (
    <div className="w-full md:p-6 bg-white rounded-xl shadow-lg overflow-hidden">
      <Image
        src={
          consultData?.profilePicUrl
            ? consultData?.profilePicUrl
            : "/vet-banner.svg"
        }
        alt="Doctor with Pet"
        width={512}
        height={240}
        priority
        className="w-full sm:hidden lg:block h-75 object-cover"
      />
      <img
        src={
          consultData?.profilePicUrl
            ? consultData?.profilePicUrl
            : "/consultprofilemobile.svg"
        }
        alt="Vet Banner"
        className="w-full sm:block lg:hidden"
      />

      <div className="py-4 md:py-2">
        {/* Vet Info */}
        <div className="flex sm:p-4 md:p-0 sm:flex-col md:flex-row md:items-center justify-between">
          <h2 className="sm:text-xl md:text-lg font-extrabold text-[#212121]">
            {consultData?.userName}
          </h2>
          <p className="sm:text-base md:text-sm sm:font-medium md:font-bold text-[#424242]">
            {consultData?.Specialization} | {consultData?.hospital}
          </p>
        </div>

        {/* Date Picker */}
        <div className="mt-6 sm:px-4 md:p-0 relative">
          <p className="font-bold text-lg text-[#212121]">Select Date</p>
          <div
            onClick={() => setOpen(!open)}
            className="flex cursor-pointer items-center justify-center gap-2 text-white bg-[#DB7E2D] py-1 rounded-md mt-2"
          >
            <IoCalendarClearSharp size={18} />
            <p className="font-bold text-lg">
              {selected ? format(selected, "dd MMMM, yyyy") : "Select Date"}
            </p>
          </div>
          {open && (
            <div className="absolute z-50 right-2 top-10">
              <DatePicker selected={selected} onChange={handleChange} inline />
            </div>
          )}
        </div>

        <div className="mt-6 sm:px-4 md:p-0">
          <p className="text-lg font-extrabold text-[#212121] mb-2">
            Available Slots
          </p>
          <div className="flex items-center  flex-wrap gap-5">
            {timeSlots?.length > 0 ? (
              timeSlots.map((slot: any, index: number) => {
                const start = new Date(slot.start);
                const end = new Date(slot.end);
                return (
                  <span
                    key={index}
                    className="px-4 py-2 rounded-[29.2px] border transition-colors  bg-[#DB7E2D] text-white"
                  >
                    {format(start, "hh:mm a")}
                  </span>
                );
              })
            ) : (
              <p className="text-sm text-gray-500">No slots available</p>
            )}
          </div>
        </div>

        {/* Time Selection (Independent) */}
        <div className="mt-6 sm:px-4 md:p-0">
          {/* <p className="md:text-sm sm:text-base sm:font-bold md:font-semibold text-[#212121] mb-2">
            Select Your Preferred Time
          </p> */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Start Time */}
            <div className="relative">
              <AiFillClockCircle className="absolute left-3 top-2.5 text-[#9E9E9E] text-lg" />
              <DatePicker
                selected={startTime}
                onChange={(date) => {
                  setStartTime(date);
                  setError("");
                }}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={1}
                timeCaption="Start"
                dateFormat="h:mm aa"
                className="appearance-none pl-9 pr-3 font-bold w-full bg-[#F3F3F3] rounded-[15.2px] py-2 text-sm"
                placeholderText="Start Time"
              />
            </div>

            {/* End Time */}
            <div className="relative">
              <AiFillClockCircle className="absolute left-3 top-2.5 text-[#9E9E9E] text-lg" />
              <DatePicker
                selected={endTime}
                onChange={(date) => {
                  setEndTime(date);
                  setError("");
                }}
                showTimeSelect
                showTimeSelectOnly
                timeIntervals={1}
                timeCaption="End"
                dateFormat="h:mm aa"
                minTime={startTime || fallbackMin}
                maxTime={fallbackMax}
                className="appearance-none text-black pl-9 pr-3 font-bold w-full bg-[#F3F3F3] rounded-[15.2px] py-2 text-sm"
                placeholderText="End Time"
              />
            </div>

            <div
              className={`bg-[#F3F3F3] px-4 w-full rounded-[15.2px] py-2 text-sm flex items-center justify-between ${
                duration ? "text-[#424242]" : "text-[#9E9E9E]"
              }`}
            >
              <span>Selected Duration?</span>

              <p className="text-black">
                {duration
                  ? (() => {
                      const hours = Math.floor(duration / 60);
                      const minutes = Math.round(duration % 60);
                      if (hours && minutes) return `${hours} hr ${minutes} min`;
                      if (hours) return `${hours} hr`;
                      return `${minutes} min`;
                    })()
                  : "--"}
              </p>
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>

        <div className="mt-8 bg-[#FFE0E0] text-[#FF2121] h-[50px] px-3 py-2 text-sm flex items-center">
          <AiFillInfoCircle className="w-6 h-6 mr-1" />
          It is to inform you that only 15 minutes consultation is free!
        </div>

        {/* Submit */}
        <button
          className={`mt-8 sm:mx-4 ${
            isLoading ? "cursor-not-allowed " : "cursor-pointer"
          } md:mx-0  sm:w-[90%] md:w-full flex items-center justify-center bg-[#DB7F2D] hover:bg-[#c76e22] text-white text-base font-extrabold py-2 rounded-[10px] ${
            duration ? "opacity-100" : duration ? "opacity-30" : "opacity-50"
          }`}
          onClick={handleAppointment}
        >
          {isLoading ? (
            <DotSpinnerSVG className="#ffffff" />
          ) : (
            "Book an Appointment"
          )}
        </button>
      </div>
    </div>
  );
};

export default AppointmentPage;
