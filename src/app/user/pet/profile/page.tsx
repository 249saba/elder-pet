import { petLogs } from "@/data/petLogs";
import Image from "next/image";
import React from "react";
import { BsCheck, BsEmojiSmileFill } from "react-icons/bs";
import { FaAngleRight } from "react-icons/fa6";
import { HiPencil } from "react-icons/hi";
import { IoCalendarClearSharp } from "react-icons/io5";
import { RiCloseLine } from "react-icons/ri";

const PetDetails = () => {
  return (
    <div className="px-4 space-y-12 py-10">
      <div className="w-full h-[250px]">
        <img
          src="/bannerProfile.png"
          alt="bannerProfile"
          height={0}
          width={0}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <p className="font-bold text-xl text-[#212121]">Snugglebug</p>
          <div className="h-[35px] w-[35px] rounded-full border border-[#d6d6d6] flex items-center justify-center cursor-pointer">
            <HiPencil size={20} className="text-[#374151]" />
          </div>
        </div>
        <div className="py-2 px-5 space-y-8 shadow-[0_0_16px_0_rgba(0,0,0,0.10)]">
          <p className="font-semibold text-xl">About Snugglebug</p>
          <div className="w-full h-[3px] bg-[#D9D9D9]" />
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <p className="font-normal text-xl">Age:</p>
              <p className="font-semibold text-xl">5 Years Old</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-normal text-xl">Breed:</p>
              <p className="font-semibold text-xl">Beagle</p>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-normal text-xl">Disease:</p>
              <p className="font-semibold text-xl">
                Dental Disease . Otitis Media
              </p>
            </div>
            <div className="flex items-center justify-between">
              <p className="font-normal text-xl">Medication:</p>
              <p className="font-semibold text-xl">Penicllin</p>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <p className="font-bold text-xl text-[#212121]">
          Snugglebug’s Recent Log
        </p>
        <div className="flex items-center justify-center gap-1 text-white bg-[#DB7E2D] w-full py-1 rounded-[2px]">
          <IoCalendarClearSharp size={20} />
          <p className="font-bold text-xl">30 April, 2025</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-5">
          <p className="font-bold text-xl text-[#212121]">Health</p>
          <div className="flex items-center gap-2 bg-[#00691E] rounded-xl px-10 py-3 text-white">
            <BsEmojiSmileFill size={20} />
            <p className="font-bold text-md">Good</p>
          </div>
        </div>
        <div className="space-y-8">
          <div className="shadow-[0_0_16px_0_rgba(0,0,0,0.10)] py-6 px-4 rounded-xl space-y-4">
            <p className="font-bold text-xl text-[#212121]">
              Physical Symptoms:
            </p>
            <p className="text-md text-[#424242]">
              Generally more withdrawn today. Spent most of the afternoon lying
              in her bed and didn’t respond to her favorite toy. Seemed startled
              by sudden noises and avoided the usual walk route. Slept longer
              than usual and was reluctant to go outside
            </p>
          </div>
          <div className="shadow-[0_0_16px_0_rgba(0,0,0,0.10)] py-6 px-4 rounded-xl space-y-4">
            <p className="font-bold text-xl text-[#212121]">
              Behavioral Changes:
            </p>
            <p className="text-md text-[#424242]">
              Generally more withdrawn today. Spent most of the afternoon lying
              in her bed and didn’t respond to her favorite toy. Seemed startled
              by sudden noises and avoided the usual walk route. Slept longer
              than usual and was reluctant to go outside
            </p>
          </div>
          <div className="shadow-[0_0_16px_0_rgba(0,0,0,0.10)] py-6 px-5 rounded-xl space-y-5">
            <p className="font-bold text-xl text-[rgb(33,33,33)]">Pet logs:</p>
            <div className="text-[#424242] space-y-6">
              {petLogs.map((data: any) => (
                <div
                  className="flex items-center justify-between"
                  key={data.id}
                >
                  <p className="text-md">{data.log}</p>
                  <div className="flex items-center gap-2">
                    <p className="text-xl">{data.value ? "Yes" : "No"}</p>
                    <div
                      className={` ${
                        data.value ? "bg-[#4AAF57]" : "bg-[#F54336]"
                      }  p-2 rounded-md text-white`}
                    >
                      {data.value ? <BsCheck /> : <RiCloseLine size={15} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[#212121] font-extrabold text-xl">
              Snugglebug’s Recent Log
            </p>
            <div className="bg-[#E67B23] mt-3 mb-8  justify-center text-white py-2 font-bold px-4 rounded-[2px] text-lg flex items-center gap-1 w-full">
              <img
                src={"/lets-icons_date-fill.svg"}
                alt="lets-icons_date-fill"
              />
              <p>30 April, 2025</p>
            </div>
          </div>

          <div>
            <div className="bg-[#EEEEEE] rounded-[10px] py-2 px-4 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Image
                  src="/petowner.svg"
                  alt="owner"
                  width={40}
                  height={40}
                  className="rounded-full"
                />
                <p className="font-extrabold text-[#212121] text-lg">
                  Dr. Andrew Ainsley
                </p>
              </div>
              <FaAngleRight className="text-[#000000] font-extralight" />
            </div>
          </div>
          <div>
            <p className="text-lg text-[#000000] font-extrabold mb-1">
              Doctor’s Remarks:
            </p>
            <p className="font-medium text-lg text-[#424242]">
              Generally more withdrawn today. Spent most of the afternoon lying
              in her bed and didn’t respond to her favorite toy. Seemed startled
              by sudden noises and avoided the usual walk route. Slept longer
              than usual and was reluctant to go outsideGenerally more withdrawn
              today. Spent most of the afternoon lying in her bed and didn’t
              respond to her favorite toy. Seemed startled by sudden noises and
              avoided the usual walk route. Slept longer than usual and was
              reluctant to go outside
            </p>
          </div>
          <div className="flex flex-col gap-8 w-full">
                      <button className="text-[#FFFFFF] font-bold text-lg bg-[#DB7F2D] rounded-[10px] w-full flex items-center justify-center py-2">
Add Pet Log
          </button>
              <button className="text-[#FFFFFF] font-bold text-lg bg-[#DB7F2D] rounded-[10px] w-full flex items-center justify-center py-2.5">
Consult Vet
          </button>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PetDetails;
