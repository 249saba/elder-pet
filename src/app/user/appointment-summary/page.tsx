"use client";

import DotSpinnerSVG from "@/components/other/DotSpinner";
import { handleToastMessage } from "@/components/toastify";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { format } from "date-fns";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function AppointmentSummary() {
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [vetData, setVetData] = useState<any>({});

  const searchParams = useSearchParams();
  const router = useRouter();
  const { apiRequest } = useApiRequest();
  const vetID = searchParams.get("vetID") || "";
  const petID = searchParams.get("petID") || "";
  const charges = searchParams.get("charges") || "";
  const StartDate = searchParams.get("Date") || "";
  const EndTime = searchParams.get("endTime") || "";
  const time = searchParams.get("time") || "";
  const duration = searchParams.get("duration") || "";
  const paymentMethodId = searchParams.get("paymentMethodId") || "";

  useEffect(() => {
    apiRequest(`users/veternia-profile-by-id/${vetID}`, "GET").then(
      ({ ok, data }) => {
        if (ok && !data?.error) {
          setVetData(data);
        }
      }
    );
  }, []);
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
    <div className="w-full  p-4 space-y-4">
      {vetData && (
        <div className="flex items-center sm:bg-[#F1F1F1] md:bg-[#FFFFFF] rounded-[25.88px] shadow-[0_0_25.88px_0_rgba(0,0,0,0.08)] p-4 space-x-4">
          <Image
            src={vetData?.profilePicUrl ? vetData?.profilePicUrl : "/dr1.svg"}
            alt="Doctor"
            width={90}
            height={90}
            className="rounded-[13.77px] "
          />
          <div>
            <h3 className="text-lg font-bold text-[#212121]">
              Dr. {vetData?.userName}
            </h3>
            <p className="text-sm font-medium text-[#212121]">
              {vetData?.Specialization} | {vetData?.hospital}
            </p>
          </div>
        </div>
      )}

      <div className=" py-4">
        <h4 className="font-extrabold text-[#212121] mb-1">
          Appointment Schedule
        </h4>
        <div className="text-sm p-4 bg-[#FFFFFF] shadow-[0_0_18.98px_0_rgba(0,0,0,0.08)] text-[#424242]  space-y-2">
          <div className="flex justify-between font-bold">
            <span className="font-bold text-[#424242] ">Appointment Date:</span>
            <span className="font-bold text-[#424242] ">
              {formatDate(StartDate)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-[#424242] ">Appointment Time:</span>
            <span className="font-bold text-[#424242] ">
              {formatTime(time)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-[#424242] ">
              Appointment Duration:
            </span>
            <span className="font-bold text-[#424242] ">{duration}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-bold text-[#424242] ">Appointment Fee:</span>
            <span className="font-bold text-[#424242] ">{"$ " + charges}</span>
          </div>
        </div>
      </div>

      <button
        className="w-full bg-[#DB7F2D] cursor-pointer sm:mt-20 md:mt-0 text-lg text-[#FFFFFF] font-bold py-3 rounded-[10px] "
        type="submit"
        onClick={(event: React.MouseEvent) => {
          // event.preventDefault();
          setIsLoading(true);
          setShowModal(true);
          const obj =
            paymentMethodId != ""
              ? {
                  veterniaId: vetID,
                  petId: petID,
                  date: format(StartDate, "yyyy-MM-dd"),
                  startTime: time,
                  endTime: EndTime,
                  paymentMethodId: paymentMethodId,
                }
              : {
                  veterniaId: vetID,
                  petId: petID,
                  date: format(StartDate, "yyyy-MM-dd"),
                  startTime: time,
                  endTime: EndTime,
                };

          try {
            apiRequest(`booking/create`, "POST", JSON.stringify(obj), {
              "Content-Type": "application/json",
            })
              .then(async ({ ok, data }) => {
                // const data = await res.json();
                if (ok && !data.error) {
                  handleToastMessage("success", data?.message);
                  const body = {
                    channelName: data?.booking?._id,
                    userId: data?.booking?.userId,
                    veterinarianId: data?.booking?.veterniaId,
                    // startTime: data?.booking?.startTime,
                  };
                  apiRequest(
                    "videoCalling/create",
                    "POST",
                    JSON.stringify(body),
                    {
                      "Content-Type": "application/json",
                    }
                  ).then(({ ok, data }) => {
                    if (ok && !data?.error) {
                      handleToastMessage("success", data?.message);
                      setIsLoading(false);
                      setShowModal(false);
                      router.push("/user/consult");
                    }
                  });
                  // if (parsedDuration > 15) {
                  //   // router.push(`/user/payment?vetID=${vetID}`);
                  //   router.push(
                  //     `/user/payment?vetID=${vetID}&Date=${format(
                  //       selected,
                  //       "yyyy-MM-dd"
                  //     )}&time=${format(new Date(startTime), "HH:mm")}&duration=${
                  //       duration
                  //         ? (() => {
                  //             const hours = Math.floor(duration / 60);
                  //             const minutes = Math.round(duration % 60);
                  //             if (hours && minutes)
                  //               return `${hours} hr ${minutes} min`;
                  //             if (hours) return `${hours} hr`;
                  //             return `${minutes} min`;
                  //           })()
                  //         : "--"
                  //     }`
                  //   );
                  // } else {
                  //   router.push(
                  //     `/user/appointment-summary?vetID=${vetID}&Date=${format(
                  //       selected,
                  //       "yyyy-MM-dd"
                  //     )}&time=${format(new Date(startTime), "HH:mm")}&duration=${
                  //       duration
                  //         ? (() => {
                  //             const hours = Math.floor(duration / 60);
                  //             const minutes = Math.round(duration % 60);
                  //             if (hours && minutes)
                  //               return `${hours} hr ${minutes} min`;
                  //             if (hours) return `${hours} hr`;
                  //             return `${minutes} min`;
                  //           })()
                  //         : "--"
                  //     }`
                  //   );
                  // }
                } else {
                  setShowModal(false);
                  handleToastMessage(
                    "error",
                    data?.message || "Something went wrong"
                  );
                }
                setIsLoading(false);
                setShowModal(false);
              })

              .catch((error: any) => {
                setShowModal(false);
                setIsLoading(false);
                handleToastMessage("error", error?.message);
              });
          } catch (error: any) {
            setShowModal(false);
            setIsLoading(true);
            handleToastMessage("error", "Something went wrong");
          }

          // const interval = setInterval(() => {

          // }, 5000);
          // return () => clearInterval(interval);
        }}
      >
        Confirm Appointment
      </button>
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white flex items-center flex-col gap-3 rounded-[20px] w-[90%] max-w-[350px] p-6 ">
            <img src="/appointsuccess.svg" className="w-[130px] h-[100px]" />

            <p className="text-[#DB7F2D] font-bold text-xl  px-5 text-center">
              Congratulations!
            </p>
            <p className="text-[#424242] font-semibold text-sm text-center">
              Your appointment is confirmed!
            </p>

            {isLoading ? <DotSpinnerSVG /> : ""}
          </div>
        </div>
      )}
    </div>
  );
}
