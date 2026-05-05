"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function SwiperInit() {
    const pathname = usePathname();
    type SwiperElement = HTMLElement & {
        swiper?: any;
    };
    useEffect(() => {
        if (typeof window === "undefined") return;

        const initSwipers = () => {
            if (!window.Swiper) return;

            document
                .querySelectorAll(
                    ".swiper.explore-slider, .swiper.library-slider, .swiper-container, .swiper_top, .swiper_bottom"
                )
                .forEach((swiperEl) => {
                    const el = swiperEl as SwiperElement;
                    if (el.swiper) {
                        el.swiper.destroy(true, true);
                    }
                    // ===============================
                    // 🔵 CLIENT TOP SLIDER
                    // ===============================
                    if (swiperEl.classList.contains("swiper_top")) {

                        new window.Swiper(swiperEl, {
                            speed: 10000,
                            direction: "horizontal",
                            loop: true,
                            slidesPerView: 5,
                            spaceBetween: 20,
                            freeMode: true,
                            autoplay: {
                                delay: 0,
                                disableOnInteraction: false,
                            },
                            breakpoints: {
                                0: { slidesPerView: 1 },
                                1000: { slidesPerView: 3 },
                                1200: { slidesPerView: 5 },
                            },
                        });

                        return;
                    }

                    // ===============================
                    // 🔵 CLIENT BOTTOM SLIDER
                    // ===============================
                    if (swiperEl.classList.contains("swiper_bottom")) {

                        new window.Swiper(swiperEl, {
                            speed: 10000,
                            direction: "horizontal",
                            loop: true,
                            slidesPerView: 5,
                            spaceBetween: 20,
                            freeMode: true,
                            autoplay: {
                                delay: 0,
                                reverseDirection: true,
                                disableOnInteraction: false,
                            },
                            breakpoints: {
                                0: { slidesPerView: 1 },
                                1000: { slidesPerView: 3 },
                                1200: { slidesPerView: 5 },
                            },
                        });

                        return;
                    }

                    // ===============================
                    // 🔵 COMMON CARD SLIDERS (Explore / Library)
                    // ===============================
                    const outerCard = swiperEl.closest(".common-outer-card");

                    if (outerCard) {

                        const nextBtn = outerCard.querySelector(".swiper-button-next");
                        const prevBtn = outerCard.querySelector(".swiper-button-prev");

                        new window.Swiper(swiperEl, {
                            spaceBetween: 24,
                            slidesPerView: 3,
                            navigation: {
                                nextEl: nextBtn,
                                prevEl: prevBtn,
                            },
                            breakpoints: {
                                0: { slidesPerView: 1.2 },
                                480: { slidesPerView: 2 },
                                768: { slidesPerView: 2.5 },
                                1024: { slidesPerView: 3 },
                            },
                        });

                        return;
                    }

                    // ===============================
                    // 🔵 VERTICAL PAGINATION SLIDER
                    // ===============================
                    new window.Swiper(swiperEl, {
                        direction: "vertical",
                        effect: "fade",
                        speed: 400,
                        slidesPerView: 1,
                        loop: false,
                        pagination: {
                            el: swiperEl.querySelector(".swiper-pagination"),
                            clickable: true,
                            renderBullet: function (index: any, className: any) {
                                return `<span class="${className}">${index + 1}</span>`;
                            },
                        },
                        mousewheel: {
                            invert: false,
                            forceToAxis: false,
                            thresholdDelta: 50,
                            sensitivity: 1,
                        },
                        on: {
                            slideChange: (swiper: any) => {
                                swiper.slides.forEach((slide: any) => {
                                    const background = slide.querySelector(".background");
                                    if (background) background.classList.remove("animation");
                                });

                                const activeSlide = swiper.slides[swiper.activeIndex];
                                const background = activeSlide?.querySelector(".background");

                                if (background) background.classList.add("animation");
                            },
                        },
                    });

                });

            return null;
        };

        if (window.Swiper) {
            setTimeout(initSwipers, 100);
        } else {
            const script = document.createElement("script");
            script.src =
                "https://cdn.jsdelivr.net/npm/swiper@12/swiper-bundle.min.js";
            script.onload = () => setTimeout(initSwipers, 100);
            document.body.appendChild(script);
        }
    }, [pathname]);

    return null

}