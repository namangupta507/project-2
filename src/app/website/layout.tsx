"use client"

import "@/public/assets2/css/stylesheet.css";
import SwiperInit from "@/src/components/swiper-slider";
import Footer from "@/src/components/website/footer/page";
import WebsiteHeader from "@/src/components/website/header/page";
import WebsiteHeroSection from "@/src/components/website/hero-section/page";
import { usePathname } from "next/navigation";
import Script from "next/script";

export default function LandingLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const location = usePathname()

    const isWebsiteHome = location === "/website";
    return (
        <>
            <div className="bg_div">
                <WebsiteHeader />
                {isWebsiteHome &&
                    <WebsiteHeroSection />}
            </div>
            <SwiperInit />
            {children}

            <Footer />

            <Script
                src="/assets2/js/popper.min.js"
                strategy="beforeInteractive"
            />

            <Script
                src="/assets2/js/bootstrap.min.js"
                strategy="beforeInteractive"
            />
        </>
    )

}