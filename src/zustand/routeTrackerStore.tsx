"use client"

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function RouteTracker() {
    const pathname = usePathname();

    useEffect(() => {
        const current = localStorage.getItem("currentPath");

        if (current) {
            localStorage.setItem("previousPath", current);
        }

        localStorage.setItem("currentPath", pathname);
    }, [pathname]);

    return null;
}
