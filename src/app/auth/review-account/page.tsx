"use client";

import { useEffect, useState } from "react";
import { IoCall } from "react-icons/io5";
import clsx from "clsx";
import { useRouter, useSearchParams } from "next/navigation";
import { se } from "date-fns/locale";
import { useAppSelector } from "../../../../redux/store";
import { handleToastMessage } from "@/components/toastify";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";

export default function ReviewAccount() {
  const [showVet, setShowVet] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { userInfo } = useAppSelector((state) => state.auth);
  const { apiRequest } = useApiRequest();
  const dispatch = useDispatch();
  const role = searchParams.get("type");
  const username = userInfo?.email;
  useEffect(() => {
    if (!userInfo?.isCompletedPaymentSetup) {
      try {
        const payload = {
          email: username,
        };
        apiRequest(
          `payments/create-connected-account`,
          "POST",
          JSON.stringify(payload),
          { "Content-Type": "application/json" }
        ).then(async ({ ok, data }) => {
          if (ok && !data.error) {
            dispatch(
              setUserInfo({
                accountId: data?.accountId,
                Connected_externalAccountId: data?.Connected_externalAccountId,
              })
            );
           if (data?.onBoardingUrl || data?.onboardingUrl) {
                          router.push(data?.onBoardingUrl?data?.onBoardingUrl:data?.onboardingUrl);
                        }
          }
        });
      } catch (error: any) {
        handleToastMessage("error", "Something went wrong");
      }
    }
  }, []);

  return (
    <div className="w-full flex flex-col sm:h-[90vh] md:h-full items-center justify-center mt-10  sm:px-4 md:px-6">
      {!userInfo.isApprove && (
        <div
          className={clsx(
            "flex sm:w-full  md:w-1/2 flex-col h-full sm:justify-center md:justify-start items-center text-center transition-opacity duration-75 ease-in-out"
            // {
            //   "opacity-0": fadeOut,
            //   "opacity-100": !fadeOut,
            // }
          )}
        >
          <div className="text-orange-500">
            <img
              src="/join-session-timer.svg"
              alt="Vet"
              className="md:w-[200px] sm:w-[150px]  sm:h-[150px] md:h-[200px] rounded-md object-contain"
            />
          </div>
          <h2 className="text-xl font-extrabold text-[#212121] mt-6">
            Your Profile Under Review
          </h2>
          <p className="mt-2 sm:px-4 md:px-0 sm:font-semibold md:font-normal sm:w-full md:w-2/3 text-[#424242]">
            Thank You for registering in “Elder Pet” We are reviewing your
            information once approved then you will be able to use your app.
          </p>
          <button
            disabled={!userInfo.isApprove}
            className="mt-10 cursor-not-allowed py-2 w-full font-semibold text-[#DB7F2D] rounded-[14px] flex items-center justify-center bg-[#DB7F2D]/15"
          >
            Continue
          </button>
        </div>
      )}

      {userInfo.isApprove && (
        <div
          className={clsx(
            "flex sm:w-full  md:w-1/2 flex-col h-full sm:justify-center md:justify-start items-center text-center transition-opacity duration-75 ease-in-out"
            // {
            //   "opacity-0": fadeOut,
            //   "opacity-100": !fadeOut,
            // }
          )}
        >
          <div className="text-orange-500">
            <img
              src="/approved.svg"
              alt="Vet"
              className="md:w-[200px] sm:w-[150px]  sm:h-[150px] md:h-[200px] rounded-md object-contain"
            />
          </div>
          <h2 className="text-xl font-extrabold text-[#212121] mt-6">
            Your Profile Approved
          </h2>
          <p className="mt-2 sm:px-4 md:px-0 sm:font-semibold md:font-normal sm:w-full md:w-2/3 text-[#424242]">
            Your profile is successfully approved, You are ready to use your
            account and manage the pets.
          </p>
          <button
            className="mt-10 cursor-pointer py-2 w-full font-semibold text-[#FFFFFF] rounded-[14px] flex items-center justify-center bg-[#DB7F2D]"
            onClick={() => {
              router.push(`/vet/home`);
            }}
          >
            Continue
          </button>
        </div>
      )}
    </div>
  );
}
