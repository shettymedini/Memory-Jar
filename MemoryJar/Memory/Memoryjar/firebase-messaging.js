/* firebase-messaging-sw.js */

importScripts("https://www.gstatic.com/firebasejs/11.3.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/11.3.1/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyCnEJaV5AXkosI9C6SBjfdE9-sdDyioVvI",
  authDomain: "memory-jar-e2e3e.firebaseapp.com",
  projectId: "memory-jar-e2e3e",
  storageBucket: "memory-jar-e2e3e.appspot.com",
  messagingSenderId: "561207086408",
  appId: "1:561207086408:web:6d9758ed900a915700377d"
});

const messaging = firebase.messaging();

/* ✅ BACKGROUND NOTIFICATION */
messaging.onBackgroundMessage((payload) => {
  console.log("🌸 Background message received:", payload);

  self.registration.showNotification(
    payload.notification?.title || "💖 Memory Jar",
    {
      body: payload.notification?.body || "Hey sweetheart 💕 Time for a memory",
      icon: "icon.png",
      badge: "icon.png",
      vibrate: [200, 100, 200],
      silent: false
    }
  );
});

/* ✅ CLICK HANDLER */
self.addEventListener("notificationclick", function(event) {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/i.html?fromReminder=true")
  );
});
