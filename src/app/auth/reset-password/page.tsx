"use client";
import Image from "next/image";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MdArrowForwardIos } from "react-icons/md";
import { useFormik } from "formik";
import * as Yup from "yup";
import { handleToastMessage } from "@/components/toastify";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { useAppSelector } from "../../../../redux/store";
import { useDispatch } from "react-redux";

const ResetPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [confirmShowPassword, setConfirmShowPassword] = useState(false);
  const {userInfo}=useAppSelector((state)=>state.auth)
  const router = useRouter();
  const dispatch=useDispatch();


  const validationSchema = Yup.object({
    password: Yup.string()
      .min(6, "Password must be at least 6 characters")
      .required("Password is required"),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords must match")
      .required("Confirm Password is required"),
  });

  const formik = useFormik({
    initialValues: {
      password: "",
      confirmPassword: "",
    },
    validationSchema,
    onSubmit: async (values) => {
        setIsLoading(true);
        const obj = {
          userId: userInfo?._id,
          newPassword:values.password
        };
        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}auth/reset-password`,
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
            setIsLoading(false);
            // dispatch(setUserInfo({ user: data?.user }));
              router.push("/auth/success");
            handleToastMessage("success", data?.message);
          
            // router.push("/auth/account-verification");
          } else {
             setIsLoading(false);
            handleToastMessage("error", data?.message || "Something went wrong");
          }
        } catch (error: any) {
           setIsLoading(false);
          handleToastMessage("error", error?.message || "Something went wrong");
        }
    
      },
  });

  return (
    <>
      <div className="md:hidden pt-6 px-4 flex items-center">
        <div
          className="h-10 w-10 border border-[#d6d6d6] rounded-full flex-shrink-0 flex items-center justify-center rotate-180 font-bold"
          onClick={() => {
            router.push("/auth/forget-otp-verification");
          }}
        >
          <MdArrowForwardIos />
        </div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-extrabold text-2xl">Reset Password</h1>
        </div>
      </div>

      <form
        onSubmit={formik.handleSubmit}
        className="flex mb-40 flex-col items-center md:justify-center gap-8 w-full md:py-0 sm:py-6 md:px-0 sm:px-4 sm:mt-8"
      >
        <h1 className="text-2xl font-extrabold sm:hidden md:block">
          Reset Password
        </h1>
        <Image src="/resetPass.svg" alt="reset-password" height={250} width={250} />
        <p className="md:text-2xl sm:text-xl text-[#424242]">Create Your New Password</p>

        {/* Password Field */}
        <div className="md:w-[50%] sm:w-full">
          <div className="bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
            <Image
              src="/lock.svg"
              alt="lock"
              height={0}
              width={0}
              className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
            />
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent"
              placeholder="Password"
            />
            <div className="cursor-pointer" onClick={() => setShowPassword((prev) => !prev)}>
              {showPassword ? (
                <Image src="/show.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
              ) : (
                <Image src="/hide.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
              )}
            </div>
          </div>
          {formik.touched.password && formik.errors.password && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.password}</p>
          )}
        </div>

        {/* Confirm Password Field */}
        <div className="md:w-[50%] sm:w-full">
          <div className="bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
            <Image
              src="/lock.svg"
              alt="lock"
              height={0}
              width={0}
              className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
            />
            <input
              type={confirmShowPassword ? "text" : "password"}
              name="confirmPassword"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent"
              placeholder="Confirm Password"
            />
            <div
              className="cursor-pointer"
              onClick={() => setConfirmShowPassword((prev) => !prev)}
            >
              {confirmShowPassword ? (
                <Image src="/show.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
              ) : (
                <Image src="/hide.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
              )}
            </div>
          </div>
          {formik.touched.confirmPassword && formik.errors.confirmPassword && (
            <p className="text-red-500 text-sm mt-2">{formik.errors.confirmPassword}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 
            sm:w-full md:w-[50%] ${isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          {isLoading ? "Updating..." : "Update"}
        </button>
      </form>
    </>
  );
};

export default ResetPassword;
