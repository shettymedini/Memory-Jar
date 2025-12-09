self.addEventListener("install", () => {
  console.log("🌿 SW installed");
  self.skipWaiting();
});

self.addEventListener("activate", () => {
  console.log("🌸 SW activated");
});

self.addEventListener("message", event => {
  if (event.data?.type === "SET_REMINDER") {
    scheduleReminder(event.data.time);
  }
});

function scheduleReminder(time) {
  const [hh, mm] = time.split(":").map(Number);

  const now = new Date();
  const notifyAt = new Date();
  notifyAt.setHours(hh, mm, 0, 0);

  if (notifyAt <= now) {
    notifyAt.setDate(notifyAt.getDate() + 1);
  }

  const delay = notifyAt - now;

  setTimeout(() => {
    self.registration.showNotification("💖 Memory Jar", {
      body: "Hey sweetheart 💕 tap to see a happy memory",
      icon: "icon.png",
      badge: "icon.png",
      vibrate: [200, 100, 200],
      tag: "memory-jar-reminder",
      requireInteraction: true,
      silent: false
    });
  }, delay);
}

self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow("i.html?fromReminder=true")
  );
});
