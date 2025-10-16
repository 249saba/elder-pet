"use client";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import DotSpinner from "@/components/other/DotSpinner";
import { useRouter } from "next/navigation";
import { useAppContext } from "@/context/AppContext";
import { MdArrowForwardIos } from "react-icons/md";
import { STORAGE } from "@/data/const";
import { handleToastMessage } from "@/components/toastify";
import { useAppSelector } from "../../../../redux/store";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";

const AccountVerification = () => {
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [timer, setTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const { userInfo } = useAppSelector((state) => state.auth);
  const dispatch = useDispatch();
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
  useEffect(() => {
    if (showModal) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
        setShowModal(false);

        if (userInfo.role == "vet") {
          router.push("/auth/create-profile?type=create");
        } else {
          router.push(`/${userInfo?.role}/home`);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showModal]);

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
    const obj = {
      userId: userInfo?._id,
      otp: otp.join(""),
    };

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}auth/verify-otp`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(obj),
        }
      );

      const data = await res.json();

      if (res.ok && !data.error) {
  
        dispatch(setUserInfo({ accessToken: data?.accessToken }));
        setIsLoading(false);
        setShowModal(true);
      }
      else{
            setIsLoading(false);
      handleToastMessage("error", data?.message || "Something went wrong");
      }
    } catch (error: any) {
      setIsLoading(false);
      handleToastMessage("error", error?.message || "Something went wrong");
    }
  };
  const handleSubmitResend = async () => {
    const obj = {
      userName: userInfo?.userName,
      userType: userInfo?.role,
      phoneNumber: userInfo.phoneNumber,
      email: userInfo?.email,
      confirmPass: userInfo?.password,
      password: userInfo?.password,
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}auth/signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(obj),
      });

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
            router.push("/auth/signup");
          }}
        >
          <MdArrowForwardIos />
        </div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-extrabold text-2xl">Verification</h1>
        </div>
      </div>
      <div className="flex mb-20 flex-col items-center md:justify-center gap-8 w-full md:py-0 sm:py-6 md:px-0 sm:px-4 sm:mt-8">
        <h1 className="text-3xl font-extrabold sm:hidden md:block">
          Verification
        </h1>
        <Image
          src="/accoutVerify.svg"
          alt="account-verify"
          height={250}
          width={250}
        />
        <p className="md:text-2xl sm:text-xl text-[#424242]">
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
              className="md:w-20 md:h-18 sm:w-16 sm:h-14 md:text-2xl sm:text-xl text-center border-2 bg-[#FAFAFA] border-[#EEEEEE] rounded-3xl focus:outline-none focus:border-[#DB7F2D] focus:bg-transparent"
              value={digit}
              onChange={(e) => handleChange(e, idx)}
              onKeyDown={(e) => handleKeyDown(e, idx)}
            />
          ))}
        </div>
        {canResend ? (
          <button
            onClick={handleSubmitResend}
            className="md:text-2xl sm:text-xl text-[#DB7F2D] font-semibold underline cursor-pointer"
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
          onClick={() => handleSubmit()}
          className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 
            cursor-pointer sm:w-full md:w-[50%]
           `}
        >
          Verify
        </button>
        {showModal && (
          <div className="fixed inset-0 flex items-center justify-center bg-[rgba(0,0,0,0.5)] z-50">
            <div className="bg-white rounded-2xl md:p-10 sm:p-6 flex flex-col items-center gap-6 shadow-lg min-w-[320px]">
              <Image
                src="/congratulations.svg"
                alt="congratulations"
                height={0}
                width={0}
                className="md:h-[200px] md:w-[200px] sm:h-[100px] sm:w-[100px]"
              />
              <h2 className="md:text-3xl sm:text-2xl font-extrabold text-[#DB7E2D]">
                Congratulations!
              </h2>
              <p className="md:text-xl sm:text-md text-center text-[#424242]    ">
                Your account is ready to use. You will <br /> be redirected to
                the Home page in a <br /> few seconds..
              </p>
              {isLoading && (
                <div className="flex justify-center items-center">
                  <DotSpinner />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AccountVerification;
