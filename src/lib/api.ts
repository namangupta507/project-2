"use client"

import axios from "axios";
import Swal from "sweetalert2";
import { GenerateAccessTokenAPI } from "../redux/actions/auth/GenerateAccessTokenAction";
import { store } from "../redux/store";
import { endpoints } from "./endpoints";

export const baseURL = process.env.NEXT_PUBLIC_ENVIROMENT === "dev" ? process.env.NEXT_PUBLIC_API_DEV_URL : process.env.NEXT_PUBLIC_API_PROD_URL

export const IMAGE_URL = process.env.NEXT_PUBLIC_ENVIROMENT === "dev" ? process.env.NEXT_PUBLIC_API_DEV_IMAGE_URL : process.env.NEXT_PUBLIC_API_PROD_IMAGE_URL

const logout = () => {
  // 2. Clear storage
  localStorage.clear();
  sessionStorage.clear();

  // 3. Clear cookies
  document.cookie.split(";").forEach((cookie) => {
    document.cookie = cookie
      .replace(/^ +/, "")
      .replace(
        /=.*/,
        "=;expires=" + new Date(0).toUTCString() + ";path=/"
      );
  });

  // 4. Clear cache (optional)
  if ("caches" in window) {
    caches.keys().then((names) => {
      names.forEach((name) => caches.delete(name));
    });
  }

  // 5. Redirect
  window.location.href = "/login";
};

const api = axios.create({
  baseURL: baseURL,
  withCredentials: true, // IMPORTANT: sends cookies
  headers: {
    "Content-Type": "application/json",
  },
});

const allowedApisWhenExpired = [
  "subscription/upgrade",
  "subscription/checkout-session",
  "logout",
  "user/profile"
];

interface FailedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let isRefreshing: boolean = false;
let failedQueue: FailedRequest[] = [];

const processQueue = (error: unknown, token: string | null = null): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};
/**
 * Request interceptor
 * (Optional: attach token if you are NOT using HttpOnly cookies)
 */
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("authToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const isExpired = sessionStorage.getItem("subscription_expired");

  if (isExpired) {
    const cleanUrl = config.url?.toLowerCase() || "";

    const isAllowed = allowedApisWhenExpired.some((url) =>
      cleanUrl.includes(url.toLowerCase())
    );
    if (!isAllowed) {
      return Promise.reject({
        message: "Blocked due to expired subscription",
      });
    }
  }

  return config;
});

/**
 * Response interceptor
 * Handles global errors (401, 403, etc.)
 */
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error?.response?.status;
    const message = error?.response?.data?.detail || error?.response?.data?.message;
    // if (error.response && error.response.status === 401) {
    //   // Clear all auth info
    //   localStorage.removeItem("authToken");
    //   localStorage.removeItem("refreshToken");
    //   localStorage.removeItem("userData");
    //   localStorage.removeItem("deviceData");
    //   localStorage.removeItem('addFrom');
    //   localStorage.removeItem('audio-recap-store')
    //   localStorage.removeItem('upload-storage')

    //   // Optional: clear cookies
    //   document.cookie = "authToken=; path=/;";

    //   // Show alert and redirect
    //   Swal.fire({
    //     icon: "warning",
    //     title: "Unauthorized",
    //     text: "Your session has expired or your account was logged in from another device.",
    //     showConfirmButton: false,
    //     timer: 3500, // auto-close after 3.5s
    //     timerProgressBar: true,
    //     willClose: () => {
    //       window.location.href = "/login"; // redirect to login
    //     },
    //   });
    // }

    if (
      status === 403 &&
      message === "Your subscription has expired or is inactive. Please renew your plan."
    ) {
      const isPopupShown = sessionStorage.getItem("subscription_popup_shown");

      if (!isPopupShown) {
        sessionStorage.setItem("subscription_popup_shown", "true");
        Swal.fire({
          icon: "warning",
          title: "Subscription Expired",
          text: message,
          showConfirmButton: false,
          timer: 2500,
          timerProgressBar: true,
          willClose: () => {
            window.location.href = "/dashboard/my-subscription";
          },
        });
      }

      // 🚫 BLOCK ALL FUTURE REQUESTS
      sessionStorage.setItem("subscription_expired", "true");
      // Swal.fire({
      //   icon: "warning",
      //   title: "Subscription Expired",
      //   text: message,
      //   showConfirmButton: false,
      //   confirmButtonText: "Renew Now",
      // }).then(() => {
      //   window.location.href = "/subscription";
      // });

      return Promise.reject(error);
    }

    if (
      status === 403 &&
      message === "This device is not authorized or is inactive."
    ) {
      logout();
      Swal.fire({
        icon: "warning",
        title: "Account logged in on another device",
        text: message,
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true,
        willClose: () => {
          window.location.href = "/login";
        },
      });

      return Promise.reject(error);
    }

    if ((error.response.status === 401) && !originalRequest._retry) {

      // if (originalRequest.url.includes("/refresh-token")) {
      // ✅ Match the real endpoint from your endpoints file
      if (originalRequest.url.includes(endpoints.generateAccessToken) ||
        originalRequest.url.includes("/refresh-token")) {
        logout();
        Swal.fire({
          icon: "warning",
          title: "Unauthorized",
          text: "Your session has expired or your account was logged in from another device.",
          showConfirmButton: false,
          timer: 3500, // auto-close after 3.5s
          timerProgressBar: true,
          willClose: () => {
            window.location.href = "/login"; // redirect to login
          },
        });
        return Promise.reject(error);
      }
      const refreshToken = localStorage.getItem("refreshToken");

      if (!refreshToken) {
        logout();
        window.location.href = "/login";
        return Promise.reject(error);
      }
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token: string) => {
          originalRequest.headers["Authorization"] = "Bearer " + token;
          return api(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        // 🔥 Dispatch Redux action instead of axios call
        const resultAction: any = await store.dispatch(
          GenerateAccessTokenAPI({ refresh: refreshToken })
        );

        // If refresh failed
        if (!resultAction?.payload?.access) {
          throw new Error("Refresh failed");
        }

        console.log("RESULT ACTION:", resultAction);
        console.log("PAYLOAD:", resultAction?.payload);

        const newAccessToken = resultAction.payload.access;

        localStorage.setItem("authToken", newAccessToken);
        // document.cookie = `authToken=${newAccessToken}; path=/;`;
        const expires = new Date();
        expires.setDate(expires.getDate() + 7);
        document.cookie = `authToken=${newAccessToken}; path=/; expires=${expires.toUTCString()}; SameSite=Lax; Secure`;

        originalRequest.headers["Authorization"] = "Bearer " + newAccessToken;

        api.defaults.headers.common["Authorization"] =
          "Bearer " + newAccessToken;
        processQueue(null, newAccessToken);

        return api(originalRequest);

      } catch (refreshError) {
        console.log("reaching")
        processQueue(refreshError, null);
        Swal.fire({
          icon: "warning",
          title: "Unauthorized",
          text: "Your session has expired or your account was logged in from another device.",
          showConfirmButton: false,
          timer: 3500, // auto-close after 3.5s
          timerProgressBar: true,
          willClose: () => {
            // window.location.href = "/login"; // redirect to login
            logout();
          },
        });
        logout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);


export default api;
