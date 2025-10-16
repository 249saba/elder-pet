"use client";

import DeletePetModal from "@/components/Modal/DeletePet";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import React, { useState, useRef } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { handleToastMessage } from "@/components/toastify";
import { format } from "date-fns";

export default function EditPetProfile() {
  const [profileFile, setProfileFile] = useState<File | null>(null); // store actual file
  const [previewUrl, setPreviewUrl] = useState<string | null>(null); // store preview URL
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { id }: any = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const date = new Date();
  const { apiRequest } = useApiRequest();

  const name = searchParams.get("name") || "";
  const age = searchParams.get("age") || "";
  const profile = searchParams.get("profile") || "";
  const breed = searchParams.get("breed") || "";
  const disease = searchParams.get("disease") || "";
  const medication = searchParams.get("Medication") || "";

  // Formik setup
  const formik = useFormik({
    initialValues: {
      petName: name,
      age: age,
      breed: breed,
      condition: disease,
      medication: medication,
    },
    validationSchema: Yup.object({
      petName: Yup.string().required("Pet name is required"),
      age: Yup.string().required("Age is required"),
      breed: Yup.string().required("Breed is required"),
      condition: Yup.string().required("Health condition is required"),
      medication: Yup.string().required("Medication is required"),
    }),
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const formData = new FormData();
        formData.append("id", id);
        formData.append("petName", values.petName);
        formData.append("age", values.age);
        formData.append("breed", values.breed);
        formData.append("health", values.condition);
        formData.append("meditation", values.medication);

        if (profileFile) {
          formData.append("file", profileFile);
        } else if (profile) {
          formData.append("file", profile);
        }

        const { ok, data } = await apiRequest(`pet/${id}`, "PUT", formData);

        if (ok) {
          handleToastMessage("success", "Profile updated successfully!");
          router.push(
            `/user/pet/pet-details/${id}?date=${format(date, "yyyy-MM-dd")}`
          );
        } else {
          handleToastMessage("error", data?.message || "Update failed");
        }
      } catch (error: any) {
        handleToastMessage("error", "Something went wrong");
      } finally {
        setSubmitting(false);
      }
    },
  });

  const handleEditClick = () => fileInputRef.current?.click();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setProfileFile(file); // keep file for uploading
      setPreviewUrl(URL.createObjectURL(file)); // preview only
    }
  };

  return (
    <div className="w-full px-6 ">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="sm:font-bold md:font-extrabold text-[#212121] text-xl">
            Edit Your Pet’s Profile
          </h2>
          <p className="sm:text-sm md:text-base sm:w-full md:w-[80%] text-[#424242] mt-1">
            Enter basic details like Name, age, breed, health info, and care
            notes.
          </p>
        </div>
        <div
          className="w-10 sm:hidden md:flex h-10 flex rounded-full items-center justify-center bg-[#FFFFFF] border-[1.59px] border-[#00000029]"
          onClick={() => setShowDeleteModal(true)}
        >
          <img className=" text-2xl cursor-pointer w-7 h-7" src="/Trash.svg" />
        </div>
      </div>

      {/* Profile Image */}
      <div className="relative w-[150px] h-[150px] mx-auto bg-[#F4F4F4] flex items-center justify-center rounded-full">
        <img
          src={previewUrl || profile || "/profile.svg"}
          alt="Profile"
          className={`rounded-full object-cover ${
            previewUrl || profile ? "w-full h-full" : "w-[130px] h-[130px]"
          }`}
        />

        <div
          onClick={handleEditClick}
          className="absolute bottom-5 -right-0.5 cursor-pointer "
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

      {/* Form */}
      <form onSubmit={formik.handleSubmit} className="space-y-8 mt-10">
        <InputField
          icon={<img src="/map_pet-store.svg" className="w-8 h-8" />}
          placeholder="Pet Name"
          name="petName"
          value={formik.values.petName}
          onChange={formik.handleChange}
        />
        {formik.touched.petName && formik.errors.petName && (
          <p className="text-red-500 text-sm">{formik.errors.petName}</p>
        )}

        <InputField
          icon={<img src="/age.svg" className="w-8 h-8" />}
          placeholder="Enter Age"
          name="age"
          value={formik.values.age}
          onChange={formik.handleChange}
        />
        {formik.touched.age && formik.errors.age && (
          <p className="text-red-500 text-sm">{formik.errors.age}</p>
        )}

        <InputField
          icon={<img src="/age.svg" className="w-8 h-8" />}
          placeholder="Breed"
          name="breed"
          value={formik.values.breed}
          onChange={formik.handleChange}
        />
        {formik.touched.breed && formik.errors.breed && (
          <p className="text-red-500 text-sm">{formik.errors.breed}</p>
        )}

        <InputField
          icon={<img src="/mage_heart-health-fill.svg" className="w-8 h-8" />}
          placeholder="Health Condition"
          name="condition"
          value={formik.values.condition}
          onChange={formik.handleChange}
        />
        {formik.touched.condition && formik.errors.condition && (
          <p className="text-red-500 text-sm">{formik.errors.condition}</p>
        )}

        <InputField
          icon={<img src="/game-icons_medicines.svg" className="w-8 h-8" />}
          placeholder="Select Medication"
          name="medication"
          value={formik.values.medication}
          onChange={formik.handleChange}
        />
        {formik.touched.medication && formik.errors.medication && (
          <p className="text-red-500 text-sm">{formik.errors.medication}</p>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={formik.isSubmitting}
          className={`w-full bg-[#DB7F2D] text-[#FFFFFF] cursor-pointer font-extrabold text-base sm:py-3 md:py-2 rounded-[10px] mb-10 mt-4 hover:bg-[#c66c24] ${
            formik.isValid ? "opacity-100" : "opacity-60"
          }`}
        >
          {formik.isSubmitting ? "Saving..." : "Save Changes"}
        </button>
      </form>

      {/* Delete Modal */}
      {showDeleteModal && (
        <DeletePetModal setShowDeleteModal={setShowDeleteModal} id={id} />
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
};

const InputField = ({
  icon,
  placeholder,
  name,
  value,
  onChange,
}: InputFieldProps) => (
  <div className="flex items-center h-[60px] px-4 py-3 sm:bg-[#F3F3F3] md:bg-[#FAFAFA] sm:rounded-[10px] md:rounded-[15px] text-sm focus-within:border border-[#DB7E2D]">
    <div className="text-gray-500 mr-3">{icon}</div>
    <input
      type="text"
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full bg-transparent outline-none sm:placeholder:text-[#797979] md:placeholder:text-[#212121]/50"
    />
  </div>
);
