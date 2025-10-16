"use client";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { FaCheck, FaTimes } from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format, differenceInCalendarDays } from "date-fns";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { BsCheck } from "react-icons/bs";
import { RiCloseLine } from "react-icons/ri";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { handleToastMessage } from "@/components/toastify";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../../../redux/slices/petSlice";

const conditions = [
  {
    id: 1,
    image: "/dog1.svg",
    label: "What is Your Pet Condition?",
    selected: "sad",
    icon: "/sad.svg",
  },
  {
    id: 2,
    image: "/dog2.svg",
    label: "What is Your Pet Condition?",
    selected: "happy",
    icon: "/happy.svg",
  },
];

const wellnessOptions = [
  { label: "Ate Well", field: "eating" },
  { label: "Normal Potty", field: "normalP" },
  { label: "Slept Comfortably", field: "sleepCycle" },
  { label: "Moved Easily", field: "movedE" },
  { label: "Took Med", field: "tookMed" },
];

type LogState = { yes: boolean; no: boolean };

export default function PetLogStatus() {
  const [symptoms, setSymptoms] = useState("");
  const [behavior, setBehavior] = useState("");
  const [logs, setLogs] = useState<LogState[]>(
    wellnessOptions.map(() => ({ yes: false, no: false }))
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [open, setOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [petData, setPetData] = useState<any>();
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const dispatch=useDispatch();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = searchParams?.get("id") || "";
  const dateParam = searchParams?.get("date") || "";
  const router = useRouter();
  const { logStatus } = params as { logStatus: "happy" | "sad" };
  const { apiRequest } = useApiRequest();
  const [healthStatus, setHealthStatus] = useState<string>(logStatus);
const [logId,setLogId]=useState()
  const apiDate = useMemo(() => {
    const d = selectedDate ?? (dateParam ? new Date(dateParam) : new Date());
    return format(d, "yyyy-MM-dd");
  }, [selectedDate, dateParam]);

  const canEdit = useMemo(() => {
    const d = selectedDate ?? (dateParam ? new Date(dateParam) : new Date());
    return differenceInCalendarDays(new Date(), d) <= 7;
  }, [selectedDate, dateParam]);

  const handleChange = async (date: Date | null) => {
    setSelectedDate(date);
    setOpen(false);
  };

  const handleLogChange = (index: number, value: "yes" | "no") => {
    setLogs((prev) =>
      prev.map((log, i) =>
        i === index ? { 
          yes: value === "yes", 
          no: value === "no" 
        } : log
      )
    );
  };

 
  const getWellnessArray = (data: any): boolean[] | null => {
    if (!data) return null;
    
    
    if (data.wellness && Array.isArray(data.wellness)) {
      return data.wellness;
    }
    
   
    const wellnessFromFields = wellnessOptions.map(option => {
      return data[option.field] !== undefined ? Boolean(data[option.field]) : false;
    });
    
    return wellnessFromFields;
  };

  const fetchLog = async (targetId: string, targetDate: string) => {
    if (!targetId || !targetDate) return;
    try {
      const { ok, data } = await apiRequest(`pet/logs/${targetId}/${targetDate}`, "GET");
     
      if (ok && !data?.error) {
        
        const item = Array.isArray(data) ? data[0] : data;
        setPetData(item);
setLogId(item?._id)
        setSymptoms(item?.physicalSymptoms ?? item?.symptoms ?? "");
        setBehavior(item?.behavious ?? item?.behavior ?? "");
        
      
        if (item?.health !== undefined) {
          setHealthStatus(item.health === 1 ? "happy" : "sad");
        } else if (item?.condition) {
          setHealthStatus(item.condition);
        }

        const wellness = getWellnessArray(item);
        if (wellness && wellness.length) {
          setLogs(
            wellness.map((value) => {
              return { yes: Boolean(value), no: !Boolean(value) };
            })
          );
        } else {
          setLogs(wellnessOptions.map(() => ({ yes: false, no: false })));
        }
      } else {
        handleToastMessage("error", data?.message || "Something went wrong");
      }
    } catch (e) {
      handleToastMessage("error", "Something went wrong");
    }
  };

  useEffect(() => {
    if (!selectedDate) {
      setSelectedDate(dateParam ? new Date(dateParam) : new Date());
    }
  }, [dateParam, selectedDate]);

  useEffect(() => {
    if (id && (selectedDate || dateParam)) {
      fetchLog(id, apiDate);
    }
  }, [id, apiDate]);

  const readOnlyLogs = useMemo(() => {
    const wellness = getWellnessArray(petData);
    if (wellness && wellness.length) {
      return wellnessOptions.map((option, idx) => ({
        id: idx,
        label: option.label,
        value: idx < wellness.length ? Boolean(wellness[idx]) : false,
      }));
    }
    return wellnessOptions.map((option, idx) => ({
      id: idx,
      label: option.label,
      value: false,
    }));
  }, [petData]);

  const handleSave = async () => {
    if (!canEdit) {
      setOpenModal(true);
      return;
    }

    setLoading(true);
    try {
      const wellnessBooleans = logs.map((l) => l.yes);

      const payload = {
        physicalSymptoms: symptoms,
        behavious: behavior,
     
        eating: wellnessBooleans[0],
        normalP: wellnessBooleans[1],
        sleepCycle: wellnessBooleans[2],
        movedE: wellnessBooleans[3],
        tookMed: wellnessBooleans[4],
        // wellness: wellnessBooleans,
        health: healthStatus=="happy"?+1:-1,
        // date: apiDate,
        // petId: id,
      };

      const { ok, data } = await apiRequest(
        `pet/editLog/${logId}`,
        "PUT",
        JSON.stringify(payload), {
          "Content-Type": "application/json",
        }
      );

      // const data = await res.json();
      if (ok && !data?.error) {
        // dispatch(
        //                     setPetInfo({
        //                       petName: data?.petName,
        //                       _id: data?._id,
        //                       ownerId: data?.ownerId,
        //                       image: data?.image,
        //                     }));
        handleToastMessage("success", "Pet log updated successfully");
        setIsEdit(false);
       router.push("/user/wellness");
        // fetchLog(id, apiDate);
      } else {
        handleToastMessage("error", data?.message || "Failed to update log");
      }
    } catch (e) {
      handleToastMessage("error", "Failed to update log");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col px-4">
      <div className="flex items-center justify-between sm:mb-4 md:mb-8">
        <div className="sm:text-base md:text-xl font-extrabold text-[#212121]">
          Daily Wellness Tracker
        </div>
        <div className="relative">
          <div
            onClick={() => setOpen(!open)}
            className="bg-[#DB7E2D] gap-1 font-bold text-[14px] rounded-[3.1px] text-white flex items-center justify-center sm:w-[130px] md:w-[150px] sm:py-2 md:py-1 cursor-pointer"
          >
            <img
              src="/lets-icons_date-fill.svg"
              alt="calendar"
              className="w-4 h-4"
            />
            {selectedDate
              ? format(selectedDate, "dd MMMM, yyyy")
              : "Select Date"}
          </div>

          {open && (
            <div className="absolute z-50 right-2 top-10">
              <DatePicker selected={selectedDate} onChange={handleChange} inline />
            </div>
          )}
        </div>
      </div>

      <div className="w-full h-[3px] bg-[#E3E3E3] mb-4 sm:flex md:hidden" />

      <div className="flex items-center gap-2 sm:mb-4 md:mb-8 md:pl-3">
        <Image
          src={petData?.petId?.image?petData?.petId?.image:"/petLogProfile.svg"}
          alt="pet"
          width={50}
          height={50}
          className="rounded-full sm:w-10 sm:h-10 md:w-[50px] md:h-[50px]"
        />
        <span className="font-bold sm:text-base md:text-xl text-[#212121]">
          {petData?.petId?.petName}
        </span>
      </div>

      <div className="md:text-lg sm:text-lg text-[#212121] items-center font-extrabold md:mt-5 mb-5 flex gap-1">
        <img src="/file.svg" className="w-5 h-5" /> Health Condition
      </div>

      <div className="space-y-3 mb-6">
        {conditions.map((condition) => (
          <div
            key={condition.id}
            onClick={() => {
              if (isEdit) {
                setHealthStatus(condition.selected);
              }
            }}
            className={`flex items-center justify-between rounded-lg p-3 cursor-pointer transition-all ${
              condition.selected === healthStatus
                ? condition.selected === "sad" 
                  ? "bg-[#FF0000]" 
                  : "bg-[#00691E]"
                : "border-[1.81px] border-gray-300 bg-white"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="bg-[#4CD964] sm:rounded-[10px] md:rounded-[18px] h-[100px] sm:h-[100px] sm:w-[100px] md:w-[90px] flex flex-col items-center justify-end">
                <Image
                  src={condition.image}
                  alt="pet"
                  width={70}
                  height={80}
                  className="rounded-full sm:h-[80px] sm:w-[80px] md:w-[70px] md:h-[80px]"
                />
              </div>

              <p
                className={`font-semibold sm:text-base md:text-lg ${
                  condition.selected === healthStatus
                    ? "text-white"
                    : "text-[#00470C]"
                }`}
              >
                {condition.selected === healthStatus
                  ? condition.selected === "sad"
                    ? "Snugglebug Is In Bad Conditions"
                    : "Snugglebug is in Good Conditions"
                  : condition.label}
              </p>
            </div>
            <Image src={condition.icon} alt="icon" width={24} height={24} className="mr-5" />
          </div>
        ))}
      </div>

      <div className="space-y-4 mb-2">
        <div>
          <label className="sm:text-base sm:font-bold md:text-lg md:font-extrabold text-[#212121]">
            Physical Symptoms
          </label>
          <textarea
            className="w-full h-[100px] bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] rounded-[10px] mt-1 p-2 text-sm placeholder:text-[#9E9E9E]"
            rows={6}
            placeholder="Write Symptoms"
            value={isEdit ? symptoms : petData?.physicalSymptoms || petData?.symptoms || ""}
            onChange={(e) => setSymptoms(e.target.value)}
            disabled={!isEdit}
          />
        </div>
        <div>
          <label className="sm:text-base sm:font-bold md:text-lg md:font-extrabold text-[#212121]">
            Behavioral changes
          </label>
          <textarea
            className="w-full h-[100px] bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] rounded-[10px] mt-1 p-2 text-sm placeholder:text-[#9E9E9E]"
            rows={6}
            placeholder="Enter behavioral changes"
            value={isEdit ? behavior : petData?.behavious || petData?.behavior || ""}
            onChange={(e) => setBehavior(e.target.value)}
            disabled={!isEdit}
          />
        </div>
      </div>

      {!isEdit ? (
        <div className="shadow-[0_0_16px_0_rgba(0,0,0,0.10)] py-6 px-5 rounded-xl space-y-5">
          <p className="font-bold text-xl text-[rgb(33,33,33)]">Pet logs:</p>
          <div className="text-[#424242] space-y-6">
            {readOnlyLogs.map((data: any) => (
              <div className="flex items-center justify-between" key={data.id}>
                <p className="text-base">{data.label}</p>
                <div className="flex items-center gap-2">
                  <p className="sm:text-base md:text-xl">
                    {data.value ? "Yes" : "No"}
                  </p>
                  <div
                    className={`${
                      data.value ? "bg-[#4AAF57]" : "bg-[#F54336]"
                    } sm:p-1 md:p-2 rounded-md text-white`}
                  >
                    {data.value ? <BsCheck /> : <RiCloseLine size={15} />}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="mb-6">
          <p className="text-lg sm:font-bold md:font-extrabold text-[#212121] mb-4">
            Pet logs
          </p>
          <div className="bg-white shadow-[0_0_38.06px_0_rgba(0,0,0,0.08)] sm:pl-5 md:pl-10 pr-5 py-4">
            {logs.map((log, index) => (
              <div key={index} className="flex justify-between items-center mb-4">
                <span className="sm:text-sm md:text-base text-[#424242] font-bold">
                  {wellnessOptions[index]?.label || `Log ${index + 1}`}
                </span>

                <div className="flex sm:gap-4 md:gap-10">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-sm font-semibold text-[#424242]">Yes</span>
                    <input
                      type="checkbox"
                      checked={log.yes}
                      onChange={() => handleLogChange(index, "yes")}
                      className="hidden"
                    />
                    <div 
                      className={`w-5 h-5 border-2 rounded-[3.17px] flex items-center justify-center transition duration-200 ${
                        log.yes ? "bg-[#4AAF57] border-[#4AAF57]" : "border-[#4AAF57]"
                      }`}
                      onClick={() => handleLogChange(index, "yes")}
                    >
                      {log.yes && <FaCheck className="w-3 h-3 text-white" />}
                    </div>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-sm font-semibold text-[#424242]">No</span>
                    <input
                      type="checkbox"
                      checked={log.no}
                      onChange={() => handleLogChange(index, "no")}
                      className="hidden"
                    />
                    <div 
                      className={`w-5 h-5 border-2 rounded-[3.17px] flex items-center justify-center transition duration-200 ${
                        log.no ? "bg-[#E63946] border-[#E63946]" : "border-[#E63946]"
                      }`}
                      onClick={() => handleLogChange(index, "no")}
                    >
                      {log.no && <FaTimes className="w-3 h-3 text-white" />}
                    </div>
                  </label>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!isEdit ? (
        <button
          className="w-full cursor-pointer my-10 bg-[#DB7F2D] hover:bg-orange-600 text-white py-2 rounded-[10px] font-extrabold text-lg transition"
          onClick={() => {
            if (canEdit) setIsEdit(true);
            else setOpenModal(true);
          }}
        >
          Edit Log
        </button>
      ) : (
        <button
          className="w-full cursor-pointer my-10 bg-[#DB7F2D] hover:bg-orange-600 text-white py-2 rounded-[10px] sm:font-semibold md:font-extrabold text-lg transition disabled:opacity-60"
          onClick={handleSave}
          disabled={loading}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      )}

      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white relative rounded-[20px] w-[90%] max-w-[330px] p-6">
            <img
              src="/XCircle.svg"
              className="w-7 h-7 absolute right-2 top-2 cursor-pointer"
              onClick={() => setOpenModal(false)}
            />
            <div className="flex items-center flex-col gap-3">
              <img src="/alert.svg" className="w-[130px] h-[100px]" />
              <p className="text-[#F54336] font-extrabold text-xl px-5 text-center">
                Oops!
              </p>
              <p className="text-[#424242] font-semibold text-sm text-center">
                You cannot edit your log after 1 week.
              </p>
              <div className="flex w-full flex-col justify-between gap-4">
                <button
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 cursor-pointer w-full font-semibold rounded-[15.26px] bg-[#DB7F2D] border-[1.53px] border-[#DB7F2D] text-white"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}