"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import DotSpinnerSVG from "@/components/other/DotSpinner";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (role) {
      if (role === "user") {
        router.replace("/user/home");
      } else if (role === "vet") {
        router.replace("/vet/home");
      } else {
        router.replace("/");
      }
    } else {
      setLoading(false);
    }
  }, [router]);

  if (loading)
    return (
      <div className="flex flex-col h-screen items-center justify-center">
        <DotSpinnerSVG />
      </div>
    );

  return <>{children}</>;
}
