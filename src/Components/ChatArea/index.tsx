
import React, { useState, useEffect, useRef } from "react";
import { FiSearch, FiMoreVertical, FiArrowLeft } from "react-icons/fi";
import {
  ChatContainer,
  ChatHeader,
  BackButton,
  MessagesArea,
  MessageBubble,
  MessageInput,
  EmptyChat,
  MessageUsername,
  MessageText,
  UserNameAndAvatar,
  OnlineStatus,
} from "./styles";
import { HeaderIcons } from "../common/HeaderIcons";
import { db } from "../../firebaseConfig";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  doc,
} from "firebase/firestore";
import { IoSend } from "react-icons/io5";
import styled from "styled-components";
import { useMarkRead } from "../../Hooks/useMarkRead";
import { UserAvatar } from "../Sidebar/styles";
import { LetterAvatar } from "../LetterAvatar";

interface ChatAreaProps {
  show: boolean;
  selectedChat: string | null;
  selectedUser: {
    uid: string;
    displayName: string;
    photoURL: string;
    online: boolean;
  } | null;
  onBack: () => void;
  currentUserUid: string | null;
}

interface Message {
  id: string;
  senderId: string;
  text: string;
  timestamp: any;
  readBy?: string[];
}

export function timeAgo(timestamp: any): string {
  if (!timestamp) return "";
  const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffH = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffH / 24);

  const isToday = date.toDateString() === now.toDateString();
  const isYesterday =
    new Date(now.setDate(now.getDate() - 1)).toDateString() ===
    date.toDateString();

  if (diffSec < 60) return "Agora";
  if (diffMin < 60) return `há ${diffMin} min`;
  if (isToday) {
    return date.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  if (isYesterday) return "ontem";
  if (diffDays < 7) return `há ${diffDays} dia${diffDays > 1 ? "s" : ""}`;
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export const ChatArea: React.FC<ChatAreaProps> = ({
  show,
  selectedChat,
  selectedUser,
  onBack,
  currentUserUid,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isOnline, setIsOnline] = useState<boolean>(
    selectedUser?.online || false
  ); // Estado para status online
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Use o hook useMarkRead
  useMarkRead(
    messages,
    selectedChat,
    currentUserUid,
    selectedUser?.uid || null
  );

  // Escutar mudanças no status online do usuário selecionado
  useEffect(() => {
    if (!selectedUser?.uid) return;

    const userRef = doc(db, "users", selectedUser.uid);
    const unsubscribe = onSnapshot(userRef, (doc) => {
      const userData = doc.data();
      setIsOnline(userData?.online || false);
    });

    return () => unsubscribe();
  }, [selectedUser?.uid]);

  // Carregar mensagens do chat
  useEffect(() => {
    if (!selectedChat) {
      setMessages([]);
      return;
    }

    const messagesQuery = query(
      collection(db, `chats/${selectedChat}/messages`),
      orderBy("timestamp", "asc")
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messageList: Message[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        if (data.timestamp) {
          messageList.push({ id: doc.id, ...data } as Message);
        }
      });
      setMessages(messageList);
    });

    return () => unsubscribe();
  }, [selectedChat]);

  // Rolagem automática para a última mensagem
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedChat || !currentUserUid) return;

    await addDoc(collection(db, `chats/${selectedChat}/messages`), {
      senderId: currentUserUid,
      text: newMessage,
      timestamp: serverTimestamp(),
      readBy: [currentUserUid],
    });

    setNewMessage("");
  };

  const getMessageStatus = (message: Message) => {
    if (message.senderId !== currentUserUid) return null;
    const isDelivered = message.readBy && message.readBy.length > 0;
    const isRead =
      message.readBy && message.readBy.includes(selectedUser?.uid || "");
    return { isDelivered, isRead };
  };

  return (
    <ChatContainer show={show}>
      {selectedChat && selectedUser ? (
        <>
          <ChatHeader>
            <BackButton onClick={onBack}>
              <FiArrowLeft />
            </BackButton>
            <UserNameAndAvatar>
              <UserAvatar>
                {selectedUser.photoURL ? (
                  <img
                    src={selectedUser.photoURL}
                    alt={selectedUser.displayName}
                  />
                ) : (
                  <LetterAvatar name={selectedUser.displayName} size={40} />
                )}
              </UserAvatar>
              <span>{selectedUser.displayName}</span>
              <OnlineStatus online={isOnline}>
                {isOnline ? "Online" : ""}
              </OnlineStatus>
            </UserNameAndAvatar>
            <HeaderIcons>
              <FiSearch />
              <FiMoreVertical />
            </HeaderIcons>
          </ChatHeader>

          <MessagesArea>
            {messages.map((message) => {
              const { isDelivered, isRead } = getMessageStatus(message) || {};
              return (
                <MessageBubble
                  key={message.id}
                  sender={message.senderId === currentUserUid}
                >
                  <MessageUsername sender={message.senderId === currentUserUid}>
                    {message.senderId === currentUserUid
                      ? "Você"
                      : selectedUser.displayName}
                  </MessageUsername>
                  <MessageText>{message.text}</MessageText>
                  <MessageDataContainer>
                    <MessageTime>{timeAgo(message.timestamp)}</MessageTime>
                    {message.senderId === currentUserUid && (
                      <MessageStatus>
                        {isRead ? (
                          <DoubleCheckRead />
                        ) : isDelivered ? (
                          <DoubleCheck />
                        ) : (
                          <SingleCheck />
                        )}
                      </MessageStatus>
                    )}
                  </MessageDataContainer>
                </MessageBubble>
              );
            })}
            <div ref={messagesEndRef} />
          </MessagesArea>

          <MessageInput>
            <form onSubmit={handleSendMessage}>
              <input
                type="text"
                placeholder="Digite uma mensagem"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit">
                <IoSend size={25} />
              </button>
            </form>
          </MessageInput>
        </>
      ) : (
        <EmptyChat>
          <h2>Selecione uma conversa</h2>
        </EmptyChat>
      )}
    </ChatContainer>
  );
};

const MessageDataContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
  padding-top: 5px;
`;

const MessageTime = styled.div`
  font-size: 11px;
  color: #999;
  line-height: 1.2;
`;

const MessageStatus = styled.div`
  display: flex;
  align-items: center;
`;

const SingleCheck = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="#999">
    <path d="M5.5 12.5L2 9l1.5-1.5L5.5 9.5 11 4l1.5 1.5z" />
  </svg>
);

const DoubleCheck = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="#999">
    <path d="M5.5 12.5L2 9l1.5-1.5L5.5 9.5 11 4l1.5 1.5z" />
    <path d="M9.5 12.5L6 9l1.5-1.5L9.5 9.5 15 4l1.5 1.5z" />
  </svg>
);

const DoubleCheckRead = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="#4FC3F7">
    <path d="M5.5 12.5L2 9l1.5-1.5L5.5 9.5 11 4l1.5 1.5z" />
    <path d="M9.5 12.5L6 9l1.5-1.5L9.5 9.5 15 4l1.5 1.5z" />
  </svg>
);
