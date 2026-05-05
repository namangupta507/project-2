"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

interface SearchContextType {
    search: string;
    setSearch: (value: string) => void;
    clearSearch: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SearchProvider = ({ children }: { children: React.ReactNode }) => {
    const [search, setSearch] = useState("");
    const pathname = usePathname()

    const clearSearch = () => setSearch("");

    useEffect(() => {
        clearSearch(); // clear search whenever pathname changes
    }, [pathname]);

    return (
        <SearchContext.Provider value={{ search, setSearch, clearSearch }}>
            {children}
        </SearchContext.Provider>
    );
};

export const useSearch = () => {
    const context = useContext(SearchContext);
    if (!context) {
        throw new Error("useSearch must be used within SearchProvider");
    }
    return context;
};
