"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import WorkingHoursModal from "../Modal/WorkingHoursModal";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { handleToastMessage } from "../toastify";
import { useApiRequest } from "../utils/backendService/backendCall";
import { useAppSelector, useAppDispatch } from "../../../redux/store";
import DotSpinnerSVG from "../other/DotSpinner";
import { setUserInfo } from "../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";

const defaultWorkingHours = {
  monday: { available: true, start: "09:00", end: "17:00" },
  tuesday: { available: true, start: "09:00", end: "17:00" },
  wednesday: { available: true, start: "09:00", end: "17:00" },
  thursday: { available: true, start: "09:00", end: "17:00" },
  friday: { available: true, start: "09:00", end: "17:00" },
  saturday: { available: false, start: "", end: "" },
  sunday: { available: false, start: "", end: "" },
};

const validationSchema = Yup.object().shape({
  profileImage: Yup.object().nullable().required("Profile image is required"),
  Specialisation: Yup.string().required("Specialisation is required"),
  Hospital: Yup.string().required("Hospital is required"),
  Charges: Yup.string().required("Charges are required"),
  State: Yup.string().required("State is required"),
  Experience: Yup.string()
      .required("Experience is required")
      .matches(
        /^\d+\s*(months?|years?)$/i,
        "Enter a valid Experience (e.g. '6 months' or '2 years')"
      ),
  WorkingHours: Yup.object().shape(
    Object.fromEntries(
      Object.keys(defaultWorkingHours).map((day) => [
        day,
        Yup.object().shape({
          available: Yup.boolean().required(),
          start: Yup.string().when("available", {
            is: true,
            then: (schema) => schema.required("Start time is required"),
          }),
          end: Yup.string().when("available", {
            is: true,
            then: (schema) => schema.required("End time is required"),
          }),
        }),
      ])
    )
  ),

  About: Yup.string().required("About is required"),
  images: Yup.array()
    .of(Yup.object().nullable())
    .min(1, "At least one document image is required"),
});

type FormValues = {
  profileImage: any;
  Specialisation: string;
  Hospital: string;
  Charges: any ;
  State: string;
  Experience: string;
  WorkingHours: typeof defaultWorkingHours;
  About: string;
  images: any[];
  licenceImagesToDelete: any;
};

