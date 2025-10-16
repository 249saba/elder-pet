"use client";
import { useAppContext } from "@/context/AppContext";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { MdArrowForwardIos } from "react-icons/md";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { handleToastMessage } from "@/components/toastify";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";
import DotSpinnerSVG from "@/components/other/DotSpinner";
import { GoogleOAuthProvider, useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useApiRequest } from "@/components/utils/backendService/backendCall";

const SignUp = () => {
  const router = useRouter();
  const { setRole } = useAppContext();
  const [showPassword, setShowPassword] = useState(false);
  const [confirmShowPassword, setConfirmShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchParams = useSearchParams();
  const dispatch = useDispatch();
  const {apiRequest}=useApiRequest();
  const roleValue = searchParams.get("role");

  useEffect(() => {
    if (!roleValue) {
      router.replace("/auth/selectiontab");
    }
  }, []);

  const validationSchema = Yup.object({
    name: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email format").required("Email is required"),
    phone: Yup.string()
      .matches(/^\d+$/, "Phone must be only digits")
      .min(10, "Phone must be at least 10 digits")
      .required("Phone is required"),
    password: Yup.string()
      .required("Password is required")
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*])(?=.{8,})/,
        "Password must be at least 8 characters, include uppercase, lowercase, number, and special character"
      ),
    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password"), ""], "Passwords must match")
      .required("Confirm password is required"),
  });

  const handleSubmit = async (values: any) => {
    setIsLoading(true);
    setRole(roleValue);

    const obj = {
      userName: values?.name,
      userType: roleValue == "vet" ? "veternia" : "user",
      phoneNumber: values?.phone,
      email: values?.email,
      password: values?.password,
      confirmPass: values?.confirmPassword,
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(obj),
      });

      const data = await res.json();

      if (res.ok && !data.error) {
        dispatch(setUserInfo({ user: data?.user, role: roleValue, password: values?.password }));
        setIsLoading(false);
        handleToastMessage("success", data?.message);
        router.push("/auth/account-verification");
      } else {
        setIsLoading(false);
        handleToastMessage("error", data?.message || "Something went wrong");
      }
    } catch (error: any) {
      setIsLoading(false);
      handleToastMessage("error", error?.message || "Something went wrong");
    }
  };


  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setIsLoading(true);
        const googleToken = tokenResponse.access_token;

        const body = {
          token: googleToken,
          userType: roleValue == "vet" ? "veternia" : "user",
        };

        const {data,ok} = await apiRequest(
          "auth/google-login","POST",  JSON.stringify(body),
                    {
                      "Content-Type": "application/json",
                    }
        );

        if (ok && !data.error) {
          // dispatch(setUserInfo({ user: data.user, role: roleValue }));
           dispatch(
                    setUserInfo({ user: data?.user, accessToken: data?.accessToken,role: roleValue })
                  );
          handleToastMessage("success", data?.message || "Login successful");
            if (roleValue == "vet") {
                    if (!data?.user?.isVerified && !data?.user?.isCompleted) {
                      router.push("/auth/account-verification");
                    } else if (data?.user?.isVerified && !data?.user?.isCompleted) {
                      router.push("/auth/create-profile?type=create");
                    } else if (
                      data?.user?.isVerified &&
                      data?.user?.isCompleted &&
                      !data?.user?.isCompletedPaymentSetup
                    ) {
                      try {
                        const payload = {
                          email: data?.user?.email,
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
                                Connected_externalAccountId:
                                  data?.Connected_externalAccountId,
                              })
                            );
                            if (data?.onBoardingUrl || data?.onboardingUrl) {
                              router.push(
                                data?.onBoardingUrl
                                  ? data?.onBoardingUrl
                                  : data?.onboardingUrl
                              );
                            }
                          }
                        });
                      } catch (error: any) {
                        handleToastMessage("error", "Something went wrong");
                      }
                    } else if (
                      data?.user?.isCompletedPaymentSetup &&
                      data?.user?.isVerified &&
                      data?.user?.isCompleted &&
                      !data?.user?.isApprove
                    ) {
                      router.push("/auth/review-account");
                    } else if (
                      data?.user?.isCompletedPaymentSetup &&
                      data?.user?.isVerified &&
                      data?.user?.isCompleted &&
                      data?.user?.isApprove
                    ) {
                      router.push("/auth/review-account");
                    }
                  } else {
                    router.push(`/${roleValue}/home`);
                  }
          // router.push("/dashboard");
        } else {
          handleToastMessage("error", data?.message || "Something went wrong");
        }
      } catch (err: any) {
        handleToastMessage("error", err?.message || "Google login failed");
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => {
      handleToastMessage("error", "Google login failed");
    },
  });

  return (

      <>
        <div className="md:hidden pt-6 px-4 flex items-center">
          <div
            className="h-10 w-10 border border-[#d6d6d6] rounded-full flex-shrink-0 flex items-center justify-center rotate-180 font-bold"
            onClick={() => router.push("/auth/selectiontab")}
          >
            <MdArrowForwardIos />
          </div>
          <div className="flex-1 flex justify-center">
            <h1 className="font-extrabold text-2xl">Sign Up</h1>
          </div>
        </div>

        <div className="flex flex-col justify-center w-full md:py-10 sm:py-6 md:px-16 sm:px-4 space-y-9">
          {/* ---- Heading ---- */}
          <div className="space-y-4">
            <h1 className="font-extrabold md:text-2xl sm:text-xl">Create Account</h1>
            <h4 className="text-[#424242] md:text-xl sm:text-md font-normal">
              Helping you care for your aging pets—every <br /> step of the way.
            </h4>
          </div>

          {/* ---- FORM ---- */}
          <Formik
            initialValues={{ name: "", email: "", phone: "", password: "", confirmPassword: "" }}
            validationSchema={validationSchema}
            onSubmit={handleSubmit}
          >
            {() => (
              <Form className="space-y-5">
                {/* Name */}
                <div>
                  <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
                    <Image src="/user.svg" alt="user" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                    <Field type="text" name="name" placeholder="Name" className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent" />
                  </div>
                  <ErrorMessage name="name" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                {/* Email */}
                <div>
                  <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
                    <Image src="/message.svg" alt="email" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                    <Field type="email" name="email" placeholder="Email" className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent" />
                  </div>
                  <ErrorMessage name="email" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                {/* Phone */}
                <div>
                  <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
                    <Image src="/call.svg" alt="phone" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                    <Field type="text" name="phone" placeholder="Phone Number" className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent" />
                  </div>
                  <ErrorMessage name="phone" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                {/* Password */}
                <div>
                  <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
                    <Image src="/lock.svg" alt="lock" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                    <Field type={showPassword ? "text" : "password"} name="password" placeholder="Password" className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent" />
                    <div className="cursor-pointer" onClick={() => setShowPassword((prev) => !prev)}>
                      {showPassword ? (
                        <Image src="/show.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                      ) : (
                        <Image src="/hide.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                      )}
                    </div>
                  </div>
                  <ErrorMessage name="password" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                {/* Confirm Password */}
                <div>
                  <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex items-center gap-6">
                    <Image src="/lock.svg" alt="lock" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                    <Field type={confirmShowPassword ? "text" : "password"} name="confirmPassword" placeholder="Confirm Password" className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent" />
                    <div className="cursor-pointer" onClick={() => setConfirmShowPassword((prev) => !prev)}>
                      {confirmShowPassword ? (
                        <Image src="/show.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                      ) : (
                        <Image src="/hide.svg" alt="hide" height={0} width={0} className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]" />
                      )}
                    </div>
                  </div>
                  <ErrorMessage name="confirmPassword" component="div" className="text-red-500 text-sm mt-1" />
                </div>

                {/* Submit */}
                <button
                  type="submit"
                  className="bg-[#DB7F2D] flex items-center justify-center text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 cursor-pointer"
                >
                  {isLoading ? <DotSpinnerSVG className={"#ffffff"} /> : "Continue"}
                </button>
              </Form>
            )}
          </Formik>

          {/* ---- Divider ---- */}
          <div className="flex items-center justify-center gap-5">
            <div className="h-[2.19px] bg-[#EEEEEE] md:w-[440px] sm:w-[20%]" />
            <p className="font-semibold text-[#757575] md:text-xl sm:text-md">or continue with</p>
            <div className="h-[2.19px] bg-[#EEEEEE] md:w-[440px] sm:w-[20%]" />
          </div>

          {/* ---- Social Buttons ---- */}
          <div className="md:grid md:grid-cols-2 sm:flex sm:items-center sm:justify-center md:gap-10 sm:gap-4">
            <div className="border-2 border-[#EEEEEE] md:rounded-3xl sm:rounded-2xl cursor-pointer flex items-center justify-center md:py-10 sm:px-10 md:px-0 sm:py-6">
              <Image src="/facebook.svg" alt="facebook" height={50} width={50} className="md:h-[50px] md:w-[50px] sm:h-[30px] sm:w-[30px]" />
            </div>
            <div
              onClick={() => googleLogin()}
              className="border-2 border-[#EEEEEE] md:rounded-3xl sm:rounded-2xl cursor-pointer flex items-center justify-center md:py-10 sm:px-10 md:px-0 sm:py-6"
            >
              <Image src="/google.svg" alt="google" height={50} width={50} className="md:h-[50px] md:w-[50px] sm:h-[30px] sm:w-[30px]" />
            </div>
          </div>

          {/* ---- Login Link ---- */}
          <div className="text-center">
            <p className="md:font-extrabold sm:font-normal text-[#757575] md:text-xl sm:text-md">
              Already have an account?{" "}
              <span className="text-[#DB7E2D] inline cursor-pointer" onClick={() => router.push("/auth/login")}>
                Sign in
              </span>
            </p>
          </div>
        </div>
      </>

  );
};

export default SignUp;
