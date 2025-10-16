"use client";

import Image from "next/image";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  removeUserInfo,
  setUserInfo,
} from "../../../../redux/slices/authSlice";
import { useDispatch } from "react-redux";

const SelectionTab = () => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const dispatch = useDispatch();
  const router = useRouter();

  const roles = [
    {
      key: "user",
      image: "/selection1.svg",
      title: "Join As a Pet Owner",
      desc: "Join to care, track, and love your pet every day.",
    },
    {
      key: "vet",
      image: "/selection2.svg",
      title: "Join As a Vet",
      desc: "Support pets and owners with your expertise.",
    },
  ];
  useEffect(() => {
    dispatch(removeUserInfo());
  }, []);

  const handleContinue = () => {
    dispatch(setUserInfo({ role: selectedRole }));
    if (selectedRole === "user") {
      router.push("/auth/signup?role=user");
    } else if (selectedRole === "vet") {
      router.push("/auth/signup?role=vet");
    }
  };

  return (
    <div className="flex mb-20 flex-col justify-center w-full md:px-16 sm:px-4 space-y-9 md:pt-10 sm:pt-6">
      <div className="space-y-4 ">
        <h1 className="font-extrabold md:text-2xl sm:text-xl">
          Choose Your Role
        </h1>
        <h4 className="text-[#424242] md:text-xl sm:text-md font-normal ">
          To get started, please select the role that best fits you.
        </h4>
      </div>
      <div className="space-y-5">
        {roles.map((role) => (
          <div
            key={role.key}
            className={`flex items-center md:gap-6 sm:gap-3 shadow-[0_0_16px_0_rgba(0,0,0,0.10)] md:px-6 sm:px-3 py-5 rounded-2xl cursor-pointer transition-all duration-200 ${
              selectedRole === role.key ? "bg-[#DB7F2D]" : "bg-white"
            }`}
            onClick={() => setSelectedRole(role.key)}
          >
            <div
              className={`sm:h-[80px] sm:w-[80px] md:h-[130px] md:w-[130px] aspect-square rounded-full flex items-center justify-center ${
                selectedRole === role.key ? "bg-white" : "bg-[#F8E7D7]"
              }`}
            >
              <div>
                <Image
                  src={role.image}
                  alt={role.key}
                  height={0}
                  width={0}
                  sizes="100vw"
                  className="h-[50px] w-[50px] sm:h-[50px] sm:w-[50px] md:h-[90px] md:w-[90px] object-contain"
                />
              </div>
            </div>

            <div className="space-y-[10px] ">
              <h1
                className={`font-extrabold md:text-2xl sm:text-xl ${
                  selectedRole === role.key ? "text-white" : "text-black"
                }`}
              >
                {role.title}
              </h1>
              <h4
                className={`md:text-xl sm:text-md font-normal ${
                  selectedRole === role.key ? "text-white" : "text-[#424242]"
                }`}
              >
                {role.desc}
              </h4>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={handleContinue}
        className={`bg-[#DB7F2D] text-white text-xl font-semibold rounded-xl py-3 md:mt-8 sm:mt-32 w-full transition-opacity duration-200 ${
          !selectedRole ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        }`}
        disabled={!selectedRole}
      >
        Continue
      </button>
      {/* <div className="text-center">
        <p className="md:font-bold sm:font-normal text-[#757575] md:text-xl sm:text-md ">
          Already have an account?{" "}
          <p
            className="text-[#DB7E2D] inline cursor-pointer"
            onClick={() => {
              router.push("/auth/login");
            }}
          >
            {" "}
            Sign in
          </p>
        </p>
      </div> */}
    </div>
  );
};

export default SelectionTab;
