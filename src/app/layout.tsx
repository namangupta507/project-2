"use client"

import type { ReactNode } from "react";
import { ToastContainer } from "react-toastify";
// import "@/public/assets/css/stylesheet.css";
import { Providers } from "../providers/Providers";
import Script from "next/script";
import { AuthProvider } from "./context/AuthContext";
import { SideBarProvider } from "./context/SidebarContext";
import SwiperInit from "../components/swiper-slider";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { SearchProvider } from "./context/SearchContext";
import { ProfileImageProvider } from "./context/ProfileImageContext";
import RouteTracker from "../zustand/routeTrackerStore";
import { SidebarLibrarySearchProvider } from "./context/SidebarLibrarySearch";
import UploadInitializer from "../components/UploadInitializer";

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <head>
                <link rel="icon" href="/assets/images/favicon.png" />
                <link
                    rel="stylesheet"
                    href="https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.css"
                />
                {/* <link
                    rel="stylesheet"
                    href="https://cdnjs.cloudflare.com/ajax/libs/jqueryui/1.12.1/jquery-ui.min.css"
                /> */}
                <title>Nursify</title>
            </head>
            <body>
                <div>
                    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!}>
                        <Providers>
                            <AuthProvider>
                                <ProfileImageProvider>

                                    <SideBarProvider>
                                        <SearchProvider>
                                            <SidebarLibrarySearchProvider>
                                                <SwiperInit />
                                                <RouteTracker />
                                                <UploadInitializer />
                                                {children}
                                            </SidebarLibrarySearchProvider>
                                        </SearchProvider>
                                    </SideBarProvider>
                                </ProfileImageProvider>
                            </AuthProvider>
                            <ToastContainer position="top-right" autoClose={3000} limit={1} />
                        </Providers>
                    </GoogleOAuthProvider>
                </div>

                {/* <Script
          src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"
          strategy="afterInteractive"
        /> */}
                <Script
                    src="/assets/js/popper.min.js"
                    strategy="afterInteractive"
                />
                <Script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"
                    strategy="beforeInteractive"
                />
                <Script
                    src="/assets/js/bootstrap.min.js"
                    strategy="afterInteractive"
                />
                <Script
                    src="https://cdnjs.cloudflare.com/ajax/libs/jqueryui/1.12.1/jquery-ui.min.js"
                    strategy="afterInteractive"
                    onLoad={() => {
                        const $ = (window as any).$;

                        if ($ && $("#datepicker").length) {
                            $("#datepicker").datepicker({
                                dateFormat: "dd-mm-yy",
                                duration: "fast",
                                showOn: "button",
                                buttonImage: "/assets/images/cal-dash-icon.svg", // update path if needed
                                buttonImageOnly: true,
                                buttonText: "Filter By Date",
                                showButtonPanel: true,
                                closeText: "Apply",
                            });
                        }
                    }}
                />
            </body>
        </html >
    );
}
