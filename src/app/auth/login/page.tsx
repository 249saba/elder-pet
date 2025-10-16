"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { MdArrowForwardIos } from "react-icons/md";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { handleToastMessage } from "@/components/toastify";
import { useAppSelector } from "../../../../redux/store";
import { useDispatch } from "react-redux";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { useApiRequest } from "@/components/utils/backendService/backendCall";

const LoginSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
});

const Login = () => {
  const router = useRouter();
  const { userInfo } = useAppSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { apiRequest } = useApiRequest();
  useEffect(() => {
    if (!userInfo?.role) {
      router.replace("/auth/selectiontab");
    }
  }, []);
  const handleSubmit = async (values: any) => {
    setIsLoading(true);
    const obj = {
      userType: userInfo?.role == "vet" ? "veternia" : "user",
      email: values?.email,
      password: values?.password,
    };

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(obj),
      });

      const data = await res.json();
      if (res.ok && !data.error) {
        setIsLoading(false);
        dispatch(
          setUserInfo({ user: data?.user, accessToken: data?.accessToken })
        );

        handleToastMessage("success", data?.message);

        if (userInfo?.role == "vet") {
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
          router.push(`/${userInfo?.role}/home`);
        }

        // router.push(`/${userInfo?.role}/home`);
      } else {
        if (
          data?.message == "Please complete your profile before logging in."
        ) {
          router.push("/auth/create-profile?type=create");
        }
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
          className="h-10 w-10 border border-[#d6d6d6] rounded-full flex-shrink-0 flex items-center justify-center rotate-180 font-bold cursor-pointer"
          onClick={() => {
            router.push("/auth/signup");
          }}
        >
          <MdArrowForwardIos />
        </div>
        <div className="flex-1 flex justify-center">
          <h1 className="font-extrabold text-2xl">Sign In</h1>
        </div>
      </div>

      <div className="flex flex-col justify-center w-full md:py-10 sm:py-6 md:px-16 sm:px-4 space-y-9">
        <div className="space-y-4 ">
          <h1 className="font-extrabold md:text-2xl sm:text-xl">
            Welcome Back👏
          </h1>
          <h4 className="text-[#424242] md:text-xl sm:text-md font-normal ">
            Please Sign In to get started
          </h4>
        </div>

        <Formik
          initialValues={{ email: "", password: "" }}
          validationSchema={LoginSchema}
          onSubmit={(values) => {
            handleSubmit(values);
          }}
        >
          {({ isSubmitting }) => (
            <Form className="space-y-5">
              <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex flex-col">
                <div className="flex items-center gap-6">
                  <Image
                    src="/message.svg"
                    alt="email"
                    height={0}
                    width={0}
                    className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
                  />
                  <Field
                    type="email"
                    name="email"
                    className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent"
                    placeholder="Email"
                  />
                </div>
                <ErrorMessage
                  name="email"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              <div className="w-full bg-[#FAFAFA] py-3 px-5 rounded-xl flex flex-col">
                <div className="flex items-center gap-6">
                  <Image
                    src="/lock.svg"
                    alt="lock"
                    height={0}
                    width={0}
                    className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
                  />
                  <Field
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className="w-full py-2 md:text-xl sm:text-md focus:outline-none bg-transparent"
                    placeholder="Password"
                  />
                  <div
                    className="cursor-pointer"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? (
                      <Image
                        src="/show.svg"
                        alt="hide"
                        height={0}
                        width={0}
                        className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
                      />
                    ) : (
                      <Image
                        src="/hide.svg"
                        alt="hide"
                        height={0}
                        width={0}
                        className="md:h-[30px] md:w-[30px] sm:h-[20px] sm:w-[20px]"
                      />
                    )}
                  </div>
                </div>
                <ErrorMessage
                  name="password"
                  component="div"
                  className="text-red-500 text-sm mt-1"
                />
              </div>

              <div className="flex justify-end">
                <p
                  className="md:text-xl sm:text-md text-[#FF2121] cursor-pointer"
                  onClick={() => {
                    router.push("/auth/forget-password");
                  }}
                >
                  Forgot password?
                </p>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 ${
                  isLoading ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                Continue
              </button>
            </Form>
          )}
        </Formik>

        <div className="flex items-center justify-center gap-5">
          <div className="h-[2.19px] bg-[#EEEEEE] md:w-[440px] sm:w-[20%]" />
          <p className="font-semibold text-[#757575] md:text-xl sm:text-md">
            or continue with
          </p>
          <div className="h-[2.19px] bg-[#EEEEEE] md:w-[440px] sm:w-[20%]" />
        </div>

        <div className="md:grid md:grid-cols-2 sm:flex sm:items-center sm:justify-center md:gap-10 sm:gap-4">
          <div className="border-2 border-[#EEEEEE] md:rounded-3xl sm:rounded-2xl cursor-pointer flex items-center justify-center md:py-10 sm:px-10 md:px-0 sm:py-6">
            <Image
              src="/facebook.svg"
              alt="facebook"
              height={50}
              width={50}
              className="md:h-[50px] md:w-[50px] sm:h-[30px] sm:w-[30px]"
            />
          </div>
          <div className="border-2 border-[#EEEEEE] md:rounded-3xl sm:rounded-2xl cursor-pointer flex items-center justify-center md:py-10 sm:px-10 md:px-0 sm:py-6">
            <Image
              src="/google.svg"
              alt="google"
              height={50}
              width={50}
              className="md:h-[50px] md:w-[50px] sm:h-[30px] sm:w-[30px]"
            />
          </div>
        </div>

        <div className="text-center">
          <p className="md:font-extrabold sm:font-normal text-[#757575] md:text-xl sm:text-md ">
            Don&apos;t have an account?{" "}
            <span
              className="text-[#DB7E2D] inline cursor-pointer"
              onClick={() => {
                router.push("/auth/signup");
              }}
            >
              Sign up
            </span>
          </p>
        </div>
      </div>
    </>
  );
};

export default Login;
