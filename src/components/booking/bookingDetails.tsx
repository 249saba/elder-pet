"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { FaAngleRight } from "react-icons/fa6";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { useApiRequest } from "../utils/backendService/backendCall";
import DotSpinnerSVG from "../other/DotSpinner";
import { useAppSelector } from "../../../redux/store";
export default function BookingDetails() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [open, setOpen] = useState(false);
   const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  const searchParams = useSearchParams();
  const roleValue = searchParams.get("type");
  const [petData, setPetData] = useState<any>({});
  const { apiRequest } = useApiRequest();
  const vetName = searchParams.get("vetName") || "";
  const vetId = searchParams.get("vetId") || "";
  const StartDate = searchParams.get("Date") || "";
  const time = searchParams.get("time") || "";
    const notes = searchParams.get("notes") || "";
  const duration = searchParams.get("duration") || "";
    const bookingId = searchParams.get("bookingId") || "";
  const totalPayment = searchParams.get("totalPayment") || "";
  const vetImage = searchParams.get("vetImage") || "";
 
  const router = useRouter();
  const { id, status } = params;
  useEffect(() => {
    apiRequest(`pet/${id}`, "GET").then(({ ok, data }) => {
      if (ok && !data?.error) {
        setPetData(data);
      }
    });
  }, []);

  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    setOpen(false);
  };
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };
  const formatTime = (timeString: string) => {
    const [hourStr, minute] = timeString.split(":");
    let hour = parseInt(hourStr, 10);

    const ampm = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;

    return `${hour}:${minute} ${ampm}`;
  };
  return (
    <div className=" md:px-7 md:py-4 sm:space-y-2 md:space-y-5">
      <div className="w-full h-48 bg-[#EEC198]  flex justify-center items-end">
        <Image
          src={petData?.image ? petData?.image : "/petprofile.svg"}
          alt="pet"
          width={140}
          height={140}
          className=" object-cover w-[150px] h-[150px] rounded-md"
        />
      </div>

      <div className="flex justify-between items-center sm:px-4 md:px-0">
        <p className="sm:text-xl md:text-lg font-extrabold text-[#212121]">
          {petData?.petName
            ? petData.petName.charAt(0).toUpperCase() +
              petData.petName.slice(1).toLowerCase()
            : ""}
        </p>
        <p
          className={`sm:text-xs md:text-lg px-5 py-1  text-[#FFFFFF] rounded-[20px] ${
            status == "Active"
              ? "bg-[#DB7F2D]"
              : status == "Incomplete"
              ? "bg-[#FF0000]"
              : "bg-[#08910D]"
          }`}
        >
          {status}
        </p>
      </div>

      <div className="bg-[#FFFFFF] py-1  shadow-[0_0_16px_0_rgba(0, 0, 0, 0.08)] sm:px-4 md:px-10">
        <p className="font-semibold sm:text-base md:text-lg text-[#000000] sm:mb-2 md:mb-5">
          About{" "}
          {petData?.petName
            ? petData.petName.charAt(0).toUpperCase() +
              petData.petName.slice(1).toLowerCase()
            : ""}
        </p>
        <div className="w-full h-[2px] bg-[#D9D9D9] mb-5"></div>
        <div className="space-y-2 ">
          <div className="flex justify-between text-[#000000] sm:text-sm  md:text-base">
            <p className="">Age:</p>
            <p className="font-medium">{petData?.age} Old</p>
          </div>
          <div className="flex justify-between text-[#000000] sm:text-sm  md:text-base">
            <p className="">Breed:</p>
            <p className="font-medium">{petData?.breed}</p>
          </div>
          <div className="flex text-[#000000] sm:text-sm md:text-base justify-between">
            <p className="">Disease:</p>
            <p className="font-medium text-right">{petData?.health}</p>
          </div>
          <div className="flex justify-between text-[#000000] sm:text-sm md:text-base">
            <p className="">Medication:</p>
            <p className="font-medium">{petData?.meditation}</p>
          </div>
        </div>
      </div>

      <div>
        <p className="text-[#212121] sm:font-semibold md:font-extrabold sm:px-4 md:px-0 text-lg">
          {petData?.petName
            ? petData.petName.charAt(0).toUpperCase() + petData.petName.slice(1)
            : ""}
          ’s Recent Appointment
        </p>
        <div className="relative md:px-0 sm:px-4">
          <div
            className="bg-[#E67B23] mt-3 mb-8  cursor-pointer  justify-center text-white sm:py-1.5 md:py-2 sm:font-medium md:font-bold px-4 rounded-[2px] sm:text-sm md:text-lg flex items-center gap-1 w-full"
            onClick={() => setOpen(!open)}
          >
            <img src={"/lets-icons_date-fill.svg"} alt="lets-icons_date-fill" />
            <p>
              {" "}
              {selectedDate
                ? format(selectedDate, "dd MMMM, yyyy")
                : "30 April, 2025"}
            </p>
          </div>
          {open && (
            <div className="absolute z-50  right-2 top-10">
              <DatePicker
                selected={selectedDate}
                onChange={handleChange}
                inline
              />
            </div>
          )}
        </div>
      </div>

      <div>
        {/* <p className="text-base sm:px-4 md:px-0 text-[#000000] font-semibold mb-2">
          Pet Owner Details
        </p> */}
        <div className="bg-[#EEEEEE] rounded-[10px] py-2 px-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Image
              src={vetImage ? vetImage : "/petowner.svg"}
              alt="owner"
              width={40}
              height={40}
              className="rounded-full object-cover w-[50px] h-[50px]"
            />
            <p className="sm:font-bold md:font-extrabold text-[#212121] text-base">
              Dr. {vetName}
            </p>
          </div>
          <FaAngleRight
            className="text-[#000000] cursor-pointer"
            onClick={() => {
              router.back();
            }}
          />
        </div>
      </div>
      {status == "Completed" ? (
        <div className="sm:px-4 md:px-0">
          <p className="text-lg text-[#000000] font-extrabold mb-1">
            Doctor’s Remarks:
          </p>
          <p className="font-medium text-lg text-[#424242]">
           {notes?notes:""}
          </p>
        </div>
      ) : (
        ""
      )}

      <div className="sm:px-4 md:px-0">
        <p className="text-lg font-extrabold my-5 text-[#212121]">
          Appointment Details
        </p>
        <div className="space-y-3 p-4 text-sm text-black bg-[#FFFFFF] rounded-xl shadow-[0_0_19px_0_rgba(0, 0, 0, 0.08)]">
          <div className="flex justify-between text-[#424242] sm:text-sm md:text-base">
            <p className="sm:font-medium  md:font-bold">Appointment Date:</p>
            <p className="sm:font-semibold  md:font-bold">
              {formatDate(StartDate)}
            </p>
          </div>
          <div className="flex justify-between text-[#424242] sm:text-sm md:text-base">
            <p className="sm:font-medium  md:font-bold">Appointment Time:</p>
            <p className="sm:font-semibold  md:font-bold">{formatTime(time)}</p>
          </div>
          <div className="flex justify-between text-[#424242] sm:text-sm md:text-base">
            <p className="sm:font-medium  md:font-bold">
              Appointment Duration:
            </p>
            <p className="sm:font-semibold  md:font-bold">{duration}</p>
          </div>
          <div className="flex justify-between text-[#424242] sm:text-sm md:text-base">
            <p className="sm:font-medium  md:font-bold">Appointment Fee:</p>
            <p className="sm:font-semibold  md:font-bold">
              {totalPayment ? "$ "+totalPayment : "N/A"}
            </p>
          </div>
        </div>
      </div>

      <button
        className="md:w-full flex items-center justify-center bg-[#DB7F2D] sm:w-[90%] sm:mx-4 md:mx-0 cursor-pointer my-10 sm:text-base md:text-lg text-[#FFFFFF] sm:font-semibold md:font-bold py-3 rounded-[10px]"
        onClick={() => {
          setIsLoading(true);
          if (roleValue == "user") {
            router.push(
              `/user/profile/my-consultation/join-session?type=user&petId=${id}&bookingId=${bookingId}&vetId=${vetId}&date=${StartDate}&time=${time}&duration=${duration}`
            );
               setIsLoading(false);
          } else {
            router.push(
              `/vet/My-bookings/session?type=vet&petId=${id}&bookingId=${bookingId}&vetId=${vetId}&date=${StartDate}&time=${time}&duration=${duration}`

            );
             setIsLoading(false);
          }
        }}
      >
         {isLoading?<DotSpinnerSVG className="#fffff"/>:!isLoading && status  == "Completed"
          ? "Consult Again"
          :!isLoading &&  status == "Incomplete"
          ? "Reschedule Again"
          :!isLoading &&  status == "Active"?"Join Session":""}
      </button>
    </div>
  );
}
