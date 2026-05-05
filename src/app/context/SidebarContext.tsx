"use client";

import {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from "react";

interface SideBarContextType {
    isSidebarHidden: boolean;
    toggleSidebar: () => void;
}

const SideBarContext = createContext<SideBarContextType | undefined>(undefined);

interface SideBarProviderProps {
    children: ReactNode;
}

export const SideBarProvider = ({ children }: SideBarProviderProps) => {
    const [isSidebarHidden, setIsSidebarHidden] = useState(false);

    const toggleSidebar = () => {
        setIsSidebarHidden((prev) => !prev);
    };

    useEffect(() => {
        if (typeof window === "undefined") return;

        const handleResize = () => {
            setIsSidebarHidden(window.innerWidth < 1024);
        };

        handleResize();
        window.addEventListener("resize", handleResize);

        return () => window.removeEventListener("resize", handleResize);
    }, []);

    return (
        <SideBarContext.Provider value={{ isSidebarHidden, toggleSidebar }}>
            {children}
        </SideBarContext.Provider>
    );
};

export const useSideBarContext = () => {
    const context = useContext(SideBarContext);
    if (!context) {
        throw new Error(
            "useSideBarContext must be used within a SideBarProvider"
        );
    }
    return context;
};