export default function ProfessionalInformation() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [vetData, setVetData] = useState<any>({});
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isLicenceImagesToDelete, setIsLicenceImagesToDelete] =
    useState<boolean>(false);
  const searchParams = useSearchParams();
  const roleValue = searchParams.get("type");
  const [isLoading, setIsLoading] = useState(false);
  const { apiRequest } = useApiRequest();
  const router = useRouter();
  const token = useAppSelector((state) => state?.auth?.accessToken);
  const dispatch = useAppDispatch();
  const { userInfo } = useAppSelector((state) => state.auth);

  const username = userInfo?.email;

  useEffect(() => {
    if (roleValue !== "create") {
      apiRequest(`users/veternia-profile`, "GET").then(async ({ ok, data }) => {
        if (ok && !data.error) {
          setVetData(data);
          setIsDataLoaded(true);
        }
      });
    } else {
      setIsDataLoaded(true);
    }
  }, []);

  const getInitialValues = (): FormValues => {
    if (roleValue === "create") {
      return {
        profileImage: null,
        Specialisation: "",
        Hospital: "",
        Charges: "",
        State: "",
        Experience: "",
        WorkingHours: defaultWorkingHours,
        About: "",
        images: [],
        licenceImagesToDelete: [],
      };
    } else {
      const profileImage = vetData?.profilePicUrl
        ? typeof vetData.profilePicUrl === "string"
          ? { preview: vetData.profilePicUrl }
          : vetData.profilePicUrl
        : null;

      const images =
        vetData?.liscenceImages?.map((img: any) =>
          typeof img === "string" ? { preview: img } : img
        ) || [];

      return {
        profileImage,
        Specialisation: vetData?.Specialization || "",
        Hospital: vetData?.hospital || "",
        Charges: vetData?.Charges ,
        State: vetData?.State || "",
        Experience: vetData?.Experience || "",
        WorkingHours: vetData?.availability,
        About: vetData?.about || "",
        images,
        licenceImagesToDelete: [],
      };
    }
  };

  if (!isDataLoaded && roleValue !== "create") {
    return (
      <div className="flex-1 sm:p-4 w-full md:p-8 flex items-center justify-center">
        <div className="text-center">
          <DotSpinnerSVG />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 sm:p-4 w-full ${
        roleValue == "create" ? "md:p-20" : "md:p-8"
      }`}
    >
      <Formik
        initialValues={getInitialValues()}
        validationSchema={validationSchema}
        enableReinitialize={true}
        onSubmit={async (values) => {
          setIsLoading(true);
          const formData = new FormData();

          if (values?.profileImage && values.profileImage.file) {
            formData.append("profilePicUrl", values.profileImage.file);
          }

          values.licenceImagesToDelete &&
            values.licenceImagesToDelete.forEach((img: any, index: number) => {
              if (img) {
                formData.append(
                  `licenceImagesToDelete[${index}]`,
                  img?.preview
                );
              }
            });

          values.images.forEach((img: any) => {
            if (img?.file) {
              formData.append("liscenceImages", img.file);
            }
          });

          formData.append("Specialization", values.Specialisation);
          formData.append("hospital", values.Hospital);
          formData.append("Charges", values.Charges);
          formData.append("State", values.State);
          formData.append("Experience", values.Experience);
          formData.append("about", values.About);
          formData.append("availability", JSON.stringify(values.WorkingHours));

          let api_url =
            roleValue == "create"
              ? "users/complete-profile"
              : "users/edit-veternia-profile";
          let method = roleValue == "create" ? "PUT" : "PATCH";
          try {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_API_URL}${api_url}`,
              {
                method: method,
                headers: {
                  Authorization: `Bearer ${token || ""}`,
                },
                body: formData,
              }
            );
            const data = await res.json();

            if (res.ok && !data.error) {
              console.log("roleValue",roleValue)
              if (roleValue == "create") {
               
                  try {
                    const payload = {
                      email: username,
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
                          router.push(data?.onBoardingUrl?data?.onBoardingUrl:data?.onboardingUrl);
                        }
                      }
                    });
                  } catch (error: any) {
                    handleToastMessage("error", "Something went wrong");
                  }
                
                // router.push("/auth/review-account");
              }
              handleToastMessage("success", data?.message);
            } else {
              handleToastMessage(
                "error",
                data?.message || "Something went wrong"
              );
            }
          } catch (err: any) {
            handleToastMessage(
              "error",
              err?.message || "An unexpected error occurred"
            );
          } finally {
            setIsLoading(false);
          }
        }}
      >
        {({ values, setFieldValue }) => (
          <Form className="mt-10 w-full space-y-5">
            {/* Profile Image */}
            <div className="relative w-[150px] h-[150px] mx-auto bg-[#F4F4F4] flex items-center justify-center rounded-full">
              <img
                src={
                  values.profileImage?.preview ||
                  (typeof values.profileImage === "string"
                    ? values.profileImage
                    : "/profile.svg")
                }
                alt="Profile"
                className={`rounded-full object-cover ${
                  values.profileImage ? "w-full h-full" : "w-[130px] h-[130px]"
                }`}
              />
              <div
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-5 -right-1 cursor-pointer"
              >
                <img src="/basil_edit-solid.svg" />
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setFieldValue("profileImage", {
                      file,
                      preview: URL.createObjectURL(file),
                    });
                    event.target.value = "";
                  }
                }}
              />
            </div>
            <ErrorMessage
              name="profileImage"
              component="div"
              className="text-red-500 text-sm"
            />

            {[
              {
                field: "Specialisation",
                icon: "/fa6-solid_user-doctor.svg",
                type: "text",
              },
              {
                field: "Hospital",
                icon: "/mingcute_hospital-fill.svg",
                type: "text",
              },
              { field: "Charges", icon: "/si_money-fill.svg", type: "number" },
              { field: "State", icon: "/california.svg", type: "text" },
              { field: "Experience", icon: "/brief-case.svg", type: "text" },
            ].map((item) => (
              <div className="relative" key={item.field}>
                <Field
                  type={item.type}
                  min={0}
                  name={item.field}
                  placeholder={item.field}
                  className="w-full pl-10 pr-4 py-3 bg-[#FAFAFA] rounded-[10px]"
                />
                <img
                  src={item.icon}
                  className="absolute w-5 h-5 top-3 left-2"
                />
                <ErrorMessage
                  name={item.field}
                  component="div"
                  className="text-red-500 text-sm"
                />
              </div>
            ))}

            {/* Working Hours */}
            <div
              className="relative"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                setIsOpen(true);
              }}
            >
              <Field
                name="WorkingHoursDisplay"
                placeholder="Working Hours"
                value="09:00 Am - 06:00 Pm"
                readOnly
                className="w-full pl-10 pr-10 py-3 bg-[#FAFAFA] rounded-[10px] cursor-pointer"
              />
              <img
                src="/tabler_clock-hour-3-filled.svg"
                className="absolute w-5 h-5 top-3.5 left-2"
              />
            </div>

            {/* About */}
            <Field
              as="textarea"
              name="About"
              rows={7}
              placeholder="About"
              className="w-full px-4 py-3 bg-[#FAFAFA] rounded-[10px]"
            />
            <ErrorMessage
              name="About"
              component="div"
              className="text-red-500 text-sm"
            />

            <div className="flex gap-4 mt-4 flex-wrap">
              {/* Placeholder always first */}
              <div
                className="relative w-[110px] h-[100px] flex items-center justify-center cursor-pointer bg-gray-100 border border-[#DADADA] rounded-[10px]"
                onClick={() => {
                  const input = document.createElement("input");
                  input.type = "file";
                  input.accept = "image/*";
                  input.onchange = (event: any) => {
                    const file = event.target.files?.[0];
                    if (file) {
                      setFieldValue("images", [
                        ...values.images,
                        { file, preview: URL.createObjectURL(file) },
                      ]);
                    }
                  };
                  input.click();
                }}
              >
                <img src="/placeholder-icon.svg" width={32} height={32} />
              </div>

              {values.images.map((img, index) => (
                <div
                  key={index}
                  className="relative w-[110px] h-[100px] overflow-hidden bg-white rounded-[10px]"
                >
                  <img
                    src={img.preview}
                    alt={`Uploaded ${index}`}
                    className="w-[110px] h-[110px] object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = [...values.images];
                      updated.splice(index, 1);
                      setFieldValue("images", updated);
                      setFieldValue("licenceImagesToDelete", [
                        ...(values.licenceImagesToDelete || []),
                        img,
                      ]);
                    }}
                    className="absolute top-1.5 right-1.5 bg-white rounded-full p-1"
                  >
                    <img src="/delete.svg" className="cursor-pointer" />
                  </button>
                </div>
              ))}
            </div>
            <ErrorMessage
              name="images"
              component="div"
              className="text-red-500 text-sm"
            />

            {/* Submit */}
            <button
              type="submit"
              className="w-full cursor-pointer mt-16 bg-[#DB7F2D] text-white py-3 rounded-[10px]"
            >
              {isLoading
                ? "Submitting..."
                : roleValue == "create"
                ? "Continue"
                : "Update"}
            </button>

            {isOpen && roleValue == "create" && (
              <WorkingHoursModal
                onClose={() => setIsOpen(false)}
                roleValue="create"
                availability={values?.WorkingHours}
                onSave={(workingHours) => {
                  setFieldValue("WorkingHours", workingHours);
                }}
              />
            )}
            {isOpen && roleValue != "create" && (
              <WorkingHoursModal
                onClose={() => setIsOpen(false)}
                roleValue="update"
                availability={values?.WorkingHours}
                onSave={(workingHours) => {
                  setFieldValue("WorkingHours", workingHours);
                }}
              />
            )}
          </Form>
        )}
      </Formik>
    </div>
  );
}
