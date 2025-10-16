"use client";
import { useRouter } from "next/navigation"

export default function LogoutModal({setShowModal}:any){
    const router=useRouter();
    return(      <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center">
          <div className="bg-white flex items-center flex-col gap-3 rounded-[20px] w-[90%] max-w-[350px] p-6 ">
            {/* <img src="/Catdog-pana.svg" className="w-[130px] h-[100px]" /> */}

            <p className="text-[#212121] font-bold text-lg  px-5 text-center">
         Logout
            </p>
            <div className="w-[95%] bg-[#CACACA] h-[1px]"/>
            <p className="text-[#424242] font-medium text-sm text-center">
       Are you sure you want to log out?
            </p>
            <div className="flex w-full flex-row justify-between gap-4 mt-5">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 cursor-pointer text-[#DB7E2D] w-[47%] font-semibold shadow-[3.45px_6.9px_20.69_0_rgba(36,107,253,0.25)] rounded-[10px] 5 border-[0.86px] border-[#DB7F2D] "
              >
                Cancel
              </button>
              <button
                  onClick={() => { localStorage.clear();
                    setShowModal(false);
                    router.push("/auth/selectiontab");}}
                className="px-4 cursor-pointer py-2 w-[47%] rounded-[10px] bg-[#DB7F2D] shadow-[3.45px_6.9px_20.69_0_rgba(36,107,253,0.25)] border-[0.86px] border-[#DB7F2D] text-[#FFFFFF] font-semibold "
              >
             Yes, Logout
              </button>
            </div>
          </div>
        </div>)
}