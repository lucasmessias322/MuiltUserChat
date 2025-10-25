import { useEffect } from "react";
import { db } from "../firebaseConfig";
import { writeBatch, doc, arrayUnion } from "firebase/firestore";

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
  readBy?: string[];
}

export function useMarkRead(
  messages: Message[],
  chatId: string | null,
  currentUserUid: string | null,
  selectedUserUid: string | null
) {
  useEffect(() => {
    if (!chatId || !currentUserUid || !selectedUserUid) return;
    let windowFocused = document.hasFocus();

    const markAsRead = async () => {
      if (document.hidden || !windowFocused) return;
      const batch = writeBatch(db);
      messages.forEach((message) => {
        // Only mark messages sent by the other user (not the current user)
        if (
          message.senderId !== currentUserUid &&
          (!message.readBy || !message.readBy.includes(currentUserUid))
        ) {
          batch.update(doc(db, `chats/${chatId}/messages`, message.id), {
            readBy: arrayUnion(currentUserUid),
          });
        }
      });
      try {
        await batch.commit();
      } catch (error) {
        console.error("Error marking messages as read:", error);
      }
    };

    const handleVisibility = () => {
      if (!document.hidden && windowFocused) markAsRead();
    };
    const handleFocus = () => {
      windowFocused = true;
      markAsRead();
    };
    const handleBlur = () => {
      windowFocused = false;
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    // Mark messages as read when the chat is opened
    markAsRead();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
    };
  }, [messages, chatId, currentUserUid, selectedUserUid]);
}