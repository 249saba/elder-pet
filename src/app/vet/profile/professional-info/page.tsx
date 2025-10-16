"use client";

import DotSpinnerSVG from "@/components/other/DotSpinner";
import ProfessionalInformation from "@/components/profile/professional-info";
import { Suspense } from "react";

export default function ProfessionalInfo() {
  return (
    <Suspense
      fallback={
        <div>
          <DotSpinnerSVG />
        </div>
      }
    >
      <ProfessionalInformation />
    </Suspense>
  );
}
