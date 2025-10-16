"use client";
import { useEffect, useRef, useState } from "react";
import { IoCall } from "react-icons/io5";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import { handleToastMessage } from "../toastify";
import { useApiRequest } from "../utils/backendService/backendCall";
import { useAppSelector } from "../../../redux/store";


const AgoraRTCProvider = dynamic(
  () => import("agora-rtc-react").then((mod) => mod.AgoraRTCProvider),
  { ssr: false }
);

const AgoraComponents = dynamic(
  () => import("../../components/booking/AgoraComponents"),
  { 
    ssr: false,
    loading: () => (
      <div className="w-full h-screen flex items-center justify-center bg-black">
        <div className="text-white">Loading video call...</div>
      </div>
    )
  }
);


function parseLocalDate(dateStr: string, timeStr: string) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
}

function parseDuration(raw: string | null): number {
  if (!raw) return 0;
  const cleaned = raw.toLowerCase().trim();
  if (cleaned.includes("hr")) return (parseInt(cleaned, 10) || 0) * 60;
  if (cleaned.includes("min")) return parseInt(cleaned, 10) || 0;
  return parseInt(cleaned, 10) || 0;
}

export default function JoinSessionWrapper() {
  const [client, setClient] = useState<any>(null);
  
  useEffect(() => {
   
    if (typeof window !== "undefined") {
      import("agora-rtc-react").then((AgoraRTC) => {
        const agoraClient = AgoraRTC.default.createClient({ mode: "rtc", codec: "vp8" });
        setClient(agoraClient);
      });
    }
  }, []);

  if (!client) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-black">
        <div className="text-white">Initializing...</div>
      </div>
    );
  }

  return (
    <AgoraRTCProvider client={client}>
      <JoinSession />
    </AgoraRTCProvider>
  );
}

function JoinSession() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { apiRequest } = useApiRequest();
  const { id } = useAppSelector((state) => state.auth.userInfo);

  const bookingId = searchParams.get("bookingId")!;
  const role = searchParams.get("type");
  const date = searchParams.get("date");
  const time = searchParams.get("time");
  const duration = parseDuration(searchParams.get("duration"));

  const [token, setToken] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [timer, setTimer] = useState<number | null>(null);

  useEffect(() => {
    if (!bookingId || !id) return;
    const fetchToken = async () => {
      try {
        const body = { channelName: bookingId, userId: id };
        const { ok, data } = await apiRequest(
          "videoCalling/join",
          "POST",
          JSON.stringify(body),
          { "Content-Type": "application/json" }
        );
        if (ok && data?.token) {
          setToken(data.token);
        } else {
          handleToastMessage("error", "Unable to get token for video call");
        }
      } catch (err: any) {
        handleToastMessage("error", err.message || "Token fetch failed");
      }
    };
    fetchToken();
  }, [id,bookingId]);

  useEffect(() => {
    if (!date || !time || !duration || !token) return;
    const targetStart = parseLocalDate(date, time);
    const targetEnd = new Date(targetStart.getTime() + duration * 60000);

    const interval = setInterval(() => {
      const now = new Date();
      if (now < targetStart) {
        setErrorMsg("Your session has not started yet.");
      } else if (now >= targetStart && now < targetEnd) {
        setErrorMsg("");
        const remaining = Math.max(
          0,
          Math.floor((targetEnd.getTime() - now.getTime()) / 1000)
        );
        setTimer(remaining);
      } else {
        setErrorMsg("Your session has expired.");
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [date, time, duration, token]);

  const formatTimer = (secs: number | null) => {
    if (secs === null) return "";
    const m = Math.floor(secs / 60).toString().padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <AgoraComponents
      bookingId={bookingId}
      token={token}
      userId={id}
      role={role}
      timer={timer}
      formatTimer={formatTimer}
      errorMsg={errorMsg}
      router={router}
    />
  );
}