importScripts("https://www.gstatic.com/firebasejs/10.0.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.0.0/firebase-messaging-compat.js");

firebase.initializeApp({
    apiKey: "AIzaSyAKksqFSile2IxhISRkOjb7xvuFdU8_-f4",
    authDomain: "nursery-1dd33.firebaseapp.com",
    projectId: "nursery-1dd33",
    messagingSenderId: "369597965996",
    appId: "1:369597965996:web:93fe24489b18345b536109",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
    self.registration.showNotification(payload.notification.title, {
        body: payload.notification.body,
    });
});