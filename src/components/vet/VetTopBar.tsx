"use client";
import { usePathname, useRouter } from "next/navigation";
import React from "react";
import { GoBellFill } from "react-icons/go";
import {
  IoChevronBackOutline,
  IoMenu,
  IoNotificationsOutline,
} from "react-icons/io5";

const VetTopBar = ({
  tabName,
  tabKey,
  onMenuClick,
  showMenu = false,
}: {
  tabName: string;
  tabKey: string;
  onMenuClick?: () => void;
  showMenu?: boolean;
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const staticBellRoutes = [
    "/vet/home",
    "/vet/finance",
    "/vet/My-bookings/Active",
    "/vet/My-bookings/Incomplete",
    "/vet/My-bookings/completed",
    "/vet/profile/help-and-support",
    "/vet/profile/terms-and-conditions",
  ];
    const menuRoutes = [
    "/vet/profile/help-and-support",
    "/vet/profile/terms-and-conditions",
  ];
  const showBell = staticBellRoutes.includes(pathname);
   const onlyMenu = menuRoutes.includes(pathname);
  return (
    <div className="flex items-center justify-between px-6 py-3 bg-white sticky top-0 z-30">
      {showMenu && (
        <div
          className={`md:hidden flex  md:items-center gap-2 flex-1 ${
            showBell ? "sm:items-start" : "sm:items-center"
          }`}
        >
          {showBell ? (
            <button className="mr-2" onClick={onMenuClick}>
              <IoMenu size={28} />
            </button>
          ) : (
            <button
              className="mr-2 cursor-pointer border border-[#00000029] rounded-full h-10 w-10 flex items-center justify-center"
              onClick={() => {
                router.back();
              }}
            >
              <IoChevronBackOutline size={20} />
            </button>
          )}

          <div
            className={`flex flex-col  gap-0.5 ${
              pathname.includes("/user/home") || pathname.includes("/pet/home")
                ? "pl-0"
                : showBell
                ? "pl-[16%]"
                : "pl-[15%]"
            }`}
          >
            <span className="md:font-extrabold sm:font-bold text-[#212121] text-xl text-nowrap">
              {tabName}
            </span>
            {(pathname == "/user/home" || pathname == "/vet/home") && (
              <p className="md:text-xl sm:text-xs text-[#424242] sm:font-bold md:font-normal">
                Good Morning
              </p>
            )}
            {(pathname == "/user/profile/terms-and-conditions" ||
              pathname == "/vet/profile/terms-and-conditions") && (
              <p className="text-sm text-[#DB7F2D] font-normal">
                Last Update 3 Jnauary 2025
              </p>
            )}
          </div>
        </div>
      )}

      {showBell && !onlyMenu && (
        <div className="flex md:hidden items-center">
          <div
            className="bg-[#f5f5f5] p-2 rounded-xl ml-2"
            onClick={() => {
              router.push("/vet/notification");
            }}
          >
            <GoBellFill size={24} className="cursor-pointer text-[#DB7E2D]" />
          </div>
        </div>
      )}
      <div className="hidden md:flex flex-1 flex-row items-center">
        <div
          className={`flex-1 flex ${
            tabKey === "home" ||
            pathname == "/user/profile/terms-and-conditions" ||
            pathname == "/vet/profile/terms-and-conditions"
              ? "flex-col gap-3"
              : "flex-row"
          } justify-start`}
        >
          <span className="font-extrabold text-[#212121] text-2xl text-nowrap">
            {tabName}
          </span>
          {(pathname == "/user/home" || pathname == "/vet/home") && (
            <p className="text-xl text-[#424242] font-normal">Good Morning</p>
          )}
          {(pathname == "/user/profile/terms-and-conditions" ||
            pathname == "/vet/profile/terms-and-conditions") && (
            <p className="text-sm text-[#DB7F2D] font-normal">
              Last Update 3 Janauary 2025
            </p>
          )}
        </div>

        {showBell && (
          <div className="flex-1 flex justify-end">
            <div
              className="bg-[#f5f5f5] p-3 rounded-xl"
              onClick={() => {
                router.push("/user/notification");
              }}
            >
              <GoBellFill size={28} className="cursor-pointer text-[#DB7E2D]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VetTopBar;
