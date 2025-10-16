"use client";
import React, { useEffect, useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { toZonedTime } from "date-fns-tz";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { allVets } from "@/data/vetlogs";
import { useApiRequest } from "../utils/backendService/backendCall";
import { handleToastMessage } from "../toastify";
import DotSpinnerSVG from "../other/DotSpinner";
interface Props {
  searchParams: { type?: string };
}
const BookingSection = ({
  status,
  router,
  role,
  consultData,
  isLoading,
  timeZone,
}: {
  status: string;
  router: any;
  role: any;
  consultData?: any;
  isLoading?: boolean;
  timeZone?: any;
}) => (
  <div className="max-w-full sm:px-4 md:px-6 space-y-5">
    {role == "user" && !isLoading &&
          consultData.length > 0 ? (
      <div className="flex flex-col gap-4 p-2">
        {
          consultData?.map((item: any, index: number) => (
            <div
              className="flex flex-row p-4 cursor-pointer gap-4 rounded-[25.88px] items-center bg-[#FFFFFF] shadow-[0_0_25.88px_0_rgba(0,0,0,0.08)]"
              key={index}
              onClick={() => {
                router.push(
                  `/user/profile/my-consultation/booking-details/${
                    item?.petId
                  }/${status}?type=user&vetId=${
                    item?.veterniaId?._id
                  }&notes=${item?.notes}&bookingId=${item?._id}&vetName=${item?.veterniaId?.userName}&vetImage=${
                    item?.veterniaId?.profilePicUrl
                  }&Date=${formatInTimeZone(
                    item?.startTime,
                    "UTC",
                    "yyyy-MM-dd"
                  )}&time=${formatInTimeZone(
                    item?.startTime,
                    "UTC",
                    "HH:mm"
                  )}&totalPayment=${item?.amountCharged}&duration=${
                    item?.duration
                      ? (() => {
                          const hours = Math.floor(item?.duration / 60);
                          const minutes = Math.round(item?.duration % 60);
                          if (hours && minutes)
                            return `${hours} hr ${minutes} min`;
                          if (hours) return `${hours} hr`;
                          return `${minutes} min`;
                        })()
                      : "--"
                  }`
                );
              }}
            >
              <img
                src={item?.veterniaId?.profilePicUrl}
                className="h-[100px] "
              />
              <div className="flex flex-col sm:gap-1 md:gap-2">
                <p className="font-bold text-[#212121] sm:text-lg md:text-xl">
                  Dr. {item?.veterniaId?.userName}
                </p>
                <p className="font-medium text-[#212121] text-sm">
                  {item?.veterniaId?.Specialization}
                </p>
              </div>
            </div>
          ))}
      </div>
    ) : 
      role =="vet" && !isLoading &&
      consultData?.length > 0 ?
      consultData?.map((data: any) => (
        <div
          className="w-full flex items-center sm:gap-3 md:gap-6 bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:px-4 sm:p-2 rounded-xl cursor-pointer"
          key={data._id}
          onClick={() => {
            let utcDate = new Date(data?.startTime);
            let localDate = toZonedTime(utcDate, timeZone);
            // router.push(
            //   `/vet/My-bookings/booking-details/${data?._id}/${status}?type=vet`
            // );
            router.push(
              `/vet/My-bookings/booking-details/${
                data?.petId?._id
              }/${status}?type=vet&vetId=${data?.veterniaId?._id}&bookingId=${data?._id}&vetName=${
                data?.userId?.userName
              }&vetImage=${data?.userId?.profilePicUrl}&Date=${formatInTimeZone(
                data?.startTime,
                "UTC",
                "yyyy-MM-dd"
              )}&time=${formatInTimeZone(
                data?.startTime,
                "UTC",
                "HH:mm"
              )}&totalPayment=${data?.amountCharged}&duration=${
                data?.duration
                  ? (() => {
                      const hours = Math.floor(data?.duration / 60);
                      const minutes = Math.round(data?.duration % 60);
                      if (hours && minutes) return `${hours} hr ${minutes} min`;
                      if (hours) return `${hours} hr`;
                      return `${minutes} min`;
                    })()
                  : "--"
              }`
            );
          }}
        >
          <div className="md:h-[130px] md:w-[130px] flex items-center flex-col justify-end sm:h-[100px] sm:w-[130px] bg-[#EEC198] rounded-[9px]">
            <img
              src={data?.petId?.image}
              alt="petImage"
              className="  sm:w-[70px] rounded-md object-cover h-[90px] md:w-[100px] "
            />
          </div>
          <div className="w-full h-full flex flex-col">
            <div className="flex justify-between">
              <p className="md:text-xl md:font-extrabold sm:text-base sm:font-bold text-[#000000]">
                {data?.petId?.petName}
              </p>
              <p className="relative md:-top-1 sm:font-medium sm:text-sm md:font-normal md:text-lg sm:text-[#424242] md:text-[#000000]">
                {data?.petId?.age}
              </p>
            </div>

            <p className="sm:font-sm sm:font-medium md:font-normal md:text-lg text-[#000000]">
              {data?.petId?.breed}
            </p>
            <p className="sm:font-sm sm:font-medium md:font-normal md:text-lg text-[#000000]">
              {data?.petId?.health}
            </p>
            <div className="flex justify-between">
              <p className="sm:font-sm sm:font-medium md:font-normal md:text-lg text-[#000000]">
                {data?.petId?.meditation}
              </p>
              <p
                className={`sm:font-sm sm:font-medium md:font-normal md:text-lg  ${
                  status == "Completed"
                    ? "text-[#135AAC]"
                    : status == "Incomplete"
                    ? "text-[#FF2121]"
                    : "text-[#4ADE80]"
                }`}
              >
                {status}
              </p>
            </div>
          </div>
        </div>
      ))
    : isLoading?(
      <div className="w-full flex items-center justify-center">
        <DotSpinnerSVG />
      </div>
    ): (role =="vet" || role =="user") && !isLoading && consultData?.length==0 && (
        <p className="w-full h-25 flex text-black items-center justify-center ">
          No Data Found
        </p>
      )
    }
  
   
  </div>
);

function Bookings() {
  const router = useRouter();
  const params = useParams();
  const status = params.status as string;
  const tabs = ["Active", "Incomplete", "Completed"];
  const [isActive, setIsActive] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [consultData, setConsultData] = useState();
  const searchParams = useSearchParams();
  const roleValue = searchParams.get("type");
  const { apiRequest } = useApiRequest();
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  let apiStatus = "active";
  let api_ur =
    roleValue == "vet"
      ? "booking/getVeterniaBooking"
      : "booking/getCustomerBookings";
  useEffect(() => {
    setIsLoading(true);
    if (status === "Active") {
      setIsActive("Active");
      apiStatus = "active";
    } else if (status === "completed") {
      setIsActive("Completed");
      apiStatus = "completed";
    } else if (status === "Incomplete") {
      setIsActive("Incomplete");
      apiStatus = "incomplete";
    }
    apiRequest(`${api_ur}?status=${apiStatus}`, "GET")
      .then(async ({ ok, data }) => {
        // const data = await res.json();
        if (ok && !data?.error) {
          setConsultData(data?.bookings);
          setIsLoading(false);
        }
      })
      .catch((error) => {
        setIsLoading(false);
        handleToastMessage("error", "Failed to load data");
      });
  }, [status]);

  const handleData = (item: string) => {
    setIsActive(item);

    if (item === "Active") {
      if (roleValue == "vet") {
        router.push("/vet/My-bookings/Active?type=vet");
      } else {
        router.push("/user/profile/my-consultation/Active?type=user");
      }
    } else if (item === "Completed") {
      if (roleValue == "vet") {
        router.push("/vet/My-bookings/completed?type=vet");
      } else {
        router.push("/user/profile/my-consultation/completed?type=user");
      }
    } else if (item === "Incomplete") {
      if (roleValue == "vet") {
        router.push("/vet/My-bookings/Incomplete?type=vet");
      } else {
        router.push("/user/profile/my-consultation/Incomplete?type=user");
      }
    }
  };

  return (
    <div className="w-full space-y-8 mt-5">
      <div className="flex lg:items-center justify-between  sm:pl-6 pr-8 sm:gap-2 lg:gap-20 sm:overflow-scroll lg:overflow-hidden whitespace-nowrap">
        {tabs.map((item) => (
          <button
            key={item}
            className={`sm:font-medium md:font-semibold cursor-pointer sm:rounded-[19px] md:rounded-[47px] sm:border-[1px] md:border-[2.5px] border-[#DB7F2D] sm:text-base p-2 md:text-2xl md:h-[65px] sm:w-[250px] lg:w-[240px] ${
              isActive === item
                ? "bg-[#DB7F2D] text-[#FFFFFF]"
                : "text-[#DB7F2D]"
            }`}
            onClick={() => handleData(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {isActive === "Active" && (
        <BookingSection
          status="Active"
          router={router}
          role={roleValue}
          consultData={consultData}
          isLoading={isLoading}
          timeZone={timeZone}
        />
      )}
      {isActive === "Completed" && (
        <BookingSection
          status="Completed"
          router={router}
          role={roleValue}
          consultData={consultData}
          isLoading={isLoading}
          timeZone={timeZone}
        />
      )}
      {isActive === "Incomplete" && (
        <BookingSection
          status="Incomplete"
          router={router}
          role={roleValue}
          consultData={consultData}
          isLoading={isLoading}
          timeZone={timeZone}
        />
      )}
    </div>
  );
}

export default Bookings;
