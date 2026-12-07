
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

// Receive background push notifications
messaging.onBackgroundMessage((payload) => {
  const title =
    payload.data?.title || "Nelian's World 💗";

  const options = {
    body: payload.data?.body || "You have a new message!",
    icon: new URL("assets/images/nel.jpg", self.registration.scope).href,
    badge: new URL("assets/images/nel.jpg", self.registration.scope).href,
    data: {
      url: new URL("chat.html", self.registration.scope).href
    }
  };

  self.registration.showNotification(title, options);
});

// Open the chat when the notification is tapped
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const chatUrl = event.notification.data?.url ||
    new URL("chat.html", self.registration.scope).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.startsWith(self.registration.scope)) {
          return client.focus().then(() => client.navigate(chatUrl));
        }
      }

      return clients.openWindow(chatUrl);
    })
  );
});
