// src/utils/notificationService.ts
export async function requestNotificationPermission() {
  if (!("Notification" in window)) {
    console.warn("Notificações não suportadas neste navegador.");
    return false;
  }

  const permission = await Notification.requestPermission();
  return permission === "granted";
}

export function showNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission !== "granted") return;

  navigator.serviceWorker.ready.then((registration) => {
    registration.showNotification(title, {
      icon: "/icons/icon-192x192.png", // use seu ícone do manifest
      badge: "/icons/icon-96x96.png",
      vibrate: [200, 100, 200],
      ...options,
    });
  });
}
