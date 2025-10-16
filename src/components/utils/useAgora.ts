"use client";
import { useState, useRef } from "react";
import AgoraRTC, {
  IAgoraRTCClient,
  ICameraVideoTrack,
  IMicrophoneAudioTrack,
  IRemoteAudioTrack,
  IAgoraRTCRemoteUser,
} from "agora-rtc-sdk-ng";

const APP_ID = "50cb8e8f69ba4b1a9423ed2ba604f184";

export function useAgora(channel: string, token: string | null , uid: string | number) {
  const [client] = useState<IAgoraRTCClient>(() =>
    AgoraRTC.createClient({ mode: "rtc", codec: "vp8" })
  );

  const [audioTrack, setAudioTrack] = useState<IMicrophoneAudioTrack | null>(null);
  const [videoTrack, setVideoTrack] = useState<ICameraVideoTrack | null>(null);
  const [remoteUsers, setRemoteUsers] = useState<IAgoraRTCRemoteUser[]>([]);
  const [joined, setJoined] = useState(false);
  const [isJoining, setIsJoining] = useState(false);

  const updateRemoteUsers = () => setRemoteUsers([...client.remoteUsers]);

  const joinCall = async () => {
    if (!APP_ID || !channel || joined || isJoining) return;
    setIsJoining(true);

    try {
      await client.join(APP_ID, channel, token , uid);

      
      const [mic, cam] = await AgoraRTC.createMicrophoneAndCameraTracks();
      setAudioTrack(mic);
      setVideoTrack(cam);

      await client.publish([mic, cam]);
      setJoined(true);
client.on("user-published", async (user, mediaType) => {
  await client.subscribe(user, mediaType);

  if (mediaType === "video") {
 
    updateRemoteUsers();
  }

  if (mediaType === "audio" && user.audioTrack) {
    (user.audioTrack as IRemoteAudioTrack).play();
  }
});

client.on("user-unpublished", updateRemoteUsers);
client.on("user-joined", updateRemoteUsers);
client.on("user-left", updateRemoteUsers);

      // handle remote users
      // client.on("user-published", async (user, mediaType) => {
      //   await client.subscribe(user, mediaType);

      //   if (mediaType === "video" && user.videoTrack) {
      //     // hidden container to keep track alive
      //     const containerId = `remote-video-${user.uid}`;
      //     if (!document.getElementById(containerId)) {
      //       const container = document.createElement("div");
      //       container.id = containerId;
      //       container.style.width = "0px";
      //       container.style.height = "0px";
      //       document.body.appendChild(container);
      //     }
      //     user.videoTrack.play(containerId);
      //   }

      //   if (mediaType === "audio" && user.audioTrack) {
      //     (user.audioTrack as IRemoteAudioTrack).play();
      //   }

      //   updateRemoteUsers();
      // });

      // client.on("user-unpublished", updateRemoteUsers);
      // client.on("user-joined", updateRemoteUsers);
      // client.on("user-left", updateRemoteUsers);

      updateRemoteUsers();
    } catch (err) {
      console.error("Failed to join:", err);
    } finally {
      setIsJoining(false);
    }
  };

  const switchCamera = async (facingMode: "user" | "environment") => {
    if (!videoTrack) return;

    await client.unpublish(videoTrack);
    videoTrack.stop();
    videoTrack.close();

    const newCam = await AgoraRTC.createCameraVideoTrack({
      facingMode,
      encoderConfig: "720p",
    });

    setVideoTrack(newCam);
    await client.publish(newCam);
  };

  const leaveCall = async () => {
    audioTrack?.stop();
    audioTrack?.close();
    videoTrack?.stop();
    videoTrack?.close();

    setAudioTrack(null);
    setVideoTrack(null);
    setRemoteUsers([]);
    setJoined(false);

    await client.leave();

    document.querySelectorAll("[id^='remote-video-']").forEach((el) => el.remove());
  };

  return { videoTrack, remoteUsers, joined, joinCall, leaveCall, switchCamera };
}
