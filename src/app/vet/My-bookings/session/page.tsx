"use client";


import JoinSession from "@/components/booking/joinSession";
import DotSpinnerSVG from "@/components/other/DotSpinner";
import { Suspense } from "react";



export default function userSession() {


  return (
   <Suspense fallback={<div><DotSpinnerSVG/></div>}>
      <JoinSession />
    </Suspense>
  );
}
