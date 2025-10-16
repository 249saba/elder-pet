"use client";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { error } from "console";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function VetProfile() {
  const router = useRouter();
  const[isLoading,setIsLoading]=useState<boolean>(false);
  const { id }: any = useParams();
  const { apiRequest } = useApiRequest();
  const [consultData, setConsultData] = useState<any>();
  useEffect(() => {
    setIsLoading(true);
    apiRequest(`users/veternia-profile-by-id/${id}`, "GET").then(async ({ ok, data }) => {
      // const data = await res.json();
      if (ok && !data.error) {
        setIsLoading(false);
        setConsultData(data);
      }
    }).then((error)=>{
       setIsLoading(false);
    });
  }, []);
  return (
    <div className="w-full md:p-4 bg-white  ">
      <img
        src={
          consultData?.profilePicUrl
            ? consultData?.profilePicUrl
            : "/vet-banner.svg"
        }
        alt="Vet Banner"
        className="w-full sm:hidden lg:block h-75 object-cover"
      />
      <img
        src={
          consultData?.profilePicUrl
            ? consultData?.profilePicUrl
            : "/consultprofilemobile.svg"
        }
        alt="Vet Banner"
        className="w-full sm:block lg:hidden"
      />
      <div className="p-5">
        <div className="flex md:flex-row sm:flex-col md:justify-between md:items-center">
          <h2 className="text-xl font-extrabold text-[#212121]">
            {consultData?.userName}
          </h2>
          <p className="text-sm font-bold text-[#424242] mt-1">
            {consultData?.Specialization} | {consultData?.hospital}
          </p>
        </div>

        <div className="flex items-center sm:gap-5  md:gap-20 mt-5">
          <div className="w-[50%] bg-[#FFFFFF] rounded-[12px] shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:pl-20 sm:px-4 md:pr-4 py-3 flex md:flex-row sm:flex-col text-center items-center justify-center gap-2">
            <Image
              src="/pet-icon.svg"
              alt="Pets Cared"
              width={28}
              height={28}
            />
            <div>
              <p className="font-extrabold text-sm text-[#424242]">
                7500+ <br className="sm:flex md:hidden" />
                <span className="font-normal"> Pets cared</span>
              </p>
            </div>
          </div>
          <div className="w-[50%] bg-[#FFFFFF] rounded-[12px] shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:pl-20 sm:px-4 md:pr-4 py-3 flex md:flex-row sm:flex-col text-center items-center justify-center gap-2">
            <Image
              src="/experience-icon.svg"
              alt="Experience"
              width={28}
              height={28}
            />
            <div>
              <p className="font-extrabold text-sm text-[#424242]">
                {consultData?.Experience} <br className="sm:flex md:hidden" />{" "}
                <span className="font-normal"> Experience</span>
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <h3 className="sm:font-bold md:font-extrabold sm:text-lg md:text-base text-[#212121] mb-2">
            About
          </h3>
          <p className="sm:text-sm md:text-base text-[#424242] leading-relaxed">
            {consultData?.about}
          </p>
        </div>

        <div className="mt-6">
          <h3 className="font-bold sm:text-lg md:text-base text-[#212121] mb-4">
            Working Hours
          </h3>
          <div className="text-sm space-y-4">
            {[
              "monday",
              "tuesday",
              "wednesday",
              "thursday",
              "friday",
              "saturday",
              "sunday",
            ].map((day) => {
              const dayData = consultData?.availability[day];
              const label = day.charAt(0).toUpperCase() + day.slice(1);
              return (
                <div className="flex justify-between" key={day}>
                  <span className="font-medium sm:text-xs md:text-base text-[#424242]">
                    {label}:
                  </span>
                  <span className="font-semibold sm:text-sm md:text-base text-[#424242]">
                    {dayData?.available && dayData.start && dayData.end
                      ? `${dayData.start} - ${dayData.end}`
                      : "Closed"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <button
            className="w-full cursor-pointer bg-[#DB7F2D] text-[#FFFFFF] py-3 rounded-[10px] sm:font-semibold md:font-extrabold hover:opacity-90 transition"
            onClick={() => {
              router.push(`/user/your-pet?type=consult&id=${id}`);
            }}
          >
            Book an Appointment
          </button>
        </div>
      </div>
    </div>
  );
}
