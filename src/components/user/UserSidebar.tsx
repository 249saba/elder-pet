"use client";
import React, { useState } from "react";
import { HiHome, HiOutlineBriefcase, HiOutlineChartPie } from "react-icons/hi";
import { IoPaw, IoPersonOutline } from "react-icons/io5";
import { MdArrowForwardIos } from "react-icons/md";
import { usePathname, useRouter } from "next/navigation";
import LogoutModal from "../Modal/Logout";
import { useApiRequest } from "../utils/backendService/backendCall";
import { useDispatch } from "react-redux";
import { setPetInfo } from "../../../redux/slices/petSlice";

const menuItems = [
  {
    key: "home",
    label: "Home",
    icon: <HiHome className="text-2xl" />,
    route: "/user/home",
  },
  {
    key: "wellness",
    label: "Wellness",
    icon: <HiOutlineChartPie className="text-2xl" />,
    route: "/user/wellness",
  },
  {
    key: "consult",
    label: "Consult",
    icon: <HiOutlineBriefcase className="text-2xl" />,
    route: "/user/consult",
  },
];
const profileItems = [
  {
    label: "Account Information",
    route: "/user/profile/account-info",
  },
  {
    label: "Add New Pet",
    route: "/user/pet/create-profile",
  },
  {
    label: "My Consultation",
    route: "/user/profile/my-consultation/Active?type=user",
  },
  {
    label: "Terms & Conditions",
    route: "/user/profile/terms-and-conditions",
  },
  {
    label: "Help & Support",
    route: "/user/profile/help-and-support",
  },
];
let consultRelatedPaths = [
  "/consult/",
  "/your-pet",
  "/payment",
  "/appointment-summary",
];
let consultationRelatedPaths = [
  "/profile/my-consultation/Active",
  "/profile/my-consultation/Incomplete",
  "/profile/my-consultation/completed",
  "/profile/my-consultation/booking-details/",
  "/profile/my-consultation/join-session",
  "/profile/my-consultation/add-notes",
];
const regex = [
  /^\/user\/profile\/my-consultation\/booking-details\/([^/]+)\/([^/]+)(\?type=user)?$/,
];
let wellnessRelatedPaths = ["/wellness/"];
let homeRelatedPaths = ["/pet/pet-details/"];
const UserSidebar = ({ setDrawer }: any) => {
  const [selected, setSelected] = useState("home");
  const [profileOpen, setProfileOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const relativePath = pathname.replace("/user", "");
  const myconsultation = regex.some((pattern) => pattern.test(pathname));
  const {apiRequest}=useApiRequest();
  const dispatch=useDispatch();
  
  return (
    <nav className="h-full md:w-72 sm:w-64 bg-[#FCFCFC] flex flex-col rounded-r-[10px] md:py-6 sm:py-16 shadow-xl overflow-y-scroll no-scrollbar ">
      <div className="px-6">
        <div
          className="font-extrabold  text-xl mb-8 text-white bg-[#DB7F2D] flex items-center gap-3 justify-center py-2 rounded-xl cursor-pointer w-fit px-4"
          onClick={() => {
             
                  apiRequest("pet", "GET")
                    .then(async ({ ok, data }) => {
                      // const data = await res.json();
                      if (ok && !data.error) {
                        // setPetData(data);
                        dispatch(
                          setPetInfo({
                            petName: data[0]?.petName,
                            _id: data?.[0]._id,
                            ownerId: data?.[0].ownerId,
                            image: data?.[0].image,
                          })
                        );
                          router.push(`/user/pet/pet-details/${data?.[0]._id}/pet-log`);

                      } else {
                        // handleToastMessage("error", "failed to load data");
                      }
                    })
                    .catch((err) => {
                      // handleToastMessage("error", "failed to load data");
                    });
                
          
            
          }}
        >
          <IoPaw />
          <p className="font-semibold text-xl">Add Pet Logs</p>
        </div>
      </div>
      <ul className="space-y-3">
        {menuItems.map((item) => {
          const isExactMatch = relativePath === item.route;
          const isBookingRelated =
            consultRelatedPaths.some((p) => relativePath.startsWith(p)) &&
            item.label === "Consult";
          const isWellnessRelated =
            wellnessRelatedPaths.some((p) => relativePath.startsWith(p)) &&
            item.label === "Wellness";
          const isHomeRelated =
            homeRelatedPaths.some((p) => relativePath.startsWith(p)) &&
            item.label === "Home";

          return (
            <li
              key={item.key}
              className={`font-semibold px-9 flex items-center gap-2 py-3 cursor-pointer rounded-r-[10px] transition-all
              ${
                pathname === item?.route ||
                isExactMatch ||
                isBookingRelated ||
                isWellnessRelated ||
                isHomeRelated
                  ? "bg-[#DB7F2D] text-white"
                  : "bg-transparent text-[#757575]"
              }
            `}
              onClick={() => {
                setSelected(item.key);
                setProfileOpen(false);

                router.push(`${item.route}`);
                setDrawer();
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
                pathname.includes("/user/profile/") ||
                pathname.includes("/user/pet/create-profile")
                  ? "bg-[#DB7F2D] text-white"
                  : "bg-transparent text-[#757575]"
              }
            `}
            onClick={() => {
              setSelected("profile");
              router.push(`/user/profile/account-info`);
              setProfileOpen((open) => !open);
            }}
          >
            <div className="flex items-center gap-2">
              <IoPersonOutline className="text-2xl" />
              <p className="text-xl">Profile</p>
            </div>
            <MdArrowForwardIos
              className={`text-base  ${profileOpen ? "rotate-90" : ""} ${
                selected == "profile" ? "text-[#F5F5F5]" : "sm:text-[#F5F5F5] md:text-[#000000] "
              }`}
            />
          </div>
          {profileOpen && (
            <div className="w-full ">
              <ul className="pl-[25%] mt-2 space-y-4 bg-transparent">
                {profileItems.map((item, index) => {
                  const isConsultation =
                    consultationRelatedPaths.some((p) =>
                      relativePath.startsWith(p)
                    ) && item.label === "My Consultation";
                  return (
                    <div key={item.route}>
                      <li
                        className={`text-[16px] font-bold cursor-pointer transition-colors duration-200 ${
                          pathname === item.route || isConsultation
                            ? "text-[#DB7F2D]"
                            : "hover:text-[#DB7F2D]"
                        }`}
                        onClick={() => {
                          router.push(item.route);
                          setDrawer();
                        }}
                      >
                        {item.label}
                      </li>
                      {index < profileItems.length - 1 && (
                        <div className="h-[1px] mt-4 bg-[#E4E4E4]" />
                      )}
                    </div>
                  );
                })}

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

export default UserSidebar;
