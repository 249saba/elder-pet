"use client";
import React, { useState } from "react";
import UserSidebar from "@/components/user/UserSidebar";
import UserTopBar from "@/components/user/UserTopBar";
import { usePathname } from "next/navigation";
import { IoMdCloseCircle } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import VetSidebar from "@/components/vet/VetSidebar";
import VetTopBar from "@/components/vet/VetTopBar";
import { useAppSelector } from "../../../redux/store";

const tabNames: Record<string, string> = {
  home: "Hello Andrew",
  wellness: "Wellness",
  Active: "My Bookings",
  "account-info": "Account Information",
  "professional-info": "Professional Information",
  "help-and-support": "Help & Support",
  consult: "Consult",
  profile: "Profile",
};

const VetLayout = ({ children }: { children: React.ReactNode }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const {userInfo}=useAppSelector((state)=>state.auth)

  const tabKey = pathname.split("/")[3] || "home";
  const tabName = pathname.includes("/vet/My-bookings/booking-details/")
    ? "Pets Profile"
    : pathname.includes("/vet/My-bookings/join-session")
    ? "Join Session"     : pathname.includes("vet/profile/account-info")
      ? "Account Information"
      : pathname.includes("vet/profile/help-and-support")
      ? "Help & Support"
      : pathname.includes("vet/profile/terms-and-conditions")
      ? "Terms & Conditions"
    : pathname.includes("/vet/My-bookings")
    ? "My Bookings"
    : pathname.includes("/vet/notification")
    ? "Notifcations"
    : pathname.includes("/vet/finance/Earnings")
    ? "Total Earning"
    : pathname.includes("/vet/finance")
    ? "Finance":
    pathname.includes("/vet/home")
    ? "Hello "+userInfo?.userName
    : tabNames[tabKey];

  return (
    <div className="flex h-screen">
      <div className="hidden md:block">
        <VetSidebar />
      </div>
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-40 flex">
            <div
              className="fixed inset-0 bg-black opacity-20 shadow-2xl"
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.3 }}
              className="relative w-64 h-full z-50 bg-[#fff3db] shadow-lg rounded-tr-[15px]  rounded-br-[15px]"
              style={{ left: 0 }}
            >
              {/* <button
                className="absolute top-4 right-4 text-2xl"
                onClick={() => setDrawerOpen(false)}
              >
                <IoMdCloseCircle className="text-[#DB7F2D]" />
              </button> */}
              <VetSidebar setDrawer={setDrawerOpen}/>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <div className="flex-1 flex flex-col overflow-y-auto py-4 md:px-10">
        <VetTopBar
          tabName={tabName}
          tabKey={tabKey}
          onMenuClick={() => setDrawerOpen(true)}
          showMenu={true}
        />
        <main className="flex-1 overflow-y-auto no-scrollbar">{children}</main>
      </div>
    </div>
  );
};

export default VetLayout;
