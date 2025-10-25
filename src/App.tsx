
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import Sidebar from "./Components/Sidebar";
import { ChatArea } from "./Components/ChatArea";
import { AuthScreen } from "./Components/Auth/AuthScreen";
import { theme } from "./theme";
import { auth, db } from "./firebaseConfig";
import {
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useOnlineStatus } from "./Hooks/useOnlineStatus";
import { requestNotificationPermission } from "./utils/notificationService";

const App: React.FC = () => {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<{
    uid: string;
    displayName: string;
    photoURL: string;
    online: boolean; // Adiciona o campo online
  } | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUserUid, setCurrentUserUid] = useState<string | null>(null);

  useOnlineStatus(isAuthenticated);

  useEffect(() => {
    setPersistence(auth, browserLocalPersistence)
      .then(() => {
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
          if (user) {
            setIsAuthenticated(true);
            setCurrentUserUid(user.uid);
            await requestNotificationPermission();

            const displayName =
              user.displayName || user.email?.split("@")[0] || "Unknown User";
            await setDoc(
              doc(db, "users", user.uid),
              {
                uid: user.uid,
                email: user.email || "",
                displayName: displayName,
                displayNameLower: displayName.toLowerCase(),
                photoURL:
                  user.photoURL ||
                  "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
                online: true,
              },
              { merge: true }
            );
          } else {
            setIsAuthenticated(false);
            setCurrentUserUid(null);
          }
          setIsLoading(false);
        });
        return unsubscribe;
      })
      .catch((error) => {
        console.error("Error setting persistence:", error);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return <LoadingContainer>Loading...</LoadingContainer>;
  }

  return (
    <Container>
      {!isAuthenticated ? (
        <AuthScreen onAuthSuccess={() => setIsAuthenticated(true)} />
      ) : (
        <>
          <Sidebar
            show={!selectedChat}
            onSelectChat={(chatId, user) => {
              setSelectedChat(chatId);
              setSelectedUser(user);
            }}
            currentUserUid={currentUserUid}
          />
          <ChatArea
            show={!!selectedChat}
            selectedChat={selectedChat}
            selectedUser={selectedUser}
            onBack={() => {
              setSelectedChat(null);
              setSelectedUser(null);
            }}
            currentUserUid={currentUserUid}
          />
        </>
      )}
    </Container>
  );
};

export default App;

const Container = styled.div`
  display: flex;
  height: 100vh;
  background-color: ${theme.background};
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: ${theme.background};
  font-size: 1.5rem;
  color: ${theme.textPrimary};
`;