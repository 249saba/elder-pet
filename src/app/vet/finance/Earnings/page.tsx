"use client";

import { useApiRequest } from "@/components/utils/backendService/backendCall";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { useAppSelector } from "../../../../../redux/store";
import { handleToastMessage } from "@/components/toastify";
import { useSearchParams } from "next/navigation";
import DotSpinnerSVG from "@/components/other/DotSpinner";

const EarningsPage = () => {
  const [activeTab, setActiveTab] = useState<"received" | "active">("received");
  const [earnings, setEarnings] = useState<any>([]);
  const [withdrawAmount, setWithdrawAmount] = useState<number | "">("");
  const [isLoading,setIsLoading]=useState<boolean>(false);
  const { apiRequest } = useApiRequest();
  const searchParams = useSearchParams();

  const { connected_acc_id, connected_external_acc_id,accountId } = useAppSelector(
    (state) => state.auth.userInfo
  );

  const currentBalance: any = searchParams.get("currentBalance");

  useEffect(() => {
    setIsLoading(true);
    let url =
      activeTab === "received"
        ? `booking/getVeterniaBooking?status=completed`
        : `booking/getVeterniaBooking?status=active`;

    apiRequest(url, "GET").then(({ ok, data }) => {
      if (ok) {
        const withdrawals = data?.bookings ?? [];
        setEarnings(withdrawals);
        handleToastMessage("success", data?.message);
        setIsLoading(false);
      } else {
        handleToastMessage("error", "Failed to fetch withdrawals");
        setIsLoading(false);
      }
    });
  }, [activeTab]);

  // const handleWithdraw = async () => {
    
  //   if (!withdrawAmount || withdrawAmount <= 0) {
  //     handleToastMessage("error", "Amount must be greater than 0");
  //     return;
  //   }
  //   if (withdrawAmount > currentBalance) {
  //     handleToastMessage("error", "Amount must be less than current balance");
  //     return;
  //   }

  //   const payload = {
  //     amount: withdrawAmount,
  //     connected_external_acc_id: connected_external_acc_id,
  //     connected_acc_id: connected_acc_id,
  //   };setIsLoading(true);
  //   const { ok, data } = await apiRequest(
  //     "payments/payout",
  //     "POST",
  //     JSON.stringify(payload),
  //     { "Content-Type": "application/json" }
  //   );

  //   if (ok) {
  //     handleToastMessage(
  //       "success",
  //       "Withdrawal request submitted successfully"
  //     );
  //     setWithdrawAmount("");
  //     setIsLoading(false);
  //   } else {
  //     handleToastMessage("error", data?.message || "Withdrawal failed");
  //     setIsLoading(false);
  //   }
  // };

  return (
    <div className="min-h-screen bg-white px-4 md:py-6">
      <h2 className="text-center md:block sm:hidden text-base text-[#212121] mb-1">
        Total Earning
      </h2>
      <h2 className="text-center md:hidden sm:block text-sm text-[#212121] mb-1">
        Current Balance
      </h2>
      <h1 className="md:pl-10 text-center text-xl font-extrabold sm:text-[#DB7F2D] md:text-[#212121] mb-6">
        ${currentBalance.toLocaleString()}
      </h1>

      {/* <div className="flex items-center justify-between my-10 gap-4">
        <input
          type="number"
          placeholder="Amount in $"
          value={withdrawAmount}
          min={1}
          onChange={(e) =>
            setWithdrawAmount(e.target.value ? Number(e.target.value) : "")
          }
          className="h-14 p-2 w-50 rounded-md text-black border border-[#DB7F2D]"
        />
        <button
          type="button"
          onClick={handleWithdraw}
          className="font-bold cursor-pointer text-white p-2 rounded-md h-14 w-50 bg-[#DB7F2D]"
        >
          Withdraw
        </button>
      </div> */}

      <div className="flex justify-start items-center mb-6 gap-5">
        <button
          className={clsx(
            "px-6 py-2.5 w-[170px] md:rounded-full cursor-pointer text-lg font-semibold",
            activeTab === "received"
              ? "md:bg-[#D97824] md:text-white sm:text-[#D97824] sm:border-b sm:border-b-[#D97824]"
              : "md:border md:border-[#D97824]  sm:border-b sm:border-b-[#212121]/15  sm:text-[#757575]"
          )}
          onClick={() => setActiveTab("received")}
        >
          Received
        </button>
        <button
          className={clsx(
            "px-6 py-2.5 w-[170px] md:rounded-full cursor-pointer text-lg font-semibold",
            activeTab === "active"
              ? "md:bg-[#D97824] md:text-white sm:text-[#D97824] sm:border-b sm:border-b-[#D97824]"
              : "md:border md:border-[#D97824] sm:border-b sm:border-b-[#212121]/15 sm:text-[#757575]"
          )}
          onClick={() => setActiveTab("active")}
        >
          Incoming
        </button>
      </div>

      <div className="space-y-4">
        {!isLoading && earnings.length > 0 &&
          earnings.map((item: any, index: number) => (
            <div
              key={index}
              className="flex justify-between border-b border-b-[#C9C9C9] pb-3 px-2"
            >
              <span className="sm:font-bold md:font-extrabold text-[#333333] text-lg">
                ${item?.amountCharged}
              </span>
              <span className="text-[#AFAFAF] font-semibold text-sm">
              {format(item?.updatedAt, "yyyy-MM-dd")}
              </span>
            </div>
          ))}
          {
            isLoading&&<div className="flex w-full h-50 items-center justify-center"><DotSpinnerSVG/></div>
          }
           {
            !isLoading && earnings.length==0 &&<div className="flex w-full text-black font-bold h-50 items-center justify-center">No Data Found</div>
          }
      </div>
    </div>
  );
};

export default EarningsPage;
