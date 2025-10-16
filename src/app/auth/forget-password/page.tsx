"use client";
import Image from "next/image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MdArrowForwardIos } from "react-icons/md";
import { useFormik } from "formik";
import * as Yup from "yup";
import { handleToastMessage } from "@/components/toastify";
import { useDispatch } from "react-redux";
import { setUserInfo } from "../../../../redux/slices/authSlice";

const ForgetPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  const validationSchema = Yup.object({
    email: Yup.string()
      .email("Invalid email format")
      .required("Email is required"),
  });

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema,

    onSubmit: async (values) => {
      setIsLoading(true);
      const obj = {
        email: values?.email,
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
          dispatch(setUserInfo({ user: data?.user }));
          handleToastMessage("success", data?.message);
          router.push("/auth/forget-otp-verification");
          // router.push("/auth/account-verification");
        } else {
          handleToastMessage("error", data?.message || "Something went wrong");
        }
      } catch (error: any) {
        handleToastMessage("error", error?.message || "Something went wrong");
      }
      setTimeout(() => {
        setIsLoading(false);
      }, 5000);
    },
  });

  return (
    <>
      <div className="md:hidden mb-10 pt-6 px-4 flex items-center">
        <div
          className="h-10 w-10 border border-[#d6d6d6] rounded-full flex-shrink-0 flex items-center justify-center rotate-180 font-bold"
          onClick={() => {
            router.push("/auth/login");
          }}
        >
          <MdArrowForwardIos />
        </div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-extrabold text-2xl">Forgot Password</h1>
        </div>
      </div>

      <form
        onSubmit={formik.handleSubmit}
        className="flex mb-10 flex-col items-center md:justify-center gap-8 w-full md:py-0 sm:py-6 md:px-0 sm:px-4 sm:mt-8"
      >
        <h1 className="text-3xl font-extrabold sm:hidden md:block">
          Forgot Password
        </h1>
        <Image
          src="/forgetPass.svg"
          alt="forget-password"
          height={0}
          width={0}
          className="md:h-[250px] md:w-[250px] sm:h-[200px] sm:w-[200px]"
        />
        <p className="md:text-2xl sm:text-xl text-[#424242] text-center">
          Enter your email to reset your password.
        </p>

        <div className="md:w-[50%] sm:w-full">
          <div className="bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
            <Image
              src="/message.svg"
              alt="email"
              height={0}
              width={0}
              className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
            />
            <input
              type="email"
              name="email"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent"
              placeholder="Email"
            />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.email}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 
            sm:w-full md:w-[50%] ${
              isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
            }`}
        >
          {isLoading ? "Verifying..." : "Verify"}
        </button>
      </form>
    </>
  );
};

export default ForgetPassword;
