"use client";
import React, { useEffect, useState } from "react";
import BannerSlider from "@/components/user/BannerSlider";
import { PetHealthBar } from "@/components/user/PetHealthBar";
import { allPets } from "@/data/quickLogs";
import { useRouter } from "next/navigation";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { handleToastMessage } from "@/components/toastify";
import DotSpinnerSVG from "@/components/other/DotSpinner";

const HomeUser = () => {
  const router = useRouter();
  const { apiRequest } = useApiRequest();
  const [petData, setPetData] = useState<any>([]);
  const [isLoading, setIsloading] = useState(false);
  const date = new Date();
  useEffect(() => {
    setIsloading(true);
    apiRequest("pet", "GET")
      .then(async ({ ok, data }) => {
        // const data = await res.json();
        setPetData(data);
        setIsloading(false);
        handleToastMessage("success", data?.message);
      })
      .catch((err) => {
        setIsloading(false);
        handleToastMessage("error", "Failed To Load Pet Data");
      });
  }, []);
  return (
    <div className="px-4 space-y-12 py-10">
      <div className="space-y-3">
        <BannerSlider />
      </div>

      <div className="w-full text-xl font-bold space-y-8">
        <p className="md:text-2xl sm:text-xl text-[#424242] md:font-extrabold sm:font-bold">
          My Pets
        </p>{" "}
        {isLoading ? (
          <div className="flex items-center justify-center">
            {" "}
            <DotSpinnerSVG />
          </div>
        ) : (
          ""
        )}
        {petData.length > 0 ? (
          petData.map((data: any) => (
            <div
              className="w-full flex items-center gap-6 bg-white shadow-[0_0_16px_0_rgba(0,0,0,0.10)] md:p-4 sm:p-2 rounded-xl cursor-pointer"
              key={data?._id}
              onClick={() => {
                router.push(
                  `/user/pet/pet-details/${data?._id}?date=${format(
                    date,
                    "yyyy-MM-dd"
                  )}`
                );
              }}
            >
              <div className="h-[120px] md:w-[120px] sm:w-[150px] rounded-xl">
                <img
                  src={data?.image}
                  alt="petImage"
                  className="object-cover h-full w-full rounded-xl"
                />
              </div>
              <div className="w-full h-full flex flex-col">
                <p>{data?.petName}</p>
                <PetHealthBar value={data?.healthStats} />
              </div>
            </div>
          ))
        ) : !isLoading ? (
          <div className="flex flex-col text-left  w-full">
            <div className="flex flex-col items-center justify-center  w-full">
              <p className="font-semibold text-[#212121] text-xl pt-10 pb-20">
                No Pet Profile Found
              </p>
            </div>
            <p className="md:text-2xl sm:text-xl text-[#424242] md:font-extrabold sm:font-bold">
              Add Quick Log
            </p>
            <div className="flex flex-col items-center justify-center h-50 w-full">
              <img src="/add_Quick_log.svg" className="h-[100px] w-[100px]" />
              <p className="font-semibold text-[#212121] text-xl ">
                No Pet Profile Found
              </p>
            </div>
          </div>
        ) : (
          ""
        )}
      </div>
    </div>
  );
};

export default HomeUser;
