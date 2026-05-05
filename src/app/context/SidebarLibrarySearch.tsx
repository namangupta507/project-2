"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useState } from "react";

interface SearchContextType {
    searchLibrary: string;
    setSearchLibrary: (value: string) => void;
    clearSearchLibrary: () => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export const SidebarLibrarySearchProvider = ({ children }: { children: React.ReactNode }) => {
    const [searchLibrary, setSearchLibrary] = useState("");
    const pathname = usePathname()

    const clearSearchLibrary = () => setSearchLibrary("");

    useEffect(() => {
        clearSearchLibrary(); // clear search whenever pathname changes
    }, [pathname]);

    return (
        <SearchContext.Provider value={{ searchLibrary, setSearchLibrary, clearSearchLibrary }}>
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
