"use client";
import { useEffect, useState, useCallback } from "react";
import { IoCall } from "react-icons/io5";
import {
  useRTCClient,
  useJoin,
  usePublish,
  useRemoteUsers,
  useRemoteAudioTracks,
  useLocalMicrophoneTrack,
  useLocalCameraTrack,
  LocalVideoTrack,
  RemoteVideoTrack,
} from "agora-rtc-react";
import AgoraRTC from "agora-rtc-react";
import { handleToastMessage } from "../toastify";
import { useApiRequest } from "../utils/backendService/backendCall";
import DotSpinnerSVG from "../other/DotSpinner";

interface AgoraComponentsProps {
  bookingId: string;
  token: string;
  userId: string;
  role: string | null;
  timer: number | null;
  formatTimer: (secs: number | null) => string;
  errorMsg: string;
  router: any;
}

export default function AgoraComponents({
  bookingId,
  token,
  userId,
  role,
  timer,
  formatTimer,
  errorMsg,
  router,
}: AgoraComponentsProps) {
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [hasBackCamera, setHasBackCamera] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("connecting");
  const { apiRequest } = useApiRequest();
  
  const [manualCameraTrack, setManualCameraTrack] = useState<any>(null);
  const [isUsingManualCamera, setIsUsingManualCamera] = useState(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const client = useRTCClient();
  const { localMicrophoneTrack } = useLocalMicrophoneTrack();
  const [localCameraTrack, setLocalCameraTrack] = useState<any>(null);


  const numericUserId = parseInt(userId) || 0;

  const shouldJoin = !!token && !!userId && !!bookingId;

  const joinState = useJoin(
    {
      appid: "50cb8e8f69ba4b1a9423ed2ba604f184",
      channel: bookingId,
      token,
      uid: userId,
    },
    shouldJoin
  );

  const remoteUsers = useRemoteUsers();

  const { audioTracks } = useRemoteAudioTracks(remoteUsers);

  useEffect(() => {
    audioTracks.forEach((track) => {
      track.play();
    });
  }, [audioTracks]);

  usePublish(
    shouldJoin &&
      localMicrophoneTrack &&
      (isUsingManualCamera ? manualCameraTrack : localCameraTrack)
      ? [
          localMicrophoneTrack,
          isUsingManualCamera ? manualCameraTrack : localCameraTrack,
        ]
      : []
  );

  useEffect(() => {
    setIsClient(true);
    if (joinState.isLoading) {
      setConnectionStatus("connecting");
    } else if (joinState.error) {
      setConnectionStatus("error");
    } else if (shouldJoin && !joinState.isLoading) {
      setConnectionStatus("connected");
    }
  }, [joinState, shouldJoin]);

  useEffect(() => {
    if (connectionStatus === "connected" && !localCameraTrack) {
      (async () => {
        const track = await AgoraRTC.createCameraVideoTrack({
          facingMode: "user",
        });
        setLocalCameraTrack(track);
        await client.publish(track);
      })();
    }
  }, [connectionStatus, localCameraTrack, client]);

  const handleSubscription = useCallback(async () => {
    if (!client || remoteUsers.length === 0) return;


    for (const user of remoteUsers) {
      try {
  

   
        if (user.hasVideo) {
   
          await client.subscribe(user, "video");
        }

        if (user.hasAudio) {
          console.log("🔊 Subscribing to audio for user:", user.uid);
          await client.subscribe(user, "audio");
        }
      } catch (error) {
        console.error("❌ Subscription failed for user", user.uid, ":", error);

        // Retry subscription after a delay
        setTimeout(async () => {
          try {
            console.log("🔄 Retrying subscription for user:", user.uid);
            if (user.hasVideo) await client.subscribe(user, "video");
            if (user.hasAudio) await client.subscribe(user, "audio");
            console.log("✅ Retry subscription successful for user:", user.uid);
          } catch (retryError) {
            console.error("❌ Retry subscription failed:", retryError);
          }
        }, 2000);
      }
    }
  }, [client, remoteUsers]);

  // Add client event listeners for better debugging
  useEffect(() => {
    if (!client) return;

    const handleUserPublished = async (
      user: any,
      mediaType: "video" | "audio"
    ) => {
      try {
        await client.subscribe(user, mediaType);

        if (mediaType === "video") {
          // Force re-render by updating a state if needed
        }
      } catch (error) {}
    };

    const handleUserUnpublished = (
      user: any,
      mediaType: "video" | "audio"
    ) => {};

    const handleUserJoined = (user: any) => {};

    const handleUserLeft = (user: any) => {};

    client.on("user-published", handleUserPublished);
    client.on("user-unpublished", handleUserUnpublished);
    client.on("user-joined", handleUserJoined);
    client.on("user-left", handleUserLeft);

    return () => {
      client.off("user-published", handleUserPublished);
      client.off("user-unpublished", handleUserUnpublished);
      client.off("user-joined", handleUserJoined);
      client.off("user-left", handleUserLeft);
    };
  }, [client]);

  useEffect(() => {
    if (connectionStatus === "connected") {
      handleSubscription();
    }
  }, [connectionStatus, handleSubscription]);


  useEffect(() => {
    if (!isClient) return;

    const detectCameras = async () => {
      try {
        const devices = await AgoraRTC.getCameras();
        const isMobile =
          /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
            navigator.userAgent
          );

        if (isMobile) {
          const hasFrontBack =
            devices.some(
              (d) =>
                d.label.toLowerCase().includes("front") ||
                d.label.toLowerCase().includes("user")
            ) &&
            devices.some(
              (d) =>
                d.label.toLowerCase().includes("back") ||
                d.label.toLowerCase().includes("rear") ||
                d.label.toLowerCase().includes("environment")
            );

          setHasBackCamera(devices.length > 1 || hasFrontBack);
        } else {
          // Desktop logic
          const hasMultipleCameras = devices.length > 1;
          setHasBackCamera(hasMultipleCameras);
        }
      } catch (err) {
        setHasBackCamera(false);
      }
    };

    detectCameras();
  }, [isClient]);

  // Timer handling
  useEffect(() => {
    if (timer === 0) {
      handleEndCall();
    }
  }, [timer]);

  const handleEndCall = async () => {
    setIsLoading(true);

    try {
      // Stop and close local tracks
      if (localMicrophoneTrack) {
        localMicrophoneTrack.stop();
        localMicrophoneTrack.close();
      }
      if (localCameraTrack) {
        localCameraTrack.stop();
        localCameraTrack.close();
      }

      await client.leave();
 setIsLoading(false);
    //   apiRequest(`booking/set-completed/${bookingId}`, "PATCH").then(
    //     ({ ok, data }) => {
    //       if (ok && !data?.error) {
    //         setIsLoading(false);
    //       }
    //     }
    //   );
    } catch (error) {
      setIsLoading(false);
    }

    if (role === "user") {
      router.push(
        `/user/profile/my-consultation/add-notes?bookingId=${bookingId}`
      );
    } else {
      router.push(`/vet/My-bookings/Active?type=vet`);
    }
  };

  const handleToggleCamera = async () => {
    try {
      const isMobile =
        /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
          navigator.userAgent
        );
      const newFacingMode = facingMode === "user" ? "environment" : "user";

      if (localCameraTrack) {
        try {
          await client.unpublish(localCameraTrack);
        } catch (e) {
          console.warn("Unpublish error:", e);
        }
        localCameraTrack.stop();
        localCameraTrack.close();
      }

      let newTrack;
      if (isMobile) {
        newTrack = await AgoraRTC.createCameraVideoTrack({
          facingMode: newFacingMode,
        });
      } else {
        const devices = await AgoraRTC.getCameras();
        if (devices.length < 2) {
          handleToastMessage("error", "Only one camera available");
          return;
        }
        const currentLabel = localCameraTrack?.getTrackLabel();
        const nextDevice =
          devices.find((d) => d.label !== currentLabel) || devices[0];
        newTrack = await AgoraRTC.createCameraVideoTrack({
          cameraId: nextDevice.deviceId,
        });
      }

      // Publish new track
      await client.publish(newTrack);
      setLocalCameraTrack(newTrack);
      setFacingMode(newFacingMode);
    } catch (err: any) {
      handleToastMessage("error", `Failed to switch camera: ${err.message}`);
    }
  };

  if (!isClient) {
    return (
      <div className="w-full h-screen flex items-center justify-center bg-black">
        <div className="text-white">Loading...</div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen flex flex-col ">

 

      <div className="relative flex-1 flex justify-center items-center bg-black">
        {remoteUsers.length > 0 ? (
          <div
            className="w-full h-full grid gap-2"
            style={{
              gridTemplateColumns:
                remoteUsers.length === 1
                  ? "1fr"
                  : "repeat(auto-fit, minmax(300px, 1fr))",
            }}
          >
            {remoteUsers.map((user) => (
              <div
                key={user.uid}
                className="relative w-full h-full bg-gray-800 rounded-lg overflow-hidden"
              >
                {user.videoTrack ? (
                  <RemoteVideoTrack
                    track={user.videoTrack}
                    play={true}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-gray-700">
                    <div className="w-16 h-16 bg-blue-500 rounded-full flex items-center justify-center mb-2">
                      <span className="text-white text-xl font-bold">
                        {String(user.uid).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <span className="text-white text-sm">User {user.uid}</span>
                    <span className="text-gray-400 text-xs">
                      {user.hasVideo ? "Video loading..." : "Camera off"}
                    </span>
                  </div>
                )}

                {/* User info overlay */}
                <div className="absolute top-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                  User {user.uid}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400">
            <div className="animate-pulse text-lg mb-2">●</div>
            <div>Waiting for participant To Join</div>
            <div className="text-sm mt-1">Status: {connectionStatus}</div>
          </div>
        )}

        {/* Local preview - show correct track */}
        <div
          className={`absolute bottom-4 right-4 w-40 h-32 rounded-lg overflow-hidden border-2 border-white ${
            facingMode === "user" ? "scale-x-[-1]" : ""
          } bg-gray-800`}
        >
          {(isUsingManualCamera ? manualCameraTrack : localCameraTrack) ? (
            <LocalVideoTrack
              track={isUsingManualCamera ? manualCameraTrack : localCameraTrack}
              play={true}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-700">
              <span className="text-white text-sm">You</span>
            </div>
          )}
        </div>

        {/* Switch camera button - show if multiple cameras detected */}
        {hasBackCamera && (
          <button
            onClick={handleToggleCamera}
            className="absolute bottom-24 right-5 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full p-2 transition-all"
            aria-label="Switch Camera"
          >
            <img
              src="/camera-change.svg"
              alt="Switch Camera"
              className="w-6 h-6"
            />
          </button>
        )}

        {/* Error message */}
        {errorMsg && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded shadow-lg">
            {errorMsg}
          </div>
        )}

        {/* Connection error */}
        {connectionStatus === "error" && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 bg-orange-600 text-white px-4 py-2 rounded shadow-lg">
            Connection failed. Please check your network.
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col items-center space-y-4 ">
        {timer !== null && (
          <div className="text-black text-lg font-semibold">
            {formatTimer(timer)}
          </div>
        )}
        <button
          className="bg-red-600 hover:bg-red-700 cursor-pointer text-white p-4 rounded-full transition-colors"
          onClick={handleEndCall}
        >
          {isLoading ? (
            <DotSpinnerSVG className="#ffffff" />
          ) : (
            <IoCall size={28} />
          )}
        </button>
      </div>
    </div>
  );
}
