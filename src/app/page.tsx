"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OnboardingTab from "@/components/onboarding/OnBoardingTabs";
import DotSpinnerSVG from "@/components/other/DotSpinner";
import { useAppSelector } from "../../redux/store";
import { useDispatch } from "react-redux";
import { removeUserInfo } from "../../redux/slices/authSlice";

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [onboardingValue, setOnboardingValue] = useState<string | null>(null);
const {accessToken}=useAppSelector((state)=>state.auth);
const dispatch=useDispatch();
  useEffect(() => {
    const isLoggedIn = accessToken;
    const onboarding = localStorage.getItem("onBoarding");    
    if (!isLoggedIn) {
      if (onboarding !="true") {
        setOnboardingValue(null);
        setLoading(false);
      } else {
        router.replace("/auth/selectiontab");
      }
    } else {
      setOnboardingValue(onboarding);
      setLoading(false);
    }
  }, [router]);
useEffect(() => {
  return () => {
    localStorage.clear();
    dispatch(removeUserInfo());
  };
}, []);
  if (loading) {
    return (
      <div className="flex flex-col h-screen items-center justify-center">
        <DotSpinnerSVG />
      </div>
    );
  }

  return (
    <div className="md:bg-[#fff3db] sm:bg-white h-screen">
      {onboardingValue === null ? <OnboardingTab /> : <></>}
     
    </div>
  );
}
