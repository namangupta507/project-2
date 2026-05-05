import api from "./api";

export const login = async (payload: {
    email: string;
    password: string;
}) => {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
    });
    return response;
};

export const logout = async () => {
    await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
    });
};

export const signup = async (payload: {
    email: string;
    name: string;
    password: string;
    confirm_password: string;
}) => {
    const response = await api.post("/auth/signup/", payload);
    return response;
};

export const verifyOtp = async (payload: {
    email: string;
    otp: number;
    resend: boolean;
}) => {
    const response = await api.post("/auth/verify-otp/", payload);
    return response;
};