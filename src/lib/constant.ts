export const isValidEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
};

export const getErrorMessage = (error: any) => {
    const data = error?.response?.data;

    if (!data) return "Something went wrong";

    // detail is an array
    if (Array.isArray(data.detail)) {
        return data.detail[0];
    }

    // detail is an object
    if (typeof data.detail === "object") {
        return data.detail.message || JSON.stringify(data.detail);
    }

    // detail is a string
    if (typeof data.detail === "string") {
        return data.detail;
    }

    // fallback
    return data.message || "Something went wrong";
};

export const closeAllModals = () => {
    document.querySelectorAll(".modal-backdrop").forEach((el) => el.remove());
    document.body.classList.remove("modal-open");
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
};

export const getRecapImage = (recap: any) => {
    const seed = recap?.id || recap?.title || "audio";
    return `https://picsum.photos/seed/${seed}/400/300`;
};

export const getLibraryImage = (library: any) => {
    const seed = library?.id || library?.title || "library";
    return `https://picsum.photos/seed/${seed}/400/300`;
};

export const getUserProfileImage = () => {
    const seed = "user";

    return `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
};

export const PresentDate = () => {
    const today = new Date();
    const formattedDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
    return formattedDate;
}

export const parseCustomDate = (dateString: string) => {
    const [datePart, timePart] = dateString.split(", ");
    const [day, month, year] = datePart.split("/");

    return new Date(`${year}-${month}-${day}T${timePart}`);
};

export const formatTime = (timestamp: number | string) => {
    if (!timestamp) return "";

    // Convert number to string if needed
    const timestampStr = timestamp.toString();

    // If ISO
    if (timestampStr.includes("T")) {
        const d = new Date(timestampStr);
        return !isNaN(d.getTime())
            ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";
    }

    // If number timestamp (milliseconds)
    if (typeof timestamp === 'number') {
        const d = new Date(timestamp);
        return !isNaN(d.getTime())
            ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";
    }

    // If DD/MM/YYYY, HH:mm:ss
    if (timestampStr.includes("/")) {
        const [datePart, timePart] = timestampStr.split(", ");
        if (!datePart || !timePart) return "";

        const [day, month, year] = datePart.split("/");
        if (!day || !month || !year) return "";

        const d = new Date(`${year}-${month}-${day}T${timePart}`);
        return !isNaN(d.getTime())
            ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";
    }

    return "";
};

export const getFileIcon = (file: File) => {
    if (file.type === "application/pdf") return "📕";
    if (file.type.includes("word")) return "📘";
    return "📄";
};

export const getFileTypeLabel = (type: string) => {
    if (type.includes("pdf")) return "PDF";
    if (type.includes("word")) return "DOC";
    if (type.includes("presentation")) return "PPT";
    if (type.startsWith("image/")) return "IMAGE";
    return "FILE";
};