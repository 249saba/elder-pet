"use client";

import { useRef, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useApiRequest } from "../utils/backendService/backendCall";
import { handleToastMessage } from "../toastify";

const validationSchema = Yup.object({
  title: Yup.string()
    .required("Title is required")
    .min(3, "Title must be at least 3 characters"),
  description: Yup.string()
    .required("Problem description is required")
    .min(10, "Description must be at least 10 characters"),
  image: Yup.mixed().required("Please upload one image"),
});

type ImageFile = {
  file: File;
  preview: string;
};

export default function HelpAndSupport() {
  const [image, setImage] = useState<ImageFile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { apiRequest } = useApiRequest();

  const formik = useFormik({
    initialValues: {
      title: "",
      description: "",
      image: null as File | null,
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      setIsLoading(true);
      try {
        const formData = new FormData();
        formData.append("title", values.title);
        formData.append("description", values.description);

        if (values.image) {
          formData.append("file", values.image);
        }

        const { ok, data } = await apiRequest(`support/`, "POST", formData);

        setIsLoading(false);
        if (ok && !data?.error) {
          handleToastMessage("success", "Submitted successfully");
          resetForm();
          setImage(null);
        } else {
          handleToastMessage("error", data?.message || "Something went wrong");
        }
      } catch (error: any) {
        setIsLoading(false);
        handleToastMessage("error", error?.message || "Something went wrong");
      }
    },
  });

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const newImage: ImageFile = {
        file,
        preview: URL.createObjectURL(file),
      };
      setImage(newImage);
      formik.setFieldValue("image", file);
    }
  };

  return (
    <form
      className="md:mt-10 sm:mt-5 md:px-8 sm:px-4 w-full space-y-6"
      onSubmit={formik.handleSubmit}
    >
 
      <div className="relative w-full">
        <input
          type="text"
          name="title"
          placeholder="Title"
          value={formik.values.title}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="w-full bg-[#FAFAFA] text-[#212121] md:border md:border-[#DB7E2D] rounded-[10px] px-4 py-3 outline-[#DB7E2D]"
        />
        {formik.touched.title && formik.errors.title && (
          <p className="text-red-500 text-sm mt-1">{formik.errors.title}</p>
        )}
      </div>


      <div className="relative">
        <textarea
          rows={6}
          name="description"
          placeholder="Write your problem here"
          value={formik.values.description}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          className="w-full bg-[#FAFAFA] text-[#212121] border border-[#FAFAFA] rounded-[10px] px-4 py-3 focus:outline-[#DB7E2D]"
        />
        {formik.touched.description && formik.errors.description && (
          <p className="text-red-500 text-sm mt-1">
            {formik.errors.description}
          </p>
        )}
      </div>

      <div className="flex gap-4 mt-4">
        {image ? (
          <div className="relative w-[110px] h-[100px] overflow-hidden bg-white">
            <img
              src={image.preview}
              alt="Uploaded"
              className="object-cover rounded-[19.37px]"
            />
          </div>
        ) : (
          <div
            className="relative w-[110px] h-[100px] flex items-center justify-center cursor-pointer border border-[#DADADA] rounded-[19.37px] bg-gray-100"
            onClick={handleUploadClick}
          >
            <img
              src="/placeholder-icon.svg"
              alt="Upload"
              width={32}
              height={32}
            />
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {formik.touched.image && formik.errors.image && (
        <p className="text-red-500 text-sm mt-1">{formik.errors.image}</p>
      )}

      
      <button
        type="submit"
        disabled={isLoading}
        className="w-full sm:mt-52 md:mb-28 cursor-pointer md:mt-16 bg-[#DB7F2D] text-white text-lg py-[10px] rounded-[10px] font-extrabold"
      >
        {isLoading ? "Submitting..." : "Submit"}
      </button>
    </form>
  );
}
