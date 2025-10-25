// public/firebase-messaging-sw.js
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

const firebaseConfig = {
  apiKey: "SUA_API_KEY",
  authDomain: "SEU_AUTH_DOMAIN",
  projectId: "SEU_PROJECT_ID",
  storageBucket: "SEU_STORAGE_BUCKET",
  messagingSenderId: "SEU_MESSAGING_SENDER_ID",
  appId: "SEU_APP_ID",
  measurementId: "SEU_MEASUREMENT_ID",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log("[firebase-messaging-sw.js] Mensagem em segundo plano recebida: ", payload);
  const notificationTitle = payload.notification?.title || "Nova mensagem";
  const notificationOptions = {
    body: payload.notification?.body || "Você recebeu uma nova mensagem.",
    icon: "/icon.png", // Ícone da notificação
    data: {
      chatId: payload.data?.chatId, // Inclua o chatId para navegação
    },
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

// Opcional: Lidar com cliques na notificação
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const chatId = event.notification.data.chatId;
  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // Se há uma janela aberta, focar nela
        for (const client of clientList) {
          if (client.url.includes(chatId) && "focus" in client) {
            return client.focus();
          }
        }
        // Se não, abrir uma nova janela com o chat
        if (clients.openWindow) {
          return clients.openWindow(`/chat/${chatId}`);
        }
      })
  );
});