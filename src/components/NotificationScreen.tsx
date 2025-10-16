"use client";
import React, { useEffect, useState } from "react";
import { useApiRequest } from "./utils/backendService/backendCall";
import { da } from "date-fns/locale";
import { MdDelete } from "react-icons/md";
import { formatInTimeZone } from "date-fns-tz";
import { handleToastMessage } from "./toastify";
import { tree } from "next/dist/build/templates/app-page";
import DotSpinnerSVG from "./other/DotSpinner";

const notifications = [
  {
    id: 1,
    message:
      "You have a vet appointment for Snulledog. on Monday, 30th at 10:00 Am.",
    time: "9:35 AM",
  },
  {
    id: 2,
    message:
      "You missed Snuggle dog’s vet appointment today. Tap to reschedule now.",
    time: "9:35 AM",
  },
  {
    id: 3,
    message: "How’s Snuggle dog today? Don’t forget to add a quick daily log!",
    time: "9:35 AM",
  },
  {
    id: 4,
    message:
      "Time to give Snuggle dog their Medication. Stay consistent for best results!",
    time: "9:35 AM",
  },
  {
    id: 5,
    message: "Your vet has shared Snuggle’s test results.",
    time: "9:35 AM",
  },
  {
    id: 6,
    message: "Regular walks help keep your pet healthy and happy!",
    time: "9:35 AM",
  },
];

export default function NotificationScreen() {
  const [activeTab, setActiveTab] = useState<"read" | "unread">("read");
  const [readNotification, SetReadNotifications] = useState([]);
  const [UnreadCount, SetUnreadCount] = useState();
    const [isLoading, setIsLoading] = useState<boolean>(false);
  const { apiRequest } = useApiRequest();
  useEffect(() => {
    getAllNotification();
  }, []);
  const getAllNotification = () => {
    setIsLoading(true);
    apiRequest("notifications", "GET").then(({ ok, data }) => {
      if (ok && !data?.error) {
        SetReadNotifications(data?.notifications);
         setIsLoading(false);
      }
      else{
        setIsLoading(false);
      }
    });
  };
  useEffect(() => {
    apiRequest("notifications/unread-count", "GET").then(({ ok, data }) => {
      if (ok && !data?.error) {
        SetUnreadCount(data?.count);
      }
    });
 
  }, [readNotification]);
  const handleRead = (id: string) => {
    setIsLoading(true);
    apiRequest(`notifications/${id}/read`, "PATCH").then(({ ok, data }) => {
      if (ok && !data?.error) {
        getAllNotification();
        handleToastMessage("success", data?.message);
        setIsLoading(false);
      } else {
        handleToastMessage("error", data?.message);
         setIsLoading(false);
      }
    });
  };
  const handleDelete = (id: string) => {
     setIsLoading(true);
    apiRequest(`notifications/${id}`, "DELETE").then(({ ok, data }) => {
      if (ok && !data?.error) {
        getAllNotification();
        handleToastMessage("success", data?.message);
        setIsLoading(false);
      } else {
        handleToastMessage("error", data?.message);
         setIsLoading(false);
      }
    });
  };

  return (
    <div className="w-full  bg-white  sm:p-4 md:xp-8">
      <div className="flex border-b border-gray-200 mb-4">
        <button
          onClick={() => setActiveTab("read")}
          className={`flex-1 py-2 font-semibold text-center ${
            activeTab === "read"
              ? "text-[#212121] border-b-2 border-[#DB7E2D]"
              : "text-[#797979]"
          }`}
        >
          Read
        </button>
        <button
          onClick={() => setActiveTab("unread")}
          className={`flex-1 py-2 font-semibold text-center relative ${
            activeTab === "unread"
              ? "text-[#212121] border-b-2 border-[#DB7E2D]"
              : "text-[#797979]"
          }`}
        >
          Unread
          <span className="absolute top-3 sm:right-[10%] md:right-[35%] bg-[#FD4E11] text-white text-xs font-bold rounded-[2px] px-2">
            {UnreadCount}
          </span>
        </button>
      </div>

      <div className="flex flex-col divide-y divide-[#F5F5F5]">
        {!isLoading&& readNotification?.length > 0 &&
          activeTab == "unread" &&
          readNotification.map((item: any, index) =>
            item?.isRead == false ? (
              <div
                key={index}
                className="py-4 flex justify-between hover:bg-gray-50 transition cursor-pointer"
              >
                <div>
                  <p className="text-[#212121] sm:text-sm md:text-base">
                    {item?.description}
                  </p>
                  <p className="text-[#616161] sm:text-xs md:text-sm mt-0.5">
                    {formatInTimeZone(item?.updatedAt, "UTC", "HH:mm")}
                  </p>
                </div>
                <div className="font-extrabold items-center justify-center  text-5xl text-red-700 flex flex-col gap-3">
                  <p
                    onClick={() => {
                      handleRead(item?._id);
                    }}
                  >
                    .
                  </p>{" "}
                  <MdDelete
                    className="text-red-500 text-2xl cursor-pointer"
                    onClick={() => {
                      handleDelete(item?._id);
                    }}
                  />
                </div>
              </div>
            ) : (
              ""
            )
          )}
        {!isLoading&&readNotification?.length > 0 &&
          activeTab == "read" &&
          readNotification.map((item: any, index) =>
            item?.isRead == true ? (
              <div
                key={index}
                className="py-4 flex items-center  justify-between hover:bg-gray-50 transition cursor-pointer"
              >
                <div>
                  <p className="text-[#212121] sm:text-sm md:text-base">
                    {item?.description}
                  </p>
                  <p className="text-[#616161] sm:text-xs md:text-sm mt-0.5">
                    {formatInTimeZone(item?.updatedAt, "UTC", "HH:mm")}
                  </p>
                </div>
                <div className="font-extrabold items-center justify-center text-5xl text-red-700 flex flex-col gap-3">
                  <MdDelete className="text-red-500 text-2xl cursor-pointer"   onClick={() => {
                      handleDelete(item?._id);
                    }}/>
                </div>
              </div>
            ) : (
              ""
            )
          )}
      </div>
      {
        isLoading?<div className="flex items-center justify-center h-50 w-full"><DotSpinnerSVG/></div>:!isLoading&&readNotification?.length==0&&<p className="text-black w-full h-50 flex items-center justify-center font-bold text-2xl">No Data Found</p>
      }
    </div>
  );
}
