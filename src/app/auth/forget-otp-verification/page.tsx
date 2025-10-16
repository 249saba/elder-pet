"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import DotSpinner from "@/components/other/DotSpinner";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { MdArrowForwardIos } from "react-icons/md";
import { useAppSelector } from "../../../../redux/store";
import { handleToastMessage } from "@/components/toastify";

const ForgetPassOtpVerification = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { role } = useAppContext();
  const { userInfo } = useAppSelector((state) => state.auth);
  const router = useRouter();
  useEffect(() => {
    if (timer === 0) {
      setCanResend(true);
      return;
    }
    const interval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    idx: number
  ) => {
    const value = e.target.value.replace(/\D/g, "");
    if (!value) {
      setOtp((prev) => {
        const newOtp = [...prev];
        newOtp[idx] = "";
        return newOtp;
      });
      return;
    }
    setOtp((prev) => {
      const newOtp = [...prev];
      newOtp[idx] = value[value.length - 1];
      return newOtp;
    });
    // Focus next
    if (idx < 3 && value) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    idx: number
  ) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    const obj = {
      userId: userInfo?._id,
      otp: otp.join(""),
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}auth/verifyForgotOtp`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(obj),
        }
      );

      const data = await res.json();

      if (res.ok && !data.error) {
        setIsLoading(false);
        router.push("/auth/reset-password");
      }
      else {
         setIsLoading(false);
                handleToastMessage("error", data?.message || "Something went wrong");
              }
    } catch (error: any) {
      setIsLoading(false);
      handleToastMessage("error", error?.message || "Something went wrong");
    }
  };
  const handleResend = async () => {
    const obj = {
      email: userInfo?.email,
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(obj),
        }
      );

      const data = await res.json();

      if (res.ok && !data.error) {
        // dispatch(setUserInfo({ user: data?.user }));
        setIsLoading(false);
        handleToastMessage("success", "OTP send successfully");
        setTimer(60);
        setCanResend(false);
        setOtp(["", "", "", ""]);
        inputRefs.current[0]?.focus();
      } else {
        setIsLoading(false);
        handleToastMessage("error", data?.message || "Something went wrong");
      }
    } catch (error: any) {
      setIsLoading(false);
      handleToastMessage("error", error?.message || "Something went wrong");
    }
  };

  return (
    <>
      <div className="md:hidden pt-6 px-4 flex items-center">
        <div
          className="h-10 w-10 border border-[#d6d6d6] rounded-full flex-shrink-0 flex items-center justify-center rotate-180 font-bold"
          onClick={() => {
            router.push("/auth/forget-password");
          }}
        >
          <MdArrowForwardIos />
        </div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-extrabold text-2xl">Verification</h1>
        </div>
      </div>
      <div className="flex sm:h-[80vh] relative mb-20 flex-col items-center md:justify-center gap-8 w-full md:py-0 sm:py-6 md:px-0 sm:px-4 sm:mt-8">
        <h1 className="text-3xl font-extrabold sm:hidden md:block">
          Verification
        </h1>
        <Image
          src="/accoutVerify.svg"
          alt="account-verify"
          height={250}
          width={250}
        />
        <p className="md:text-2xl text-center sm:text-xl text-[#424242]">
          Code has been send to {userInfo?.email}
        </p>
        <div className="flex gap-4">
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              className="md:w-20 md:h-18 sm:w-16 sm:h-14 md:text-2xl sm:text-xl text-center border-2 bg-[#FAFAFA] border-[#EEEEEE] sm:rounded-[16px] md:rounded-3xl focus:outline-none focus:border-[#DB7F2D] focus:bg-transparent"
              value={digit}
              onChange={(e) => handleChange(e, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            />
          ))}
        </div>
        {canResend ? (
          <button
            onClick={handleResend}
            className="text-2xl  text-[#DB7F2D] font-semibold  cursor-pointer"
          >
            Resend Code
          </button>
        ) : (
          <p className="md:text-2xl sm:text-xl text-black">
            Resend code in{" "}
            <span className="inline text-[#DB7F2D]">{timer}</span> s
          </p>
        )}
        <button
          onClick={() => {
            handleSubmit();
          }}
          disabled={isLoading}
          className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl sm:absolute  sm:bottom-0 py-3 md:relative md:bottom-0 w-full transition-opacity duration-200 
            cursor-pointer sm:w-[88%] md:w-[50%]
           `}
        >
          {isLoading ? "Verifying..." : "Verify"}
        </button>
      </div>
    </>
  );
};

export default ForgetPassOtpVerification;
