// src/lib/notification.ts

import { getToken, onMessage } from "firebase/messaging";
import { getFirebaseMessaging } from "./firebase";
import { addNotification } from "../redux/slices/notifications/NotificationSlice";


export const initNotifications = async (dispatch: any) => {
    try {
        const messaging = await getFirebaseMessaging();
        if (!messaging) return;

        // ✅ ONLY LISTENER (no permission, no token)
        onMessage(messaging, (payload) => {
            console.log("Foreground message:", payload);

            // dispatch({
            //     type: "notifications/addNotification",
            //     payload: {
            //         title: payload.notification?.title,
            //         body: payload.notification?.body,
            //     },
            // });

            onMessage(messaging, (payload) => {
                dispatch(
                    addNotification({
                        title: payload.notification?.title,
                        body: payload.notification?.body,
                        time: new Date().toISOString(),
                    })
                );
            });
        });

    } catch (err) {
        console.log("Notification error:", err);
    }
};
// export const initNotifications = async (dispatch: any) => {
//     try {
//         // ✅ Avoid asking again if already handled
//         if (Notification.permission === "denied") return;

//         const permission = await Notification.requestPermission();

//         if (permission !== "granted") {
//             console.log("Permission denied");
//             return;
//         }

//         const messaging = await getFirebaseMessaging();
//         if (!messaging) return;

//         const token = await getToken(messaging, {
//             vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
//         });

//         console.log("FCM TOKEN:", token);

//         // 👉 Save token to backend
//         // await api.post("/save-token", { token });

//         // ✅ Foreground listener
//         onMessage(messaging, (payload) => {
//             console.log("Foreground message:", payload);

//             dispatch({
//                 type: "notifications/addNotification",
//                 payload: {
//                     title: payload.notification?.title,
//                     body: payload.notification?.body,
//                 },
//             });
//         });

//     } catch (err) {
//         console.log("Notification error:", err);
//     }
// };