"use client";
import { useRouter, useSearchParams } from "next/navigation";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { useState } from "react";
import { handleToastMessage } from "@/components/toastify";
import DotSpinnerSVG from "@/components/other/DotSpinner";

export default function AddNotes() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const { apiRequest } = useApiRequest();

  const validationSchema = Yup.object({
    notes: Yup.string().trim().required("Notes are required"),
  });

  return (
    <div className="w-full flex flex-col sm:py-2 sm:px-4 md:p-6">
      <p className="font-bold w-full text-lg text-[#212121]">
        Add Session Notes
      </p>
      <p className="font-sm text-[#424242] sm:font-normal md:font-medium">
        Add your session notes for later use!
      </p>

      <Formik
        initialValues={{ notes: "" }}
        validationSchema={validationSchema}
        onSubmit={(values) => {
          setIsLoading(true);
          const obj = {
            notes: values.notes,
          };

          apiRequest(
            `booking/add-booking-notes/${bookingId}`,
            "PUT",
            JSON.stringify(obj),
            { "Content-Type": "application/json" }
          ).then(({ ok, data }) => {
            if (ok && !data.error) {
              handleToastMessage("success", data?.message);
              router.push("/user/profile/my-consultation/Active?type=user");
              setIsLoading(false);
            } else {
              handleToastMessage(
                "error",
                data?.message || "Something went wrong"
              );
              setIsLoading(false);
            }
          });
        }}
      >
        {({ errors, touched }) => (
          <Form className="w-full">
            <Field
              as="textarea"
              name="notes"
              rows={4}
              placeholder="Write Here"
              className={`p-2 mt-4 w-full rounded-[10px] bg-[#FFFFFF] shadow-[0_0_12px_0_rgba(0,0,0,0.08)] placeholder:text-[#9E9E9E] ${
                errors.notes && touched.notes ? "border border-red-500" : ""
              }`}
            />
            <ErrorMessage
              name="notes"
              component="div"
              className="text-red-500 text-sm mt-1"
            />

            <button
              type="submit"
              className="flex sm:absolute md:relative sm:bottom-[10%] sm:w-[90%] md:w-full sm:font-semibold md:font-extrabold text-[#FFFFFF] cursor-pointer rounded-[10px] mt-20 items-center bg-[#DB7F2D] justify-center py-2 w-full"
            >
              {isLoading ? <DotSpinnerSVG className="#fffff"/> : "Save"}
            </button>
          </Form>
        )}
      </Formik>
    </div>
  );
}
