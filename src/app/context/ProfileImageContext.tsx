"use client";

import {
    useState,
    createContext,
    useContext,
    useEffect,
    ReactNode,
} from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/src/redux/store";
import { getUserProfileImage } from "@/src/lib/constants";

// ------------------
// Types
// ------------------
interface ProfileImageContextType {
    profileImage: string;
    updateProfileImage: (newImageUrl: string) => void;
}

interface ProfileImageProviderProps {
    children: ReactNode;
}

// ------------------
// Context
// ------------------
const ProfileImageContext = createContext<ProfileImageContextType | undefined>(
    undefined
);

// ------------------
// Provider
// ------------------
export const ProfileImageProvider = ({
    children,
}: ProfileImageProviderProps) => {
    // const [profileImage, setProfileImage] = useState<string>(
    //     "/assets/images/user.png"
    // );

    // const [profileImage, setProfileImage] = useState<string>("");
    const { response: profileResponse } = useSelector(
        (state: RootState) => state.userProfile
    );

    const [profileImage, setProfileImage] = useState<string>(() => {
        if (profileResponse?.profile_pic) {
            return profileResponse.profile_pic;
        }
        return getUserProfileImage(profileResponse?.name || "");
    });

    const updateProfileImage = (newImageUrl: string) => {
        setProfileImage(newImageUrl);
    };

    useEffect(() => {
        if (!profileResponse) return;

        const newImage = profileResponse.profile_pic
            ? profileResponse.profile_pic
            : getUserProfileImage(profileResponse?.name || "");

        setProfileImage(prev => (prev === newImage ? prev : newImage));
    }, [profileResponse?.profile_pic, profileResponse?.name]);

    return (
        <ProfileImageContext.Provider
            value={{ profileImage, updateProfileImage }}
        >
            {children}
        </ProfileImageContext.Provider>
    );
};

// ------------------
// Hook
// ------------------
export const useProfileImage = () => {
    const context = useContext(ProfileImageContext);
    if (!context) {
        throw new Error(
            "useProfileImage must be used within a ProfileImageProvider"
        );
    }
    return context;
};
