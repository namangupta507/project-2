"use client";

import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";
import { loginStateReset } from "@/src/redux/slices/auth/LoginSlice";
import { logoutStateReset } from "@/src/redux/slices/auth/LogoutSlice";
import { AppDispatch } from "@/src/redux/store";
// import { useFlashcardStore } from "@/src/zustand/flashCardStore";
// import { useMaterialViewStore } from "@/src/zustand/materialViewStore";
// import { useMaterialStore } from "@/src/zustand/store";
// import { useUploadStore } from "@/src/zustand/uploadStore";
import { useRouter } from "next/navigation";
import { createContext, ReactNode, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";

// Define the context type
interface AuthContextType {
    isAuthenticated: boolean;
    login: (token: string, refresh_token: string, user_data: any, device: any) => void;
    logout: () => void,
    fetchProfile: () => void
}

export const AuthContext = createContext<AuthContextType>({
    isAuthenticated: false,
    login: () => { },
    logout: () => { },
    fetchProfile: () => { }
});


interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {

    const [isAuthenticated, setIsAuthenticated] = useState(false)
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>()
    const hasFetched = useRef(false);
    // const { reset } = useFlashcardStore();
    // const { clearAll } = useMaterialStore()
    // const { clearAll: clearAllOfUpload } = useUploadStore()
    // const { setActiveView, setSource } = useMaterialViewStore()

    const login = (token: string, refresh_token: string, user_data: any, device_detail: any) => {
        document.cookie = `authToken=${token}; path=/;`;
        localStorage.setItem('authToken', token);
        localStorage.setItem('refreshToken', refresh_token);
        localStorage.setItem(`userData`, JSON.stringify(user_data));
        localStorage.setItem(`deviceData`, JSON.stringify(device_detail));
        setIsAuthenticated(true);
    };

    const logout = () => {
        // Remove cookie by setting it to empty
        // document.cookie = "authToken=; path=/;";
        // sessionStorage.removeItem(`authToken`);
        // localStorage.removeItem('authToken');
        // localStorage.removeItem('refreshToken');
        // localStorage.removeItem('userData');
        // localStorage.removeItem('deviceData');
        // localStorage.removeItem('addFrom');
        // sessionStorage.removeItem("otp_timer");
        // localStorage.removeItem("previousPath");
        // localStorage.removeItem("previousPath");
        // reset();
        // clearAll();
        // clearAllOfUpload();
        // setSource('');
        // setActiveView('split')
        localStorage.clear();          // 🔥 clears ALL localStorage
        sessionStorage.clear();        // optional but good practice

        // Clear cookies if needed
        document.cookie = "authToken=; path=/;";
        setIsAuthenticated(false);
        dispatch(logoutStateReset());
        dispatch(loginStateReset());
        // Clear cookies if needed
        // document.cookie = "authToken=; path=/;";
        setIsAuthenticated(false);
        dispatch(logoutStateReset());
        dispatch(loginStateReset());

        // 4. Clear cookies
        document.cookie.split(";").forEach((cookie) => {
            document.cookie = cookie
                .replace(/^ +/, "")
                .replace(
                    /=.*/,
                    "=;expires=" + new Date(0).toUTCString() + ";path=/"
                );
        });

        // 5. Clear service worker cache (if used)
        if ("caches" in window) {
            caches.keys().then((names) => {
                names.forEach((name) => {
                    caches.delete(name);
                });
            });
        }
        // router.push('/login')
        window.location.href = "/login";
    };

    const fetchProfile = async () => {
        try {
            await dispatch(GetUserProfileApi());
        } catch (error) {
            console.error("Failed to fetch profile:", error);
        }
    };

    // const fetchLibraries = async () => {
    //     try {
    //         await dispatch(GetMyLibraryApi());
    //     } catch (error) {
    //         console.error("Failed to fetch libraries:", error);
    //     }
    // }

    // useEffect(() => {
    //     if (isAuthenticated) {
    //         fetchProfile();
    //         // fetchLibraries()
    //     }
    // }, [isAuthenticated]);

    useEffect(() => {
        const token = localStorage.getItem('authToken');

        if (token && !hasFetched.current) {
            hasFetched.current = true;
            setIsAuthenticated(true);
            fetchProfile();
        }
    }, []);

    // Provide authentication state and functions to the rest of the app
    return (
        <AuthContext.Provider value={{ isAuthenticated, login, logout, fetchProfile }}>
            {children}
        </AuthContext.Provider>
    );
}





// "use client";

// import { GetMyLibraryApi } from "@/src/redux/actions/my-library/GetLibraryAction";
// import { GetUserProfileApi } from "@/src/redux/actions/profile/GetProfileAction";
// import { loginStateReset } from "@/src/redux/slices/auth/LoginSlice";
// import { logoutStateReset } from "@/src/redux/slices/auth/LogoutSlice";
// import { AppDispatch } from "@/src/redux/store";
// // import { useFlashcardStore } from "@/src/zustand/flashCardStore";
// // import { useMaterialViewStore } from "@/src/zustand/materialViewStore";
// // import { useMaterialStore } from "@/src/zustand/store";
// // import { useUploadStore } from "@/src/zustand/uploadStore";
// import { useRouter } from "next/navigation";
// import { createContext, ReactNode, useEffect, useState } from "react";
// import { useDispatch } from "react-redux";

// // Define the context type
// interface AuthContextType {
//     isAuthenticated: boolean;
//     login: (token: string, refresh_token: string, user_data: any, device: any) => void;
//     logout: () => void,
//     fetchProfile: () => void
// }

// export const AuthContext = createContext<AuthContextType>({
//     isAuthenticated: false,
//     login: () => { },
//     logout: () => { },
//     fetchProfile: () => { }
// });


// interface AuthProviderProps {
//     children: ReactNode;
// }

// export const AuthProvider = ({ children }: AuthProviderProps) => {

//     const [isAuthenticated, setIsAuthenticated] = useState(false)
//     const router = useRouter();
//     const dispatch = useDispatch<AppDispatch>()
//     // const { reset } = useFlashcardStore();
//     // const { clearAll } = useMaterialStore()
//     // const { clearAll: clearAllOfUpload } = useUploadStore()
//     // const { setActiveView, setSource } = useMaterialViewStore()

//     const login = (token: string, refresh_token: string, user_data: any, device_detail: any) => {
//         // document.cookie = `authToken=${token}; path=/;`;
//         const expires = new Date();
//         expires.setDate(expires.getDate() + 7);
//         document.cookie = `authToken=${token}; path=/; expires=${expires.toUTCString()}; SameSite=Lax; Secure`;
//         localStorage.setItem('authToken', token);
//         localStorage.setItem('refreshToken', refresh_token);
//         localStorage.setItem(`userData`, JSON.stringify(user_data));
//         localStorage.setItem(`deviceData`, JSON.stringify(device_detail));
//         setIsAuthenticated(true);
//         fetchProfile();
//     };

//     const logout = () => {
//         // Remove cookie by setting it to empty
//         // document.cookie = "authToken=; path=/;";
//         // sessionStorage.removeItem(`authToken`);
//         // localStorage.removeItem('authToken');
//         // localStorage.removeItem('refreshToken');
//         // localStorage.removeItem('userData');
//         // localStorage.removeItem('deviceData');
//         // localStorage.removeItem('addFrom');
//         // sessionStorage.removeItem("otp_timer");
//         // localStorage.removeItem("previousPath");
//         // localStorage.removeItem("previousPath");
//         // reset();
//         // clearAll();
//         // clearAllOfUpload();
//         // setSource('');
//         // setActiveView('split')
//         document.cookie = "authToken=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax; Secure";
//         localStorage.clear();          // 🔥 clears ALL localStorage
//         sessionStorage.clear();        // optional but good practice

//         // Clear cookies if needed
//         // document.cookie = "authToken=; path=/;";
//         setIsAuthenticated(false);
//         dispatch(logoutStateReset());
//         dispatch(loginStateReset());

//         // 4. Clear cookies
//         document.cookie.split(";").forEach((cookie) => {
//             document.cookie = cookie
//                 .replace(/^ +/, "")
//                 .replace(
//                     /=.*/,
//                     "=;expires=" + new Date(0).toUTCString() + ";path=/"
//                 );
//         });

//         // 5. Clear service worker cache (if used)
//         if ("caches" in window) {
//             caches.keys().then((names) => {
//                 names.forEach((name) => {
//                     caches.delete(name);
//                 });
//             });
//         }
//         // router.push('/login')
//         window.location.href = "/login";
//     };

//     const fetchProfile = async () => {
//         try {
//             await dispatch(GetUserProfileApi());
//         } catch (error) {
//             console.error("Failed to fetch profile:", error);
//         }
//     };

//     // const fetchLibraries = async () => {
//     //     try {
//     //         await dispatch(GetMyLibraryApi());
//     //     } catch (error) {
//     //         console.error("Failed to fetch libraries:", error);
//     //     }
//     // }

//     useEffect(() => {
//         if (isAuthenticated) {
//             fetchProfile();
//             // fetchLibraries()
//         }
//     }, [isAuthenticated]);

//     // useEffect(() => {
//     //     const checkAuth = () => {
//     //         const token = localStorage.getItem('authToken');
//     //         if (token) {
//     //             setIsAuthenticated(true)
//     //             fetchProfile();
//     //         } else {
//     //             setIsAuthenticated(false)
//     //         }
//     //     };
//     //     checkAuth();// Run the checkAuth function when the component mounts
//     // }, []); // Empty dependency array means this runs only on component mount

//     useEffect(() => {
//         const checkAuth = () => {
//             // ✅ Check BOTH localStorage AND cookie as fallback
//             const tokenFromStorage = localStorage.getItem('authToken');

//             // Helper to read cookie
//             const getCookie = (name: string) => {
//                 const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
//                 return match ? match[2] : null;
//             };

//             const tokenFromCookie = getCookie('authToken');
//             const token = tokenFromStorage || tokenFromCookie;

//             if (token) {
//                 // ✅ If cookie was missing but localStorage had it, re-set the cookie
//                 if (!tokenFromCookie && tokenFromStorage) {
//                     const expires = new Date();
//                     expires.setDate(expires.getDate() + 7);
//                     document.cookie = `authToken=${tokenFromStorage}; path=/; expires=${expires.toUTCString()}; SameSite=Lax; Secure`;
//                 }
//                 setIsAuthenticated(true);
//                 fetchProfile();
//             } else {
//                 setIsAuthenticated(false);
//             }
//         };
//         checkAuth();
//     }, []);

//     // Provide authentication state and functions to the rest of the app
//     return (
//         <AuthContext.Provider value={{ isAuthenticated, login, logout, fetchProfile }}>
//             {children}
//         </AuthContext.Provider>
//     );
// }