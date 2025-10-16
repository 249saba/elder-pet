"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { onBoardingSteps } from "@/data/onBoarding";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function Onboarding() {
  const [showIntro, setShowIntro] = useState(true);
  const [step, setStep] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleNext = () => {
    if (step < onBoardingSteps.length - 1) setStep((s) => s + 1);
    else {
      localStorage.setItem("onBoarding", "true");
      router.push("/auth/selectiontab");
    }
  };

  return (
    <div className="h-screen">
      {showIntro ? (
        <div className="bg-[#fff3db] h-full flex items-center justify-center">
          <motion.img
            src="/logo.svg"
            alt="Logo"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="w-65 h-65"
          />
        </div>
      ) : (
        <div key={step} className="grid md:grid-cols-2 h-full">
          <div className="flex flex-col items-center justify-center h-full">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className=""
            >
              <Image
                src={onBoardingSteps[step].image}
                alt="tab-image"
                width={0}
                height={0}
                className="sm:h-[300px] sm:w-[300px] md:h-[400px] md:w-[400px]"
              />
            </motion.div>
          </div>
          <div className="h-full bg-white flex flex-col items-center justify-center  gap-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="flex flex-col items-center justify-center"
            >
              <div className="md:px-28 sm:px-4 space-y-4 sm:text-center md:text-start">
                <h1 className="font-extrabold md:text-3xl sm:text-2xl">
                  {onBoardingSteps[step].text}
                </h1>
                <h4 className="text-[#424242] md:text-2xl sm:text-md font-normal ">
                  {onBoardingSteps[step].subText}
                </h4>
              </div>
            </motion.div>
            <div className="flex items-center justify-center gap-1 mt-4 mb-2">
              {onBoardingSteps.map((_, idx) => (
                <div
                  key={idx}
                  className={
                    idx === step
                      ? "w-7 h-3 rounded-full bg-[#DB7F2D] transition-all duration-300"
                      : "w-3 h-3 rounded-full bg-[#E0E0E0] transition-all duration-300"
                  }
                />
              ))}
            </div>
            <button
              onClick={handleNext}
              className="bg-[#DB7F2D] text-white w-[80%] text-xl font-semibold rounded-xl py-3 cursor-pointer"
            >
              {step === onBoardingSteps.length - 1 ? "Get Started" : "Continue"}
            </button>
            {step < onBoardingSteps.length - 1 && (
              <button
                onClick={() => {
                  router.push("/auth/selectiontab");
                }}
                className="text-xl font-medium cursor-pointer"
              >
                Skip
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
