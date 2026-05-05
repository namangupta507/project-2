"use client";

import api from "@/src/lib/api";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "react-toastify";

export default function StepTwoPage() {
  const sources = [
    { label: "Google", icon: "/assets/images/google-platform.png" },
    { label: "TikTok", icon: "/assets/images/tiktok-platform.png" },
    { label: "Classmate", icon: "/assets/images/classmate-platform.png" },
    { label: "Instagram", icon: "/assets/images/instagram-platform.png" },
    { label: "Reddit", icon: "/assets/images/reddit-platform.png" },
    { label: "YouTube", icon: "/assets/images/youtube-platform.png" },
    { label: "Facebook", icon: "/assets/images/facebook-platform.png" },
    { label: "ChatGPT", icon: "/assets/images/chatgpt-platform.png" },
    { label: "Others", icon: "/assets/images/others-platform.png" },
  ];

  const router = useRouter();

  const handleSelect = async (source: string) => {
    console.log("Selected source:", source);
    try {

      let value = '';

      if (source === 'Google') {
        value = 'google';
      } else if (source === 'TikTok') {
        value = 'tiktok';
      } else if (source === 'Classmate') {
        value = 'classmate';
      } else if (source === 'Instagram') {
        value = 'instagram';
      } else if (source === 'Reddit') {
        value = 'reddit';
      } else if (source === 'YouTube') {
        value = 'youtube';
      } else if (source === 'Facebook') {
        value = 'facebook';
      } else if (source === 'ChatGPT') {
        value = 'chatgpt';
      } else if (source === 'Others') {
        value = 'other';
      }
      const payload = { referral_source: value };

      const res = await api.patch(
        "/user/profile/",
        payload
      );
      if (res.status === 200) {
        router.push("/subscription");
      }

    } catch (error) {
      toast.error("Failed to update info");
      console.error(error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    const userDataString = localStorage.getItem("userData");

    const userData = userDataString ? JSON.parse(userDataString) : null;

    if (token && userData?.referral_source) {
      router.push("/dashboard/chat");
    }
  }, []);

  return (
    <div className="credential_main_wrapper position-relative spacer">
      <button
        type="button"
        className="outline-btn back_btn"
        onClick={() => window.history.back()}
      >
        <i className="hgi hgi-stroke hgi-arrow-left-01 fs-5"></i> Back
      </button>

      <div className="credential_single_wrapper vstack justify-content-center align-items-center">
        <div className="credential_content_info">
          <h1>How did you hear about Nursify?</h1>
        </div>

        <div
          className="cred_action_tiles_wrapper w-100 mx-auto hstack justify-content-start flex-wrap gap-4"
          style={{ maxWidth: 816 }}
        >
          {sources.map((source) => (
            <button
              key={source.label}
              type="button"
              className="cred_tile_item"
              onClick={() => handleSelect(source.label)}
            >
              <span className="cred_tile_item_icon">
                <Image
                  src={source.icon}
                  alt={source.label}
                  width={20}
                  height={20}
                  className="rounded-0"
                />
              </span>
              <span className="cred_tile_item_context fw-medium heading-clr">
                {source.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
