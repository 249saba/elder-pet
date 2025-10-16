"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { allVets } from "@/data/vetlogs";
import { handleToastMessage } from "@/components/toastify";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../../redux/slices/petSlice";
import DotSpinnerSVG from "@/components/other/DotSpinner";
interface Props {
  searchParams: { type?: string; id: string };
}
function Bookings() {
  // const type = searchParams?.type || "unknown";
  //   const vetID = searchParams?.id || "unknown";
  // const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const params = useParams();
  const { apiRequest } = useApiRequest();
  const [petData, setPetData] = useState<any>();
  const dispatch = useDispatch();

  const searchParams = useSearchParams();
  const router = useRouter();
  // const { apiRequest } = useApiRequest();
  const type = searchParams.get("type") || "";
  const vetID = searchParams.get("id") || "";
  useEffect(() => {
    setIsLoading(true);
    apiRequest("pet", "GET")
      .then(async ({ ok, data }) => {
        // const data = await res.json();
        if (ok && !data.error) {
          setIsLoading(false);
          setPetData(data);
        } else {
          setIsLoading(false);
          handleToastMessage("error", "failed to load data");
        }
      })
      .catch((err) => {
        setIsLoading(false);
        handleToastMessage("error", "failed to load data");
      });
  }, []);

  return (
    <div className="w-full space-y-8 mt-5">
      <div className="max-w-full sm:px-4 md:px-6 space-y-5">
        {!isLoading && petData?.length > 0 ? (
          petData.map((data: any) => (
            <div
              className="w-full flex items-center sm:gap-3 md:gap-6 bg-white shadow-[0_0_12px_0_rgba(0,0,0,0.08)] md:px-4 sm:p-2 rounded-xl cursor-pointer"
              key={data?._id}
              onClick={() => {
                if (type == "consult") {
                  dispatch(
                    setPetInfo({
                      petName: data?.petName,
                      _id: data?._id,
                      ownerId: data?.ownerId,
                      image: data?.image,
                    })
                  );

                  router.push(`/user/consult/vet-profile?vetID=${vetID}`);
                } else {
                  dispatch(
                    setPetInfo({
                      petName: data?.petName,
                      _id: data?._id,
                      ownerId: data?.ownerId,
                      image: data?.image,
                    })
                  );
                  if (type == "petLog") {
                    router.push(`/user/pet/pet-details/${data?._id}/pet-log`);
                  } else {
                    router.push(`/user/wellness?type=petInfo`);
                  }
                }
              }}
            >
              <div className="md:h-[130px] md:w-[130px] flex items-center flex-col justify-end sm:h-[100px] sm:w-[130px] bg-[#EEC198] rounded-[9px]">
                <img
                  src={data?.image}
                  alt="petImage"
                  className=" object-cover rounded-lg h-[100px] sm:w-[70px] md:w-[90px] bg-transparent"
                />
              </div>
              <div className="w-full h-full flex flex-col sm:gap-[1px] md:gap-2">
                <div className="flex justify-between">
                  <p className="sm:text-base md:text-xl sm:font-bold md:font-extrabold text-[#212121]">
                    {data?.petName}
                  </p>
                  <p className="relative font-medium md:text-base sm:text-sm md:-top-1 text-base text-[#212121]">
                    {data?.age}
                  </p>
                </div>

                <p className=" font-medium md:text-base sm:text-sm text-[#212121]">
                  {data?.breed}
                </p>
                <p className=" font-medium md:text-base sm:text-sm text-[#212121]">
                  {data?.health}
                </p>
                <div className="flex justify-between">
                  <p className=" font-medium md:text-base sm:text-sm text-[#212121]">
                    {data?.meditation}
                  </p>
                </div>
              </div>
            </div>
          ))
        ) : isLoading ? (
          <div className="w-full flex items-center justify-center">
            <DotSpinnerSVG />
          </div>
        ) : petData?.length < 0 && (
          <p className="w-full flex items-center justify-center text-black text-xl">
            No Data found
          </p>
        )}
      </div>
    </div>
  );
}

export default Bookings;
