"use client";
import { handleToastMessage } from "@/components/toastify";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { petLogs } from "@/data/petLogs";
import { format } from "date-fns";
import Image from "next/image";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { BsCheck, BsEmojiSmileFill } from "react-icons/bs";
import { FaAngleRight } from "react-icons/fa6";
import { HiPencil } from "react-icons/hi";
import { IoCalendarClearSharp } from "react-icons/io5";
import { RiCloseLine } from "react-icons/ri";
import { useAppSelector } from "../../../../../../redux/store";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../../../../redux/slices/petSlice";

const PetDetails = () => {
  const [petLogData, setPetLogData] = useState<any>({});
  const [petData, setPetData] = useState<any>({});

  const [open, setOpen] = useState(false);
  const router = useRouter();
  const params = useParams();
  const id = params?.id;
  const searchParams = useSearchParams();
  const date: any = searchParams.get("date");
  const [selectedDate, setSelectedDate] = useState<Date | any>(date);
  const { apiRequest } = useApiRequest();
  const dispatch = useDispatch();
  const petLogs = [
    {
      log: "Ate Well",
      value: petLogData?.eating,
    },
    {
      log: "Normal Potty",
      value: petLogData?.normalP,
    },
    {
      log: "Slept Comfortably",
      value: petLogData?.sleepCycle,
    },
    {
      log: "Moved Easily",
      value: petLogData?.movedE,
    },
    {
      log: "Took Med",
      value: petLogData?.tookMed,
    },
  ];
  useEffect(() => {
    let date = format(selectedDate, "yyyy-MM-dd");
    apiRequest(`pet/logs/${id}/${date}`, "GET").then(async ({ ok, data }) => {
      if (ok && !data.error) {
        setPetLogData(data?.[0]);
      } else {
        handleToastMessage("error", "Something went wrong");
      }
    });
  }, [selectedDate]);
  useEffect(() => {
    // apiRequest(`pet/logs/${id}/${date}`, "GET").then(async ({ ok, data }) => {
    //   if (ok && !data.error) {
    //     setPetLogData(data?.[0]);
    //   } else {
    //     handleToastMessage("error", "Something went wrong");
    //   }
    // });
    apiRequest(`pet/${id}`, "GET").then(async ({ ok, data }) => {
      // const data = await res.json();
      if (ok && !data.error) {
        setPetData(data);
        localStorage.setItem("petData", JSON.stringify(data));
      } else {
        handleToastMessage("error", "Something went wrong");
      }
    });
  }, []);
  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    setOpen(false);
  };
  return (
    <div className="md:px-4 sm:space-y-2 md:space-y-12 sm:pt-2 sm:pb-10 md:py-10">
      <div className="w-full bg-[#EEC198] flex items-center justify-end flex-col  h-[250px]">
        <img
          src={petData?.image ? petData?.image : "/bannerProfile.png"}
          alt="bannerProfile"
          height={0}
          width={0}
          className=" object-cover w-[200px] h-[200px] rounded-full"
        />
      </div>
      <div className=" md:px-0 sm:space-y-4 md:space-y-6">
        <div className="flex sm:px-4 md:px-0 items-center justify-between">
          <p className="sm:font-extrabold md:font-bold text-xl text-[#212121]">
            {petData?.petName
              ? petData.petName.charAt(0).toUpperCase() +
                petData.petName.slice(1).toLowerCase()
              : ""}
          </p>
          <div
            className="h-[35px] sm:hidden md:flex w-[35px] rounded-full border border-[#d6d6d6]  items-center justify-center cursor-pointer"
            onClick={() => {
              router.push(
                `/user/pet/edit-profile/${id}?name=${petData?.petName}&age=${petData?.age}&profile=${petData?.image}&breed=${petData?.breed}&disease=${petData?.health}&Medication=${petData?.meditation}`
              );
            }}
          >
            <HiPencil size={20} className="text-[#374151]" />
          </div>
        </div>
        <div className="py-2 md:px-5 sm:px-6 space-y-4 bg-[#FFFFFF] sm:shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:shadow-[0_0_16px_0_rgba(0,0,0,0.10)]">
          <p className="font-semibold sm:text-base md:text-lg">
            About{" "}
            {petData?.petName
              ? petData.petName.charAt(0).toUpperCase() +
                petData.petName.slice(1).toLowerCase()
              : ""}
          </p>
          <div className="w-full sm:px-4 md:px-0 sm:h-[2px] md:h-[3px] bg-[#D9D9D9]" />
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="sm:font-medium md:font-normal sm:text-sm md:text-lg ">
                Age:
              </p>
              <p className="font-semibold sm:text-sm md:text-lg">
                {" "}
                {petData?.age}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <p className="sm:font-medium md:font-normal sm:text-sm md:text-lg">
                Breed:
              </p>
              <p className="font-semibold sm:text-sm md:text-lg">
                {" "}
                {petData?.breed}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <p className="sm:font-medium md:font-normal sm:text-sm md:text-lg">
                Disease:
              </p>
              <p className="font-semibold sm:text-sm md:text-lg">
                {petData?.health}
              </p>
            </div>
            <div className="flex items-center justify-between">
              <p className="sm:font-medium md:font-normal sm:text-sm md:text-lg">
                Medication:
              </p>
              <p className="font-semibold sm:text-sm md:text-lg">
                {" "}
                {petData?.meditation}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="sm:px-4 md:px-0 sm:space-y-4 md:space-y-2">
        <p className="sm:font-semibold md:font-bold sm:text-base md:text-xl text-[#212121]">
          {petData?.petName
            ? petData.petName.charAt(0).toUpperCase() +
              petData.petName.slice(1).toLowerCase()
            : ""}
          ’s Recent Log
        </p>{" "}
        <div className="relative">
          <div
            className="flex items-center cursor-pointer justify-center gap-1 text-white bg-[#DB7E2D] w-full py-1 rounded-[2px]"
            onClick={() => setOpen(!open)}
          >
            <IoCalendarClearSharp className="md:w-4 md:h-4 sm:w-3 h-3" />
            <p className="md:font-bold sm:font-medium md:text-base sm:text-sm">
              {selectedDate
                ? format(selectedDate, "dd MMMM, yyyy")
                : "Select Date"}
            </p>
          </div>
          {open && (
            <div className="absolute z-50 sm:right-[25%] md:right-[50%] top-10">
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
        {petLogData ? (
          <>
            {" "}
            <div className="flex sm:px-4 md:px-0 items-center justify-between sm:mb-3 md:mb-5">
              <p className="font-bold sm:text-base md:text-xl text-[#212121]">
                Health
              </p>
              <div
                className={`flex items-center gap-2  sm:rounded-lg md:rounded-xl sm:px-8  md:px-10 sm:py-2 md:py-3 text-white ${
                  petLogData?.health == -1 ? "bg-[#FF2121]" : "bg-[#00691E]"
                }`}
              >
                <BsEmojiSmileFill className="md:w-5 md:h-5 sm:w-3 h-3" />
                <p className="font-bold md:text-base sm:text-xs">
                  {petLogData?.health == -1
                    ? "Bad"
                    : petLogData?.health == 1
                    ? "Good"
                    : "Neutral"}
                </p>
              </div>
            </div>{" "}
            <div className="sm:space-y-6 sm:px-0 md:px-0 md:space-y-8">
              {" "}
              <div className="bg-[#FFFFFF] sm:shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:shadow-[0_0_12px_0_rgba(0,0,0,0.08)] sm:py-2 md:py-6 sm:px-6 md:px-4 rounded-xl sm:space-y-2 md:space-y-4">
                <p className="font-bold sm:text-base md:text-xl text-[#212121]">
                  Physical Symptoms:
                </p>
                <p className="sm:text-sm md:text-base text-[#424242]">
                  {petLogData?.physicalSymptoms}
                </p>
              </div>
              <div className="bg-[#FFFFFF] sm:shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:shadow-[0_0_12px_0_rgba(0,0,0,0.0.08)] sm:py-4 md:py-6 sm:px-6 md:px-4 rounded-xl sm:space-y-2 md:space-y-4">
                <p className="font-bold sm:text-base md:text-xl text-[#212121]">
                  Behavioral Changes:
                </p>
                <p className="sm:text-sm md:text-base text-[#424242]">
                  {petLogData?.behavious}
                </p>
              </div>
              <div className="bg-[#FFFFFF] md:shadow-[0_0_16px_0_rgba(0,0,0,0.10)] sm:shadow-[0_0_24.53px_0_rgba(0,0,0,0.08)] py-6 px-5 rounded-xl space-y-5">
                <p className="font-bold sm:text-base md:text-xl text-[rgb(33,33,33)]">
                  Pet logs:
                </p>
                <div className="text-[#424242] space-y-6">
                  {petLogs.map((data: any) => (
                    <div
                      className="flex items-center justify-between"
                      key={data.id}
                    >
                      <p className="sm:text-sm md:text-base">{data?.log}</p>
                      <div className="flex items-center gap-2">
                        <p className="sm:text-[13px] md:text-xl">
                          {data.value ? "Yes" : "No"}
                        </p>
                        <div
                          className={` ${
                            data.value ? "bg-[#4AAF57]" : "bg-[#F54336]"
                          } sm:p-1 md:p-2 rounded-md text-white`}
                        >
                          {data.value ? (
                            <BsCheck className="md:w-4 md:h-4 sm:w-3 sm:h-3 " />
                          ) : (
                            <RiCloseLine className="md:w-4 md:h-4 sm:w-3 sm:h-3 " />
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex w-full flex-col items-center justify-center gap-2 my-20">
            <img
              src="/material-symbols_pets.svg"
              className="h-[80px] w-[80px]"
            />
            <p className="font-bold text-2xl text-[#424242]">
              No Logs Found on
            </p>
            <p className="font-bold text-2xl text-[#DB7F2D]">
              “{format(selectedDate, "yyyy-MM-dd")}”
            </p>
          </div>
        )}

        <div className="sm:space-y-6 sm:px-0 md:px-0 md:space-y-8">
          <div className="sm:px-4 md:px-0 sm:space-y-0 md:space-y-2">
            <p className="sm:font-semibold md:font-bold sm:text-base md:text-xl text-[#212121]">
              Snugglebug’s Recent Appointment
            </p>
            {/* <div className="lg:flex sm:hidden  items-center justify-center gap-1 text-white bg-[#DB7E2D] w-full py-1 rounded-[2px]">
              <IoCalendarClearSharp className="md:w-4 md:h-4 sm:w-3 h-3" />
              <p className="md:font-bold sm:font-medium md:text-base sm:text-sm">
                30 April, 2025
              </p>
            </div> */}
          </div>

          <div className="flex flex-col md:shadow-[0_0_12px_0_rgba(0_0_33.18_0_rgba(0,0,0,0.08))] gap-5 bg-[#FFFFFF] sm:shadow-[0_0_12px_0_rgba(0,0,0,0.08)] p-2">
            <div className="flex items-center justify-center gap-1 text-white bg-[#DB7E2D] w-full py-1 rounded-[2px]">
              <IoCalendarClearSharp className="md:w-4 md:h-4 sm:w-3 h-3" />
              <p className="md:font-bold sm:font-medium md:text-base sm:text-sm">
                30 April, 2025
              </p>
            </div>
            <div className="md:bg-[#EEEEEE] sm:bg-[#FAFAFA] rounded-[10px] py-2 px-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Image
                  src="/petowner.svg"
                  alt="owner"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <p className="sm:font-bold md:font-extrabold text-[#212121]sm:text-sm md:text-lg">
                  Dr. Andrew Ainsley
                </p>
              </div>
              <FaAngleRight className="text-[#000000] font-extralight" />
            </div>
            <p className="text-lg sm:px-4 md:px-0 text-[#000000] font-extrabold sm:my-2 md:mt-0 md:mb-1">
              Doctor’s Remarks:
            </p>
            <p className="font-medium sm:px-4 md:px-0 sm:text-sm md:text-lg text-[#424242]">
              Generally more withdrawn today. Spent most of the afternoon lying
              in her bed and didn’t respond to her favorite toy. Seemed startled
              by sudden noises and avoided the usual walk route. Slept longer
              than usual and was reluctant to go outsideGenerally more withdrawn
              today. Spent most of the afternoon lying in her bed and didn’t
              respond to her favorite toy. Seemed startled by sudden noises and
              avoided the usual walk route. Slept longer than usual and was
              reluctant to go outside
            </p>
          </div>

          <div className="flex flex-col sm:px-4 sm:mt-10 md:mt-0 sm:gap-4 md:gap-8 w-full">
            <button
              className="text-[#FFFFFF] cursor-pointer font-bold sm:text-base md:text-lg bg-[#DB7F2D] rounded-[10px] w-full flex items-center justify-center sm:py-3 md:py-2.5"
              onClick={() => {
                dispatch(
                  setPetInfo({
                    petName: petData.petName,
                    _id: id,
                    ownerId: petData.ownerId,
                    image: petData.image,
                  })
                );
                router.push(`${window.location.pathname}/pet-log`);
              }}
            >
              Add Pet Log
            </button>
            <button
              className="text-[#FFFFFF]  cursor-pointer font-bold sm:text-base md:text-lg bg-[#DB7F2D] rounded-[10px] w-full flex items-center justify-center sm:py-3 md:py-2.5"
              onClick={() => {
                router.push("/user/consult");
              }}
            >
              Consult Vet
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PetDetails;
