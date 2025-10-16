"use client";
import React, { useEffect, useState } from "react";
import BannerSlider from "@/components/user/BannerSlider";
import { PetHealthBar } from "@/components/user/PetHealthBar";
import { allPets } from "@/data/quickLogs";
import { useRouter } from "next/navigation";
import Dashboard from "@/components/vet/dashboard";
import { allVets } from "@/data/vetlogs";
import FinanceChart from "@/components/vet/FinanceChart";
import { useApiRequest } from "@/components/utils/backendService/backendCall";

const HomeVet = () => {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<any>([]);
  const { apiRequest } = useApiRequest();
  useEffect(() => {
    apiRequest("booking/getVeterniaBooking?status=active", "GET").then(
      ({ ok, data }) => {
        if (ok && !data?.error) {
          setBookingData(data?.bookings);
        }
      }
    );
  }, []);
  return (
    <div className=" space-y-12 py-5">
      <div className="space-y-3 px-4">
        <Dashboard />
      </div>
      <div className="px-4 pt-4 font-bold text-xl text-[#212121]">
        My Earnings
      </div>
      <FinanceChart />
      <div className="w-full sm:px-4 md:px-6 space-y-8">
        <p className="md:text-2xl sm:text-xl text-[#212121] md:font-extrabold sm:font-bold">
          Recent Bookings
        </p>
        {bookingData?.length > 0 &&
          bookingData?.map((data: any) => 
              <div
                className="w-full flex items-center sm:gap-3 md:gap-6 bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:p-4 sm:p-2 rounded-xl cursor-pointer"
                key={data?.petId?._id}
                // onClick={() => {
                //   router.push(`/user/pet/pet-details/${data.id}`);
                // }}
              >
                <div className="h-[120px] md:w-[120px] flex items-center flex-col justify-end sm:w-[150px] bg-[#EEC198] rounded-[9px]">
                  <img
                    src={data?.petId?.image}
                    alt="petImage"
                    className=" h-[100px] object-cover rounded-md w-[100px] "
                  />
                </div>
                <div className="w-full h-full flex flex-col">
                  <div className="flex justify-between">
                    <p className="md:text-2xl sm:text-base sm:font-bold md:font-extrabold text-[#000000]">
                      {data?.petId?.petName}
                    </p>
                    <p className="relative md:-top-1 sm:font-medium md:font-normal sm:text-sm md:text-lg text-[#000000]">
                      {data?.petId?.age}
                    </p>
                  </div>

                  <p className="md:text-lg sm:text-sm sm:font-medium md:font-normal text-[#000000]">
                    {data?.petId?.breed}
                  </p>
                  <p className="md:text-lg sm:text-sm sm:font-medium md:font-normal text-[#000000]">
                    {data?.petId?.health}
                  </p>
                  <div className="flex justify-between">
                    <p className="md:text-lg sm:text-sm sm:font-medium md:font-normal text-[#000000]">
                      {data?.petId?.meditation}
                    </p>
                    <p className="md:text-lg sm:text-sm sm:font-medium md:font-normal text-[#4ADE80]">
                      Active
                    </p>
                  </div>
                </div>
              </div>
          
          )          }
      </div>
    </div>
  );
};

export default HomeVet;
