"use client";

import React, { useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { handleToastMessage } from "@/components/toastify";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../../../redux/slices/petSlice";

type FormValues = {
  profileImage: File | null;
  petName: string;
  age: string;
  breed: string;
  condition: string;
  medication: string;
};

export default function CreatePetProfile() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [err, setError] = useState(false);
  const [petData, setPetData] = useState<any>({});
  const dispatch=useDispatch();
  const router = useRouter();
  const { apiRequest } = useApiRequest();

  const formik = useFormik<FormValues>({
    initialValues: {
      profileImage: null,
      petName: "",
      age: "",
      breed: "",
      condition: "",
      medication: "",
    },
    validationSchema: Yup.object({
      petName: Yup.string().required("Pet name is required"),
     age: Yup.string()
    .required("Age is required")
    .matches(
      /^\d+\s*(months?|years?)$/i,
      "Enter a valid age (e.g. '6 months' or '2 years')"
    ),
      breed: Yup.string().required("Breed is required"),
      condition: Yup.string().required("Condition is required"),
      medication: Yup.string().required("Medication is required"),
    }),
    onSubmit: async (values, { resetForm }) => {
      setIsLoading(true);
      if (!values.profileImage) {
        setError(true);
        return;
      }
      const formData = new FormData();
      if (values.profileImage) {
        formData.append("file", values.profileImage);
      }
      formData.append("petName", values.petName);
      formData.append("age", values.age);
      formData.append("breed", values.breed);
      formData.append("health", values.condition);
      formData.append("meditation", values.medication);
      try {
        apiRequest("pet", "POST", formData).then(
          async ({data, ok}) => {
            // const data = await res.json();
            if (ok && !data.error) {
              setIsLoading(false);
              dispatch(setPetInfo({petInfo:data}))
              setPetData(data);
              setShowModal(true);
              resetForm();
              setProfilePreview(null);
              handleToastMessage("success", data?.message);
            } else {
              setIsLoading(false);
              handleToastMessage(
                "error",
                data?.message || "Something went wrong"
              );
            }

            // if (roleValue === "create") {
            //   router.push("/auth/review-account");
            // }
          }
        );
      } catch (error: any) {
        handleToastMessage("error", error?.message || "Something went wrong");
      }
    },
  });

  const handleFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      formik.setFieldValue("profileImage", file);
      setProfilePreview(URL.createObjectURL(file));
    }
  };

  return (
    <div className="w-full px-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="sm:font-bold md:font-extrabold text-[#212121] text-xl">
            Add Your Pet
          </h2>
          <p className="sm:text-sm md:text-base sm:w-full md:w-[80%] text-[#424242] mt-1">
            Enter basic detail Name, age, breed, health info, and care notes to
            personalize tracking.
          </p>
        </div>
      </div>

      <div className="relative w-[150px] h-[150px] mx-auto bg-[#F4F4F4] flex items-center justify-center rounded-full">
        <img
          src={profilePreview || "/profile.svg"}
          alt="Profile"
          className={`rounded-full object-cover ${
            profilePreview ? "w-full h-full" : "w-[130px] h-[130px]"
          }`}
        />

        <div
          onClick={handleFileSelect}
          className="absolute bottom-5 -right-0.5 cursor-pointer"
        >
          <img src="/basil_edit_addprofile.svg" className="w-8 h-8" />
        </div>

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      {err ? <p className="text-red-700">Profile image is required</p> : ""}
      {/* Form */}
      <form onSubmit={formik.handleSubmit} className="space-y-6 mt-10">
        <InputField
          icon={<img src="/map_pet-store.svg" className="w-8 h-8" />}
          placeholder="Pet Name"
          name="petName"
          value={formik.values.petName}
          onChange={formik.handleChange}
          error={formik.touched.petName && formik.errors.petName}
        />
        <InputField
          icon={<img src="/age.svg" className="w-8 h-8" />}
          placeholder="Enter Age"
          name="age"
          type="text"
          value={formik.values.age}
          onChange={formik.handleChange}
          error={formik.touched.age && formik.errors.age}
        />
        <InputField
          icon={<img src="/age.svg" className="w-8 h-8" />}
          placeholder="Breed"
          name="breed"
          value={formik.values.breed}
          onChange={formik.handleChange}
          error={formik.touched.breed && formik.errors.breed}
        />
        <InputField
          icon={<img src="/mage_heart-health-fill.svg" className="w-8 h-8" />}
          placeholder="Health Condition"
          name="condition"
          value={formik.values.condition}
          onChange={formik.handleChange}
          error={formik.touched.condition && formik.errors.condition}
        />
        <InputField
          icon={<img src="/game-icons_medicines.svg" className="w-8 h-8" />}
          placeholder="Select Medication"
          name="medication"
          value={formik.values.medication}
          onChange={formik.handleChange}
          error={formik.touched.medication && formik.errors.medication}
        />

        <button
          type="submit"
          className={`w-full bg-[#DB7F2D] cursor-pointer text-[#FFFFFF] font-extrabold text-base py-2 rounded-[10px] mb-10 mt-4 hover:bg-[#c66c24] ${
            formik.isValid && formik.dirty ? "opacity-100" : "opacity-60"
          }`}
        >
      {isLoading?"Saving...":"Save Changes"}    
        </button>
      </form>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white flex items-center flex-col gap-3 rounded-[20px] w-[90%] max-w-[350px] p-6">
            <img src="/Catdog-pana.svg" className="w-[130px] h-[100px]" />
            <p className="text-[#DB7F2D] font-bold text-xl px-5 text-center">
              Pet Successfully Added!
            </p>
            <p className="text-[#424242] font-semibold text-sm text-center">
              Your pet's profile is ready. You can now start tracking daily
              wellness, view trends, and access personalized care features.
            </p>
            <div className="flex w-full flex-col justify-between gap-4">
              <button
                onClick={() => {
                  setShowModal(false);
                  router.push(`/user/pet/pet-details/${petData?._id}/pet-log`);
                }}
                className="px-4 py-2 w-full cursor-pointer font-semibold rounded-[15.26px] bg-[#DB7F2D] border-[1.53px] text-[#FFFFFF]"
              >
                Continue
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 w-full cursor-pointer rounded-[15.26px] bg-[#DB7F2D] border-[1.53px] text-[#FFFFFF] font-semibold"
              >
                Add More Pet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

type InputFieldProps = {
  icon: React.ReactNode;
  placeholder: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string | false;
  type?: string 
};

const InputField = ({
  icon,
  placeholder,
  name,
  value,
  onChange,
  error,
  type

}: InputFieldProps) => (
  <div>
    <div className="flex items-center h-[60px] px-4 py-3 sm:bg-[#F3F3F3] md:bg-[#FAFAFA] sm:rounded-[10px] md:rounded-[15px] text-sm focus-within:border border-[#DB7E2D]">
      <div className="text-gray-500 mr-3">{icon}</div>
      <input
        type={type?type:"text"}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="w-full bg-transparent outline-none sm:placeholder:text-[#797979] md:placeholder:text-[#212121]/50"
      />
    </div>
    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
  </div>
);
