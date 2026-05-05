export const isValidEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email.trim());
};

export const getErrorMessage = (error: any): string => {
    if (!error) return "Something went wrong";

    // If already a string (rejectWithValue case)
    if (typeof error === "string") return error;

    const data = error?.response?.data;

    if (!data) return error.message || "Something went wrong";

    // If detail is array
    if (Array.isArray(data.detail)) {
        return data.detail[0];
    }

    // If detail is string
    if (typeof data.detail === "string") {
        return data.detail;
    }

    // If detail is object
    if (typeof data.detail === "object" && data.detail !== null) {
        return data.detail.message || JSON.stringify(data.detail);
    }

    // If validation errors like { email: ["error"] }
    const firstKey = Object.keys(data)[0];
    if (Array.isArray(data[firstKey])) {
        return data[firstKey][0];
    }

    return data.message || "Something went wrong";
};

export const closeAllModals = () => {
    // Hide all open modals properly
    const modals = document.querySelectorAll(".modal.show");

    modals.forEach((modalEl) => {
        const instance = window.bootstrap.Modal.getInstance(modalEl);
        instance?.hide();   
    });

    // 🔥 Force remove leftover backdrops
    document.querySelectorAll(".modal-backdrop").forEach((el) => {
        el.remove();
    });

    // 🔥 Restore body scroll
    document.body.classList.remove("modal-open");
    document.body.style.overflow = "";
    document.body.style.paddingRight = "";
}

export const forceCloseModal = (id: string) => {
    const modalEl = document.getElementById(id);

    if (!modalEl) return;

    let instance = window.bootstrap.Modal.getInstance(modalEl);

    if (!instance) {
        instance = new window.bootstrap.Modal(modalEl);
    }

    instance.hide();
};

export const getRecapImage = (recap: any) => {
    const seed = recap?.id || recap?.title || "audio";
    return `https://picsum.photos/seed/${seed}/400/300`;
};

// export const getLibraryImage = (library: any) => {
//     const seed = library?.id || library?.title || "library";

//     return `https://loremflickr.com/400/300/book?lock=${seed}`;
// };

export const getLibraryImage = (library: any) => {
    const seed = library?.id || library?.title || "library";

    return `https://loremflickr.com/400/300/nursing,hospital,medical?lock=${seed}`;
};

export const getTestAndQuizImage = (item: any) => {
    const seed = item?.id || item?.title || "quiz";

    return `https://loremflickr.com/400/300/nursing,hospital,medical?lock=${seed}`;
};

export const getDisplayLibraryImage = (libraryItem: any) => {
    if (libraryItem?.logo && libraryItem.logo.trim() !== "") {
        return libraryItem.logo
    }
    return getLibraryImage(libraryItem)
}

export const getUserProfileImage = (seed?: string) => {
    const finalSeed = seed ?? "user";
    return `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(finalSeed)}`;
};

export const getDisplayTestAndQuizImage = (item: any) => {

    return getLibraryImage(item)
}

export const capitalizeFirst = (text: string) => {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
};

export const PresentDate = () => {
    const today = new Date();
    const formattedDate = `${today.getDate()}/${today.getMonth() + 1}/${today.getFullYear()}`;
    return formattedDate;
}

// export const parseCustomDate = (dateString: string) => {
//     const [datePart, timePart] = dateString.split(", ");
//     const [day, month, year] = datePart.split("/");

//     return new Date(`${year}-${month}-${day}T${timePart}`);
// };

export const parseCustomDate = (dateString: string) => {
    if (!dateString) return new Date().toISOString();

    // Expected: "25/02/2026, 13:16:42"
    const [datePart, timePart] = dateString.split(", ");

    if (!datePart || !timePart) return new Date().toISOString();

    const [day, month, year] = datePart.split("/");

    // Convert to ISO format
    const isoString = `${year}-${month}-${day}T${timePart}`;

    const date = new Date(isoString);

    return isNaN(date.getTime())
        ? new Date().toISOString()
        : date.toISOString();
};

export const formatTime = (timestamp: string) => {
    if (!timestamp) return "";

    // If ISO
    if (timestamp.includes("T")) {
        const d = new Date(timestamp);
        return !isNaN(d.getTime())
            ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";
    }

    // If DD/MM/YYYY, HH:mm:ss
    if (timestamp.includes("/")) {
        const [datePart, timePart] = timestamp.split(", ");
        const [day, month, year] = datePart.split("/");

        const d = new Date(`${year}-${month}-${day}T${timePart}`);
        return !isNaN(d.getTime())
            ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
            : "";
    }

    return "";
};
