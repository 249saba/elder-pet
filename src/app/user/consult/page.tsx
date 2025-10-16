"use client";
import { useApiRequest } from "@/components/utils/backendService/backendCall";
import { useRouter } from "next/navigation";
import { TbMinusVertical } from "react-icons/tb";
import { useEffect, useState, useCallback } from "react";
import { handleToastMessage } from "@/components/toastify";
import DotSpinnerSVG from "@/components/other/DotSpinner";

export default function Consultation() {
  const [consultData, setConsultData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isFetchingMore, setIsFetchingMore] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const router = useRouter();
  const { apiRequest } = useApiRequest();
  const limit = 10;

  const fetchConsultants = useCallback(
    async (pageNumber: number) => {
      try {
        if (pageNumber === 1) setIsLoading(true);
        else setIsFetchingMore(true);

        const { ok, data } = await apiRequest(
          `users/veternia?page=${pageNumber}&limit=${limit}`,
          "GET"
        );

        if (ok && !data.error) {
          if (pageNumber === 1) {
            setConsultData(data?.items || []);
          } else {
            setConsultData((prev) => [...prev, ...(data?.items || [])]);
          }

          setHasMore(data?.items?.length === limit);
        }
      } catch (error: any) {
        handleToastMessage("error", error?.message);
      } finally {
        setIsLoading(false);
        setIsFetchingMore(false);
      }
    },
    [apiRequest]
  );

  useEffect(() => {
    fetchConsultants(1);
  }, []);

  const handleScroll = (e: any) => {
    const { scrollTop, scrollHeight, clientHeight } = e.target;

    if (
      scrollHeight - scrollTop <= clientHeight + 50 && 
      !isFetchingMore &&
      hasMore
    ) {
      setPage((prev) => prev + 1);
    }
  };

  useEffect(() => {
    if (page > 1) {
      fetchConsultants(page);
    }
  }, [page]);

  return (
    <div
      className="w-full p-4 h-screen overflow-y-auto scrollbar-hide"
      onScroll={handleScroll}
    >
      <div className="flex flex-col gap-4 p-2">
        {consultData?.map((item: any, index: number) => (
          <div
            className="flex flex-row p-4 cursor-pointer gap-4 rounded-[25.88px] items-center bg-[#FFFFFF] shadow-[0_0_25.88px_0_rgba(0,0,0,0.08)]"
            key={index}
            onClick={() => {
              router.push(`/user/consult/${item?._id}`);
            }}
          >
            <img
              src={item?.profilePicUrl ? item?.profilePicUrl : "/dr1.svg"}
              className="h-[100px] w-[100px] rounded-md object-cover"
            />
            <div className="flex flex-col sm:gap-1 md:gap-2">
              <p className="font-bold text-[#212121] sm:text-lg md:text-xl">
                {item?.userName}
              </p>
              <p className="font-medium text-[#212121] text-sm">
                {item?.Specialization}{" "}
                {item?.hospital && (
                  <>
                    <TbMinusVertical className="inline text-2xl " />
                    {item?.hospital}
                  </>
                )}
              </p>
            </div>
          </div>
        ))}

        {/* Loader when fetching */}
        {(isLoading || isFetchingMore) && (
          <div className="flex items-center justify-center w-full py-4">
            <DotSpinnerSVG />
          </div>
        )}

        {/* No more data */}
        {!isLoading && !hasMore && consultData.length > 0 && (
          <p className="text-center text-gray-500 py-2">
            No more consultants available
          </p>
        )}
      </div>
    </div>
  );
}
