"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function useRouteTracker() {
    const pathname = usePathname();
    const [previousPath, setPreviousPath] = useState<string | null>(null);

    useEffect(() => {
        const current = localStorage.getItem("currentPath");

        if (current) {
            localStorage.setItem("previousPath", current);
            setPreviousPath(current);
        }

        localStorage.setItem("currentPath", pathname);
    }, [pathname]);

    return { previousPath };
}