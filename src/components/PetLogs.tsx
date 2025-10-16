"use client";
import Image from "next/image";
import { useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useAppSelector } from "../../redux/store";
import { useFormik } from "formik";
import * as Yup from "yup";
import { useApiRequest } from "./utils/backendService/backendCall";
import { handleToastMessage } from "./toastify";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../redux/slices/petSlice";

const conditions = [
  { id: 1, image: "/dog1.svg", label: "What is Your Pet Condition?", selected: "sad", icon: "/sad.svg" },
  { id: 2, image: "/dog2.svg", label: "What is Your Pet Condition?", selected: "happy", icon: "/happy.svg" },
];

type FormValues = {
  health: string;
  physicalSymptoms: string;
  behaviour: string;
  eating: boolean | null;
  normalP: boolean | null;
  sleepCycle: boolean | null;
  movedE: boolean | null;
  tookMed: boolean | null;
};

interface Option {
  field: keyof FormValues;
  label: string;
}

const wellnessOptions: Option[] = [
  { label: "Ate Well", field: "eating" },
  { label: "Normal Potty", field: "normalP" },
  { label: "Slept Comfortably", field: "sleepCycle" },
  { label: "Moved Easily", field: "movedE" },
  { label: "Took Med", field: "tookMed" },
];

export default function Log() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const date = searchParams.get("date");
  const { id } = params;
  const [logStatus, setLogStatus] = useState("");
  const { apiRequest } = useApiRequest();
  const dispatch = useDispatch();
  const { petInfo } = useAppSelector((state) => state.pet);

  const formik = useFormik<FormValues>({
    initialValues: {
      health: "",
      physicalSymptoms: "",
      behaviour: "",
      eating: null,
      normalP: null,
      sleepCycle: null,
      movedE: null,
      tookMed: null,
    },
    validationSchema: Yup.object({
      health: Yup.string().required("Health condition is required"),
      physicalSymptoms: Yup.string()
        .required("Physical Symptoms is required")
        .matches(/^[A-Za-z\s.,'-]+$/, "Only text is allowed"),
      behaviour: Yup.string()
        .required("Behaviour is required")
        .matches(/^[A-Za-z\s.,'-]+$/, "Only text is allowed"),
      eating: Yup.boolean().nullable().required("Required"),
      normalP: Yup.boolean().nullable().required("Required"),
      sleepCycle: Yup.boolean().nullable().required("Required"),
      movedE: Yup.boolean().nullable().required("Required"),
      tookMed: Yup.boolean().nullable().required("Required"),
    }),
    onSubmit: async (values) => {
      setIsLoading(true);
      try {
        const payload = {
          petId: id,
          health: values.health === "happy" ? +1 : -1,
          eating: values.eating,
          normalP: values.normalP,
          sleepCycle: values.sleepCycle,
          movedE: values.movedE,
          tookMed: values.tookMed,
          physicalSymptoms: values.physicalSymptoms,
          behavious: values.behaviour,
          date: date ? date : selectedDate,
        };
        const { ok, data } = await apiRequest(
          "pet/logs",
          "POST",
          JSON.stringify(payload),
          { "Content-Type": "application/json" }
        );
        if (ok && !data.error) {
              // dispatch(
              //               setPetInfo({
              //                 petName: data?.pet?.petName,
              //                 _id: data?.pet?._id,
              //                 ownerId: data?.pet?.ownerId,
              //                 image: data?.image,
              //               }));
          setIsLoading(false);
          router.push(`/user/home`);
          handleToastMessage("success", "Log added successfully");
        } else {
          setIsLoading(false);
          handleToastMessage("error", "Something went wrong");
        }
      } catch (error: any) {
        setIsLoading(false);
        handleToastMessage("error", error?.message || "Something went wrong");
      }
    },
  });

  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    setOpen(false);
  };

  return (
    <div className="w-full flex flex-col px-4 ">
      <form onSubmit={formik.handleSubmit}>
      
        <div className={`flex items-center justify-between ${id != "undefined" ? "mb-8" : "mb-4"}`}>
          <div className="sm:text-base md:text-xl font-extrabold text-[#212121]">Daily Wellness Tracker</div>
          <div className="relative">
            <div
              onClick={() => {
                !date ? setOpen(!open) : setOpen(false);
              }}
              className="bg-[#DB7E2D] gap-1 font-bold sm:text-xs md:text-[14px] rounded-[3.1px] text-[#FFFFFF] flex items-center justify-center sm:w-[120px] md:w-[150px] sm:py-2 md:py-2 cursor-pointer"
            >
              <img src="/lets-icons_date-fill.svg" alt="calendar" className="w-4 h-4" />
              {date ? date : selectedDate ? format(selectedDate, "dd MMMM, yyyy") : "Select Date"}
            </div>
            {open && (
              <div className="absolute z-50 right-2 top-10">
                <DatePicker selected={selectedDate} onChange={handleChange} inline />
              </div>
            )}
          </div>
        </div>

    
        {petInfo ? (
          <>
            <div className="flex items-center gap-2 sm:mb-1 md:mb-8 md:pl-3">
              <Image
                src={petInfo?.profile?petInfo?.profile:"/petLogProfile.svg"}
                alt="pet"
                width={50}
                height={50}
                className="rounded-full object-cover w-[50px] h-[50px]"
              />
              <span className="font-bold sm:text-base md:text-xl text-[#212121] ">{petInfo?.name}</span>
            </div>
            <button
              type="button"
              className="bg-[#DB7F2D] cursor-pointer rounded-[10px] w-[180px] h-[50px] text-[#FFFFFF] font-bold"
              onClick={() => {
                router.push("/user/your-pet?type=petLog");
              }}
            >
              Select Your Pet
            </button>
          </>
        ) : (
          <div className="flex flex-col gap-2">
            <p className="text-[#FF0000]">You dont’ have any pet Right Now, Please Create your pet profile First</p>
            <button
              type="button"
              className="bg-[#DB7F2D] cursor-pointer rounded-[10px] w-[180px] h-[50px] text-[#FFFFFF] font-bold"
              onClick={() => {
                router.push("/user/pet/create-profile");
              }}
            >
              Add Your Pet
            </button>
          </div>
        )}

        <div className="text-lg text-[#212121] items-center font-extrabold sm:my-2 md:my-5 flex gap-1">
          <img src="/file.svg" className="w-5 h-5" /> Health Condition
        </div>
        {formik.touched.health && formik.errors.health && <p className="text-red-500 text-sm pb-4">{formik.errors.health}</p>}
        <div className="space-y-3 mb-6">
          {conditions.map((condition) => (
            <div
              key={condition.id}
              onClick={() => {
                setLogStatus(condition.selected);
                formik.setFieldValue("health", condition.selected);
              }}
              className={`flex items-center justify-between rounded-lg sm:p-2 md:p-3 cursor-pointer transition-all ${
                condition.selected == logStatus
                  ? condition.selected == "sad"
                    ? " bg-[#FF0000] "
                    : " bg-[#00691E] "
                  : "border-[1.81px] bg-[#FFFFFF]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="bg-[#4CD964] sm:rounded-[10px] md:rounded-[18px] h-[100px] sm:w-[100px] md:w-[90px] flex flex-col items-center justify-end">
                  <Image src={condition.image} alt="pet" width={70} height={80} />
                </div>
                <p
                  className={`font-semibold sm:text-sm md:text-lg ${
                    condition.selected == logStatus ? "text-[#FFFFFF]" : "text-[#00470C]"
                  }`}
                >
                  {condition.selected == "sad" && logStatus == "sad"
                    ? "Snugglebug Is In Bad Conditions"
                    : condition.selected == "happy" && logStatus == "happy"
                    ? "Snugglebug is in Good Conditions"
                    : condition.label}
                </p>
              </div>
              <Image src={condition.icon} alt="icon" width={24} height={24} className="md:mr-5" />
            </div>
          ))}
        </div>

        
        <div className="space-y-4 mb-2">
          <div>
            <label className="sm:text-base md:text-lg font-extrabold text-[#212121]">Physical Symptoms</label>
            <textarea
              name="physicalSymptoms"
              className="w-full h-[100px] bg-[#FFFFFF] shadow rounded-[10px] mt-1 p-2 text-sm"
              placeholder="Write Symptoms"
              value={formik.values.physicalSymptoms}
              onChange={(e) => {
                const value = e.target.value.replace(/[0-9]/g, "");
                formik.setFieldValue("physicalSymptoms", value);
              }}
            />
            {formik.touched.physicalSymptoms && formik.errors.physicalSymptoms && (
              <p className="text-red-500 text-sm pb-4">{formik.errors.physicalSymptoms}</p>
            )}
          </div>
          <div>
            <label className="sm:text-base md:text-lg font-extrabold text-[#212121]">Behavioral changes</label>
            <textarea
              name="behaviour"
              className="w-full h-[100px] bg-[#FFFFFF] shadow rounded-[10px] mt-1 p-2 text-sm"
              placeholder="Enter behavioral changes"
              value={formik.values.behaviour}
              onChange={(e) => {
                const value = e.target.value.replace(/[0-9]/g, "");
                formik.setFieldValue("behaviour", value);
              }}
            />
            {formik.touched.behaviour && formik.errors.behaviour && (
              <p className="text-red-500 text-sm pb-4">{formik.errors.behaviour}</p>
            )}
          </div>
        </div>

        {/* Pet Logs */}
        <div className="mb-6">
          <p className="text-lg font-extrabold text-[#212121] mb-4">Pet logs</p>
          {(formik.errors.normalP ||
            formik.errors.eating ||
            formik.errors.movedE ||
            formik.errors.sleepCycle ||
            formik.errors.tookMed) && <p className="text-red-500 text-sm pb-4">These fields are required</p>}
          <div className="bg-[#FFFFFF] shadow sm:pl-5 md:pl-10 pr-5 py-4">
            {wellnessOptions.map((option) => (
              <div key={option.field} className="flex justify-between items-center mb-4">
                <span className="text-base text-[#424242] font-bold">{option.label}</span>
                <div className="flex sm:gap-5 md:gap-10">
                  {/* Yes */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-sm font-semibold text-[#424242]">Yes</span>
                    <input
                      type="radio"
                      name={option.field}
                      checked={formik.values[option.field] === true}
                      onChange={() => formik.setFieldValue(option.field, true)}
                      className="hidden"
                    />
                    <div
                      className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                        formik.values[option.field] === true ? "bg-[#4AAF57] border-[#4AAF57]" : "border-[#4AAF57]"
                      }`}
                    >
                      {formik.values[option.field] === true && <FaCheck className="w-3 h-3 text-white" />}
                    </div>
                  </label>

                  {/* No */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-sm font-semibold text-[#424242]">No</span>
                    <input
                      type="radio"
                      name={option.field}
                      checked={formik.values[option.field] === false}
                      onChange={() => formik.setFieldValue(option.field, false)}
                      className="hidden"
                    />
                    <div
                      className={`w-5 h-5 border-2 rounded flex items-center justify-center ${
                        formik.values[option.field] === false ? "bg-[#E63946] border-[#E63946]" : "border-[#E63946]"
                      }`}
                    >
                      {formik.values[option.field] === false && <FaTimes className="w-3 h-3 text-white" />}
                    </div>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full cursor-pointer my-10 bg-[#DB7F2D] hover:bg-orange-600 text-[#FFFFFF] py-2 rounded-[10px] font-extrabold text-lg"
        >
          {isLoading ? "Submitting" : "Submit"}
        </button>
      </form>
    </div>
  );
}
