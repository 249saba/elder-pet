"use client";
import React, { useState } from "react";
import { HiHome, HiOutlineBriefcase, HiOutlineChartPie } from "react-icons/hi";
import { IoPaw, IoPersonOutline } from "react-icons/io5";
import { MdArrowForwardIos } from "react-icons/md";
import { usePathname, useRouter } from "next/navigation";
import LogoutModal from "../Modal/Logout";

const menuItems = [
  {
    key: "home",
    label: "Home",
    icon: <HiHome className="text-2xl" />,
    route: "/vet/home",
  },
  {
    key: "Finance",
    label: "Finance",
    icon: <img src="/si_money-line.svg" className="w-7 h-6" />,
    route: "/vet/finance",
  },
  {
    key: "My Bookings",
    label: "My Bookings",
    icon: <HiOutlineBriefcase className="text-2xl" />,
    route: "/vet/My-bookings/Active?type=vet",
  },
];
let bookingRelatedPaths = [
  "/My-bookings/Active",
  "/My-bookings/Incomplete",
  "/My-bookings/completed",
  "/My-bookings/booking-details",
  "/My-bookings/join-session",
];
let FinanceRelatedPaths = [
 "/finance/Earnings"
];
const profileItems = [
  {
    label: "Account Information",
    route: "/vet/profile/account-info",
  },
  {
    label: "Professional Information",
    route: "/vet/profile/professional-info",
  },
  {
    label: "Terms and Conditions",
    route: "/vet/profile/terms-and-conditions",
  },
  {
    label: "Help & Support",
    route: "/vet/profile/help-and-support",
  },
];
const VetSidebar = ({ setDrawer }: any) => {
  const [selected, setSelected] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
    const [showModal, setShowModal] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const relativePath = pathname.replace("/vet", "");
  return (
    <nav className="h-full md:w-72 sm:w-64 bg-[#FCFCFC] rounded-r-[10px] flex flex-col md:py-6 sm:py-16 shadow-xl overflow-y-scroll no-scrollbar ">
      {/* <div className="px-6">
        <div className="font-extrabold text-xl mb-8 text-white bg-[#DB7F2D] flex items-center gap-3 justify-center py-2 rounded-xl cursor-pointer w-fit px-4">
          <IoPaw />
          <p className="font-semibold text-xl">Add Pet Logs</p>
        </div>
      </div> */}
      <ul className="space-y-3 mt-24">
        {menuItems.map((item) => {
          const isExactMatch = relativePath === item.route;
          const isBookingRelated =
            bookingRelatedPaths.some((p) => relativePath.startsWith(p)) &&
            item.label === "My Bookings";
               const isFinanceRelated =
            FinanceRelatedPaths.some((p) => relativePath.startsWith(p)) &&
            item.label === "Finance";

          return (
            <li
              key={item.key}
              className={`font-semibold px-9 flex items-center gap-2 py-3 cursor-pointer rounded-r-[10px] transition-all
              ${
                pathname === item?.route || isExactMatch || isBookingRelated ||isFinanceRelated
                  ? "bg-[#DB7F2D] text-white"
                  : "bg-transparent text-[#757575]"
              }
            `}
              onClick={() => {
                setSelected(item.key);
                setProfileOpen(false);
                router.push(`${item?.route}`);
                 setDrawer(false);
              }}
            >
              {item.icon}
              <p className="text-xl">{item.label}</p>
            </li>
          );
        })}
        <li className="font-semibold flex flex-col gap-2 rounded-r-[10px] transition-all">
          <div
            className={`px-9 py-3 flex items-center justify-between cursor-pointer rounded-r-[10px] transition-all
              ${
                pathname.includes("/vet/profile/")
                  ? "bg-[#DB7F2D] text-white"
                  : "bg-transparent text-[#757575]"
              }
            `}
            onClick={() => {
              setSelected("profile");

              setProfileOpen((open) => !open);
              router.push(`/vet/profile/account-info`);
            }}
          >
            <div className="flex items-center gap-2">
              <IoPersonOutline className="text-2xl" />
              <p className="text-xl">Profile</p>
            </div>
         <MdArrowForwardIos
                     className={`text-base  ${profileOpen ? "rotate-90" : ""} ${
                       selected == "profile" ? "text-[#F5F5F5]" : " sm:text-[#F5F5F5] md:text-[#000000]"
                     }`}
                   />
          </div>
          {profileOpen && (
            <div className="w-full ">
              <ul className="pl-[25%] mt-2 space-y-4 bg-transparent">
                {profileItems.map((item, index) => (
                  <div key={item.route}>
                    <li
                      className={`text-[16px] font-bold cursor-pointer transition-colors duration-200 ${
                        pathname === item.route
                          ? "text-[#DB7F2D]"
                          : "hover:text-[#DB7F2D]"
                      }`}
                      onClick={() =>{   router.push(item.route);
                        setDrawer();}}
                    >
                      {item.label}
                    </li>
                    {index < profileItems.length - 1 && (
                      <div className="h-[1px] mt-4 bg-[#E4E4E4]" />
                    )}
                  </div>
                ))}

                <div className="h-[1px] bg-[#E4E4E4]" />

            
                <li
                  className="text-[16px] font-bold cursor-pointer text-[#FF0000]"
                 onClick={() => {
                    setShowModal(true);
                  }}
                >
                  Logout
                </li>
              </ul>
            </div>
          )}
        </li>
      </ul>
        {showModal ? <LogoutModal setShowModal={setShowModal} /> : ""}
    </nav>
  );
};

export default VetSidebar;
