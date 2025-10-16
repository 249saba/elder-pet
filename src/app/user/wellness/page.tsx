"use client";
import { handleToastMessage } from "@/components/toastify";
import MoodCalendar from "@/components/user/MoodCalendar";
import WellnessGraph from "@/components/user/WellnessGraph";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import { useAppSelector } from "../../../../redux/store";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../../redux/slices/petSlice";

export default function PetDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const roleValue = searchParams.get("type");
  const { apiRequest } = useApiRequest();
  const [petData, setPetData] = useState<any>();
  const dispatch = useDispatch();
  const { petInfo } = useAppSelector((state) => state.pet);
  useEffect(() => {
    if (roleValue != "petInfo") {
      apiRequest("pet", "GET").then(async ({ ok, data }) => {
        // const data = await res.json();
        if (ok && !data.error) {
          // setPetData(data?.[0]);
          if(!petInfo.id){
             dispatch(
            setPetInfo({
              petName: data[0]?.petName,
              _id: data?.[0]._id,
              ownerId: data?.[0].ownerId,
              image: data?.[0].image,
            })
          ); 
          }
        
        }
      });
    }
  }, []);

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-2  pl-3">
          <img
            src={petInfo?.profile ? petInfo?.profile : "/petLogProfile.svg"}
            alt="pet"
            className="rounded-full object-cover sm:w-8 sm:h-8 md:w-[50px] md:h-[50px]"
          />
          <span className="font-bold sm:text-sm md:text-xl text-[#212121] ">
            {petInfo?.name}
          </span>
        </div>
        <button
          className="h-8 w-8 border-[1.3px] rounded-[8px] cursor-pointer border-[#00000029] bg-[#FFFFFF] flex items-center justify-center"
          onClick={() => {
            router.push("/user/your-pet");
          }}
        >
          <MdOutlineKeyboardArrowRight className=" text-xl " />{" "}
        </button>
      </div>

      <MoodCalendar id={petInfo?.id} />
      <WellnessGraph id={petInfo?.id}/>
    </div>
  );
}
