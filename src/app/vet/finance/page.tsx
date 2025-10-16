"use client";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import FinanceChart from "@/components/vet/FinanceChart";
import { allVets } from "@/data/vetlogs";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { setUserInfo } from "../../../../redux/slices/authSlice";
import { handleToastMessage } from "@/components/toastify";
import { useDispatch } from "react-redux";
import { useAppSelector } from "../../../../redux/store";

export default function finance() {
  const router = useRouter();
  const [bookingData, setBookingData] = useState<any>([]);
  const [totalEarnings,setTotalEarnings]=useState<any>();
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
    useEffect(() => {
    apiRequest("payments/total-earnings", "GET").then(
      ({ ok, data }) => {
        if (ok && !data?.error) {
          setTotalEarnings(data?.total_earnings);
        }
      }
    );
  }, []);

  return (
    <div className="p-4 w-full flex flex-col gap-4">
      <FinanceChart />
      <div className="flex w-full my-10 items-center justify-between sm:gap-3 md:gap-5">
        <div
          className="flex w-[45%] cursor-pointer items-center flex-col  justify-center gap-5 sm:rounded-[7.22px] md:rounded-[28.55px] bg-[#000000] shadow-[0_0_17.13px_0_rgba(0,0,0,0.08) p-4"
          onClick={() => {
            router.push(`/vet/finance/Earnings?currentBalance=${totalEarnings}`);
          }}
        >
          <p className="sm:text-base md:text-lg text-[#F5F5F5]">
            Total Earning
          </p>
          <p className="font-extrabold sm:text-base md:text-lg text-[#F5F5F5]">
          {totalEarnings}
          </p>
        </div>
        <div
          className="flex w-[45%]  cursor-pointer items-center justify-center flex-col  gap-5 sm:rounded-[7.22px] md:rounded-[28.55px] bg-[#DB7F2D] shadow-[0_0_17.13px_0_rgba(0,0,0,0.08) p-4"
          onClick={() => {
            router.push("/vet/My-bookings/Active?type=vet");
          }}
        >
          <p className="sm:text-base md:text-lg text-[#F5F5F5]">
            Active Bookings
          </p>
          <p className="font-extrabold sm:text-base md:text-lg text-[#F5F5F5]">
            {bookingData?.length}
          </p>
        </div>
      </div>
      <div className="w-full sm:px-4 md:px-2 space-y-8">
        <p className="md:text-2xl sm:text-xl text-[#212121] md:font-extrabold sm:font-bold">
          Recent Bookings
        </p>
        {bookingData?.length > 0 &&
          bookingData?.map((data: any, index: number) => (
            <div
              className="w-full flex items-center sm:gap-3 md:gap-6 bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:p-4 sm:p-2 rounded-xl cursor-pointer"
              key={data?._id + index}
              // onClick={() => {
              //   router.push(`/user/pet/pet-details/${data.id}`);
              // }}
            >
              <div className="md:h-[120px] md:w-[120px] flex items-center flex-col justify-end sm:h-[100px] sm:w-[150px] bg-[#EEC198] rounded-[9px]">
                <img
                  src={data?.petId?.image}
                  alt="petImage"
                  className=" sm:w-[70px] object-cover h-[90px]  md:w-[90px] bg-transparent"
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
                    {"Active"}
                  </p>
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
