import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type NotificationType = {
    title?: string;
    body?: string;
    time?: string;
};

type NotificationState = {
    notifications: NotificationType[];
    unreadCount: number;
};

const initialState: NotificationState = {
    notifications: [],
    unreadCount: 0,
};

const notificationSlice = createSlice({
    name: "notifications",
    initialState,
    reducers: {
        addNotification: (state, action: PayloadAction<NotificationType>) => {
            state.notifications.unshift(action.payload);
            state.unreadCount += 1;
        },
        clearNotifications: (state) => {
            state.notifications = [];
            state.unreadCount = 0;
        },
        markAllAsRead: (state) => {
            state.unreadCount = 0;
        },
    },
});

export const {
    addNotification,
    clearNotifications,
    markAllAsRead,
} = notificationSlice.actions;

export default notificationSlice.reducer;