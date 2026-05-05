"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useDispatch } from "react-redux";
import { PulseLoader } from "react-spinners";

export default function Home() {
  const router = useRouter();
  const dispatch = useDispatch()

  // useEffect(() => {
  //   const token = localStorage.getItem("authToken");
  //   const userDataString = localStorage.getItem("userData");

  //   let userData = null;

  //   try {
  //     userData = userDataString ? JSON.parse(userDataString) : null;
  //   } catch (error) {
  //     console.error("Invalid userData in localStorage");
  //   }

  //   const pathname = window.location.pathname;

  //   if (!token && pathname !== "/website") {
  //     router.replace("/website");
  //     return;
  //   }

  //   if (token && !userData?.language && pathname !== "/onboarding/language") {
  //     router.replace("/onboarding/language");
  //     return;
  //   }

  //   if (token && !userData?.education_level && pathname !== "/onboarding/step-one") {
  //     router.replace("/onboarding/step-one");
  //     return;
  //   }

  //   if (token && !userData?.referral_source && pathname !== "/onboarding/step-two") {
  //     router.replace("/onboarding/step-two");
  //     return;
  //   }

  //   if (token && !userData?.is_subsrciption && pathname !== "/subscription") {
  //     router.replace("/subscription");
  //     return;
  //   }

  //   if (token && pathname === "/") {
  //     router.replace("/dashboard");
  //   }

  // }, [router]);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {

      document.cookie = `authToken=${token}; path=/;`;
      localStorage.clear();
      sessionStorage.clear()
    }
    router.replace("/website");
    // localStorage.setItem('authToken', token);
    // localStorage.setItem('refreshToken', refresh_token);
    // localStorage.setItem(`userData`, JSON.stringify(user_data));
    // localStorage.setItem(`deviceData`, JSON.stringify(device_detail));
  }, [])

  return (
    <div style={{ textAlign: "center", padding: "50px", height: "100vh" }}>
      <PulseLoader color="#ff7427" size={15} />
    </div>
  );
}