importScripts('https://www.gstatic.com/firebasejs/11.3.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.3.1/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyCnEJaV5AXkosI9C6SBjfdE9-sdDyioVvI",
  authDomain: "memory-jar-e2e3e.firebaseapp.com",
  projectId: "memory-jar-e2e3e",
  messagingSenderId: "561207086408",
  appId: "1:561207086408:web:6d9758ed900a915700377d"
});
self.addEventListener("notificationclick", function(event) {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("/memoryjar/i.html?from=push")
  );
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("🔔 Background message", payload);

self.registration.showNotification("💖 Memory Jar", {
  body: "Put your happy memory today to keep your streak glowing ✨",
  icon: "icon.png",
  badge: "icon.png",
  vibrate: [150, 80, 150],
  silent: false
});
  // ✅ system ding sound
  });
