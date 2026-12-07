
/* =========================================
   NELIAN'S WORLD
   OFFLINE CACHE + FIREBASE PUSH NOTIFICATIONS
========================================= */

// Firebase Messaging libraries
importScripts(
    "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js"
);

importScripts(
    "https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js"
);

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyAVd9A7JmPReIibkvVVZY8n49RLoX42Q78",
    authDomain: "rodnie-and-nelian-chat.firebaseapp.com",
    databaseURL: "https://rodnie-and-nelian-chat-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "rodnie-and-nelian-chat",
    storageBucket: "rodnie-and-nelian-chat.firebasestorage.app",
    messagingSenderId: "887404308542",
    appId: "1:887404308542:web:3d11950febe81f4179096f",
    measurementId: "G-FLBFDLYBF9"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

const CACHE_NAME = "nelians-world-v1";

const CORE_FILES = [
    "./",
    "./homepage.html",
    "./games.html",
    "./memories.html",
    "./chat.html",
    "./navigation.css",
    "./navigation.js"
];


/* =========================================
   BACKGROUND PUSH NOTIFICATIONS
========================================= */

messaging.onBackgroundMessage((payload) => {

    console.log("Background message received:", payload);

    const title =
        payload.data?.title || "Nelian's World 💗";

    const options = {
        body: payload.data?.body || "You have a new message! 💗",

        icon: new URL(
            "assets/images/nel.jpg",
            self.registration.scope
        ).href,

        badge: new URL(
            "assets/images/nel.jpg",
            self.registration.scope
        ).href,

        tag: payload.data?.messageId || "nelian-new-message",

        renotify: true,

        data: {
            url: new URL(
                "chat.html",
                self.registration.scope
            ).href
        }
    };

    return self.registration.showNotification(title, options);
});


/* =========================================
   NOTIFICATION CLICK
========================================= */

self.addEventListener("notificationclick", event => {

    event.notification.close();

    const chatUrl =
        event.notification.data?.url ||
        new URL("chat.html", self.registration.scope).href;

    event.waitUntil(

        clients.matchAll({
            type: "window",
            includeUncontrolled: true
        }).then(windowClients => {

            for (const client of windowClients) {

                if (client.url.startsWith(self.registration.scope)) {

                    return client.focus().then(() => {
                        return client.navigate(chatUrl);
                    });

                }

            }

            return clients.openWindow(chatUrl);

        })

    );

});


/* =========================================
   INSTALL
========================================= */

self.addEventListener("install", event => {

    event.waitUntil(

        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(CORE_FILES);
        })

    );

    self.skipWaiting();

});


/* =========================================
   ACTIVATE
========================================= */

self.addEventListener("activate", event => {

    event.waitUntil(

        caches.keys().then(keys => {

            return Promise.all(

                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))

            );

        })

    );

    self.clients.claim();

});


/* =========================================
   FETCH
========================================= */

self.addEventListener("fetch", event => {

    const request = event.request;

    if (request.method !== "GET") return;

    const url = new URL(request.url);

    // Only handle files from this website
    if (url.origin !== self.location.origin) return;

    // Website pages: internet first, cache fallback
    if (request.mode === "navigate") {

        event.respondWith(

            fetch(request)
                .then(response => {

                    if (response.ok) {

                        const copy = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, copy);
                        });

                    }

                    return response;

                })
                .catch(async () => {

                    const cachedPage = await caches.match(request);

                    if (cachedPage) return cachedPage;

                    return (
                        await caches.match("./homepage.html")
                    ) || new Response(
                        "Nelian's World is currently offline.",
                        {
                            headers: {
                                "Content-Type": "text/plain"
                            }
                        }
                    );

                })

        );

        return;

    }

    // Images, CSS and JavaScript: cache first
    event.respondWith(

        caches.match(request).then(cachedResponse => {

            const networkUpdate = fetch(request)
                .then(response => {

                    if (response.ok) {

                        const copy = response.clone();

                        caches.open(CACHE_NAME).then(cache => {
                            cache.put(request, copy);
                        });

                    }

                    return response;

                });

            return cachedResponse || networkUpdate;

        })

    );

});
