"use client";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";

const Success = () => {
  const router = useRouter();
  return (
    <div className="flex flex-col justify-center items-center w-full p-10 space-y-9 h-screen">
      <Image
        src="/success.svg"
        alt="success"
        height={0}
        width={0}
        className="md:h-[150px] md:w-[150px] sm:h-[120px] sm:w-[120px]"
      />
      <h1 className="md:text-3xl sm:text-2xl font-extrabold text-[#DB7F2D]">Password Updated</h1>
      <p className="md:text-2xl sm:text-xl text-center text-[#424242]">
      Your password has been successfully updated
      </p>
      <button
        onClick={() => {
          router.push("/auth/login");
        }}
        className={`bg-[#DB7F2D] text-white md:text-xl sm:text-md font-semibold rounded-xl py-3 mt-8 w-full transition-opacity duration-200 
          cursor-pointer sm:w-full md:w-[50%]
         `}
      >
        Continue
      </button>
    </div>
  );
};

export default Success;
