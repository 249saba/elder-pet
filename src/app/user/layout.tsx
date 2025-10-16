"use client";
import React, { useState } from "react";
import UserSidebar from "@/components/user/UserSidebar";
import UserTopBar from "@/components/user/UserTopBar";
import { usePathname } from "next/navigation";
import { IoMdCloseCircle } from "react-icons/io";
import { motion, AnimatePresence } from "framer-motion";
import { useAppSelector } from "../../../redux/store";

const tabNames: Record<string, string> = {
  wellness: "Monthly Wellness",
  consult: "Consult",
  profile: "Profile",
};

const UserLayout = ({ children }: { children: React.ReactNode }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const {userInfo}=useAppSelector((state)=>state.auth)

  const tabKey = pathname.split("/")[3] || "home";
  const tabName =
    pathname.includes("/pet-log") ||
    pathname.includes("/user/wellness/sad") ||
    pathname.includes("/user/wellness/happy")
      ? "Pet Log"
      : pathname.includes("/your-pet")
      ? "Your Pets"
      : pathname.includes("/user/consult/vet-profile")
      ? "Book Appointment"
      : pathname.includes("/user/consult/")
      ? "Veterinary Profile"
      : pathname.includes("user/profile/account-info")
      ? "Account Information"
      : pathname.includes("user/profile/help-and-support")
      ? "Help & Support"
      : pathname.includes("user/profile/terms-and-conditions")
      ? "Terms & Conditions"
      : pathname.includes("appointment-summary") || pathname.includes("payment")
      ? "Check Out"
      : pathname.includes("/user/consult")
      ? "Veterinaries"
      : pathname.includes("/create-profile")
      ? "Create Profile"
      : pathname.includes("/edit-profile")
      ? "Edit Profile"
      : pathname.includes("/join-session")
      ? "Join Session"
      : pathname.includes("/add-notes")
      ? "Add Notes"
      : pathname.includes("/user/wellness")
      ? "Monthly Wellness"
      : pathname.includes("/user/profile/my-consultation/")
      ? "My Consultations"
      : pathname.includes("pet-details") ||
        pathname.includes("/user/profile/my-consultation/booking-details/")
      ? "Pets Profile"
      : pathname.includes("/vet/My-bookings")
      ? "My Bookings"
      : pathname.includes("/user/notification")
      ? "Notifcations": pathname.includes("/user/home")
    ? "Hello "+userInfo?.userName
      : tabNames[tabKey];

  return (
    <div className="flex h-screen">
      <div className="hidden md:block">
        <UserSidebar />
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
              <UserSidebar setDrawer={() => setDrawerOpen(false)} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <div className="flex-1 flex flex-col overflow-y-auto py-4 md:px-10">
        <UserTopBar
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

export default UserLayout;
