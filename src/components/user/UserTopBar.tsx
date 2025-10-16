"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { GoBellFill } from "react-icons/go";
import { HiPencil } from "react-icons/hi";
import { IoChevronBackOutline } from "react-icons/io5";
import { IoMenu } from "react-icons/io5";
import DeletePetModal from "../Modal/DeletePet";

const UserTopBar = ({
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const params = useParams();
  const[petData,setPetData]=useState<any>();

  const id = params?.id;
  const staticBellRoutes = [
    "/user/home",
    "/user/wellness",
    "/user/consult",
    "/user/profile/account-info",
    "/user/profile/my-consultation/Active",
    "/user/profile/my-consultation/Incomplete",
    "/user/profile/my-consultation/completed",
    "/user/profile/help-and-support",
    "/user/profile/terms-and-conditions",
  ];
  const menuRoutes = [
    "/vet/profile/help-and-support",
    "/vet/profile/terms-and-conditions",
  ];
  const onlyMenu = menuRoutes.includes(pathname);
  const bellRoutePatterns = [/^\/user\/pet\/pet-details\/[^/]+\/pet-log$/];
  const editRoutePatterns = [/^\/user\/pet\/pet-details\/[^/]+$/];
  const editProfilePatterns = [/^\/user\/pet\/edit-profile\/[^/]+$/];
  const showEdit = editRoutePatterns.some((pattern) => pattern.test(pathname));
  const showTrash = editProfilePatterns.some((pattern) =>
    pattern.test(pathname)
  );
  const showBell =
    staticBellRoutes.includes(pathname) ||
    bellRoutePatterns.some((pattern) => pattern.test(pathname));
  useEffect(() => {
    const savedPetData = localStorage.getItem("petData");
    if (savedPetData) {
      setPetData(JSON.parse(savedPetData));
    }
  }, []);
  return (
    <div
      className={`flex  md:items-center justify-between sm:items-start px-4 py-3 bg-white sticky top-0 z-30 `}
    >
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
                : "pl-[20%]"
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

      {showBell && !onlyMenu  && (
        <div className="flex md:hidden items-center">
          <div
            className="bg-[#f5f5f5] p-2 rounded-xl ml-2"
            onClick={() => {
              router.push("/user/notification");
            }}
          >
            <GoBellFill size={24} className="cursor-pointer text-[#DB7E2D]" />
          </div>
        </div>
      )}
      {showEdit ? (
        <div
          className="h-[35px] md:hidden w-[35px] rounded-full border border-[#d6d6d6] flex items-center justify-center cursor-pointer"
          onClick={() => {
            // router.push(`/user/pet/edit-profile/${id}`);
             router.push(
                `/user/pet/edit-profile/${petData?._id}?name=${petData?.petName}&age=${petData?.age}&profile=${petData?.image}&breed=${petData?.breed}&disease=${petData?.health}&Medication=${petData?.meditation}`
              );
          }
        }
        >
          <HiPencil size={20} className="text-[#374151]" />
        </div>
      ) : (
        ""
      )}
      {showTrash ? (
        <div
          className="w-10  md:hidden h-10 flex rounded-full items-center justify-center bg-[#FFFFFF] border-[1.59px] border-[#00000029]"
          onClick={() => setShowDeleteModal(true)}
        >
          <img className=" text-2xl cursor-pointer w-7 h-7" src="/Trash.svg" />
        </div>
      ) : (
        ""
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
      {showDeleteModal && (
        <DeletePetModal setShowDeleteModal={setShowDeleteModal} id={petData?._id} />
      )}
    </div>
  );
};

export default UserTopBar;
