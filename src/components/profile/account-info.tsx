"use client";

import { useState } from "react";
import { IoPerson } from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import { FaPhoneAlt } from "react-icons/fa";
import { useAppSelector } from "../../../redux/store";
import { useFormik } from "formik";
import * as Yup from "yup";
import axios from "axios";
import { useApiRequest } from "../utils/backendService/backendCall";
import { handleToastMessage } from "../toastify";
import { useDispatch } from "react-redux";
import { removeUserInfo, setUserInfo } from "../../../redux/slices/authSlice";
import { useRouter } from "next/navigation";

export default function AccountInformation() {
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { userInfo } = useAppSelector((state) => state.auth);
  const { apiRequest } = useApiRequest();
  const router = useRouter();
  const dispatch = useDispatch();

  const validationSchema = Yup.object({
    userName: Yup.string().required("Name is required"),
    email: Yup.string().email("Invalid email").required("Email is required"),
    phoneNumber: Yup.string()
      .matches(/^\+?[0-9]{7,15}$/, "Invalid phone number")
      .required("Phone number is required"),
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      userName: userInfo?.userName || "",
      email: userInfo?.email || "",
      phoneNumber: userInfo?.phoneNumber || "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      setIsLoading(true);
      try {
        // const formData = new FormData();
        // formData.append("userName", values.userName);
        // formData.append("email", values.email);
        // formData.append("phoneNumber", values.phoneNumber);
        const payload={
          userName:values.userName,
          phoneNumber:values.phoneNumber
        }

        apiRequest("users/edit-profile","PATCH", JSON.stringify(payload), {
            "Content-Type": "application/json",
          },).then(
          async ({ ok, data }) => {
            if (ok && !data.error) {
              dispatch(setUserInfo({ userName: data?.user?.userName ,phoneNumber:data?.user?.phoneNumber}));
              setIsLoading(false);

              handleToastMessage("success", data?.message);
            } else {
              setIsLoading(false);
              handleToastMessage("error", data?.message);
            }
          }
        );
      } catch (error) {
        handleToastMessage("error", "Failed to update account");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleDeleteAccount = () => {
    apiRequest("users/delete-profile", "DELETE").then(({ ok, data }) => {
      if (ok && !data.error) {
        dispatch(removeUserInfo());
        handleToastMessage("success", "Account deleted successfully");
        router.push("/auth/selectiontab");
      } else {
        handleToastMessage("error", "Failed to delete account");
      }
    });
    setShowDeleteModal(false);
  };

  return (
    <div className="flex-1 sm:px-6 sm:py-4 md:p-8 w-full">
      <div>
        <h1 className="md:text-xl sm:text-lg text-[#212121] sm:font-bold md:font-extrabold">
          Edit Your Account
        </h1>
        <p className="md:text-lg sm:text-sm text-[#424242] my-5">
          Helping you care for your aging pets—every step
          <br />
          of the way.
        </p>
      </div>

      <form
        onSubmit={formik.handleSubmit}
        className="mt-10 w-full space-y-6"
        noValidate
      >
        <div className="relative w-full">
          <input
            type="text"
            name="userName"
            placeholder="Adam Scott"
            value={formik.values.userName}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full bg-[#FAFAFA] sm:text-sm md:text-base text-[#212121] pl-10 border ${
              formik.touched.userName && formik.errors.userName
                ? "border-red-500"
                : "border-[#DB7E2D]"
            } rounded-[10px] px-4 sm:py-4 md:py-3 outline-[#DB7E2D]`}
          />
          <IoPerson className="absolute sm:top-4 md:top-3.5 left-3 text-[#9E9E9E]" />
          {formik.touched.userName && formik.errors.userName && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.userName}
            </p>
          )}
        </div>

        <div className="relative">
          <input
            type="email"
            name="email"
            placeholder="info@adamscott.com"
            value={formik.values.email}
            // onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full bg-[#FAFAFA] sm:text-sm md:text-base text-[#212121] pl-10 border ${
              formik.touched.email && formik.errors.email
                ? "border-red-500"
                : "border-[#FAFAFA]"
            } rounded-[10px] px-4 sm:py-4 md:py-3 focus:outline-[#DB7E2D]`}
          />
          <MdEmail className="absolute top-4 left-3 text-[#9E9E9E]" />
          {formik.touched.email && formik.errors.email && (
            <p className="text-red-500 text-sm mt-1">{formik.errors.email}</p>
          )}
        </div>

        <div className="relative">
          <input
            type="tel"
            name="phoneNumber"
            placeholder="+371 123456789"
            value={formik.values.phoneNumber}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className={`w-full pl-10 sm:text-sm md:text-base text-[#212121] bg-[#FAFAFA] border ${
              formik.touched.phoneNumber && formik.errors.phoneNumber
                ? "border-red-500"
                : "border-[#FAFAFA]"
            } rounded-[10px] px-4 sm:py-4 md:py-3 focus:outline-[#DB7E2D]`}
          />
          <FaPhoneAlt className="absolute top-3.5 left-3 text-[#9E9E9E]" />
          {formik.touched.phoneNumber && formik.errors.phoneNumber && (
            <p className="text-red-500 text-sm mt-1">
              {formik.errors.phoneNumber}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="md:w-full sm:w-[87%] bg-[#DB7F2D] sm:absolute md:relative text-lg cursor-pointer text-[#FFFFFF] sm:py-4 md:py-3 sm:bottom-20 md:top-20 rounded-[10px] sm:font-semibold md:font-extrabold disabled:opacity-50"
        >
          {isLoading ? "Updating..." : "Update"}
        </button>

        <p
          onClick={() => setShowDeleteModal(true)}
          className="md:w-full sm:w-[87%] text-center sm:absolute md:relative text-[#DB2D2D] sm:bottom-14 cursor-pointer md:font-extrabold text-lg"
        >
          Delete Account?
        </p>
      </form>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/20 flex items-center justify-center">
          <div className="bg-white rounded-[20px] w-[90%] max-w-[330px] p-6">
            <h2 className="text-xl text-center font-bold text-[#212121] mb-4">
              Delete Account?
            </h2>
            <div className="px-5 mb-3 bg-[#CACACA] h-[1px] w-full" />
            <p className="text-[#424242] font-medium mb-6 px-5 text-center">
              Are you sure you want to delete this account?
            </p>
            <div className="flex justify-between gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 w-[140px] cursor-pointer rounded-[10px] shadow-[5.66px_11.31px_33.94px_0_rgba(36, 107, 253, 0.25)] border border-[#DB2D2D] text-[#DB2D2D] hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                className="px-4 py-2 w-[140px] cursor-pointer rounded-[10px] bg-[#DB2D2D] text-white font-bold hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
