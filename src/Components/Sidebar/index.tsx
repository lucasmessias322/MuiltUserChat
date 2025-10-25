// src/Components/Sidebar/index.tsx
import React, { useState, useEffect, useMemo } from "react";
import { FiSearch, FiMessageCircle, FiMoreVertical } from "react-icons/fi";
import {
  SidebarContainer,
  SidebarHeader,
  UserAvatar,
  SearchBar,
  ChatList,
  ChatItem,
  Avatar,
  ChatInfo,
  ChatName,
  LastMessage,
} from "./styles";
import { HeaderIcons } from "../common/HeaderIcons";
import { auth, db } from "../../firebaseConfig";
import {
  collection,
  query,
  getDocs,
  doc,
  setDoc,
  getDoc,
  onSnapshot,
  orderBy,
  limit,
  where,
} from "firebase/firestore";
import { LetterAvatar } from "../LetterAvatar";
import styled from "styled-components";
import { showNotification } from "../../utils/notificationService";

interface SidebarProps {
  show: boolean;
  onSelectChat: (
    chatId: string,
    otherUser: { uid: string; displayName: string; photoURL: string }
  ) => void;
  currentUserUid: string | null;
}

interface User {
  uid: string;
  displayName: string;
  photoURL: string;
  email: string;
  online: boolean; // Adiciona o campo online
}

interface LastMessageData {
  id: string;
  text: string;
  timestamp: any;
  senderId: string;
  readBy?: string[];
}

interface ActiveChatInfo {
  chatId: string;
  otherUid: string;
}

interface DisplayItem {
  chatId: string | null;
  otherUser: User;
}

const Sidebar: React.FC<SidebarProps> = ({
  show,
  onSelectChat,
  currentUserUid,
}) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const [activeChatInfos, setActiveChatInfos] = useState<ActiveChatInfo[]>([]);
  const [search, setSearch] = useState("");
  const [lastMessages, setLastMessages] = useState<{
    [chatId: string]: LastMessageData;
  }>({});
  const [unreadCounts, setUnreadCounts] = useState<{
    [chatId: string]: number;
  }>({});

  useEffect(() => {
    if (!currentUserUid) return;
    const usersQuery = query(collection(db, "users"));
    const unsubscribe = onSnapshot(usersQuery, (querySnapshot) => {
      const userList: User[] = [];
      querySnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        if (userData.uid !== currentUserUid) {
          userData.displayName =
            userData.displayName ||
            userData.email?.split("@")[0] ||
            "Unknown User";
          userList.push({
            ...userData,
            online: userData.online || false, // Garante que o campo online exista
          });
        }
      });
      setUsers(userList);
    });
    return () => unsubscribe();
  }, [currentUserUid]);

  // Real-time listener for active chats of the current user
  useEffect(() => {
    if (!currentUserUid) return;
    const q = query(
      collection(db, "chats"),
      where("participants", "array-contains", currentUserUid)
    );
    const unsub = onSnapshot(q, (snapshot) => {
      const chats: ActiveChatInfo[] = snapshot.docs.map((doc) => {
        const participants = doc.data().participants as string[];
        const otherUid = participants.find((uid) => uid !== currentUserUid)!;
        return { chatId: doc.id, otherUid };
      });
      setActiveChatInfos(chats);
    });
    return unsub;
  }, [currentUserUid]);

  // Compute active chats with user data
  const activeChats = useMemo(() => {
    return activeChatInfos
      .map((info) => {
        const otherUser = users.find((u) => u.uid === info.otherUid);
        if (!otherUser) return null;
        return { chatId: info.chatId, otherUser };
      })
      .filter((chat): chat is DisplayItem & { chatId: string } => !!chat);
  }, [activeChatInfos, users]);

  // Set up real-time listeners only for active chats
  useEffect(() => {
    const unsubscribeList: (() => void)[] = [];
    activeChats.forEach(({ chatId }) => {
      // Listener for last message
      const messagesQuery = query(
        collection(db, `chats/${chatId}/messages`),
        orderBy("timestamp", "desc"),
        limit(1)
      );
      const unsubLast = onSnapshot(messagesQuery, (snapshot) => {
        let lastMessage: LastMessageData | undefined = undefined;
        snapshot.forEach((doc) => {
          const data = doc.data();
          if (data.timestamp) {
            lastMessage = { id: doc.id, ...data } as LastMessageData;
          }
        });
        setLastMessages((prev) => ({
          ...prev,
          [chatId]: lastMessage || prev[chatId],
        }));
      });
      unsubscribeList.push(unsubLast);

      // Listener for unread count
      const allMessagesQuery = query(
        collection(db, `chats/${chatId}/messages`)
      );
      const unsubUnread = onSnapshot(allMessagesQuery, (allSnapshot) => {
        const unread = allSnapshot.docs.filter(
          (doc) =>
            doc.data().senderId !== currentUserUid &&
            (!doc.data().readBy || !doc.data().readBy.includes(currentUserUid))
        ).length;
        setUnreadCounts((prev) => ({ ...prev, [chatId]: unread }));

        const lastDoc = allSnapshot.docs[allSnapshot.docs.length - 1];
        if (lastDoc) {
          const data = lastDoc.data();
          // 🔔 Notificar apenas se a mensagem for de outro usuário
          if (
            data.senderId !== currentUserUid &&
            (!data.readBy || !data.readBy.includes(currentUserUid))
          ) {
            const user = users.find((u) => u.uid === data.senderId);
            showNotification(user?.displayName || "Nova mensagem", {
              body: data.text || "Você recebeu uma nova mensagem.",
            });
          }
        }
      });
      unsubscribeList.push(unsubUnread);
    });

    return () => unsubscribeList.forEach((unsub) => unsub());
  }, [activeChats, currentUserUid]);

  // Search for users (prefix search using displayNameLower)
  useEffect(() => {
    if (!search || !currentUserUid) {
      setSearchedUsers([]);
      return;
    }
    const lowerSearch = search.toLowerCase();
    const q = query(
      collection(db, "users"),
      where("displayNameLower", ">=", lowerSearch),
      where("displayNameLower", "<=", lowerSearch + "\uf8ff")
    );
    getDocs(q)
      .then((snapshot) => {
        const userList = snapshot.docs
          .map((doc) => doc.data() as User)
          .filter((u) => u.uid !== currentUserUid);
        setSearchedUsers(userList);
      })
      .catch((error) => console.error("Error searching users:", error));
  }, [search, currentUserUid]);

  const getChatId = async (otherUser: User) => {
    if (!currentUserUid) return "";
    const sortedUids = [currentUserUid, otherUser.uid].sort();
    const chatId = sortedUids.join("_");
    const chatRef = doc(db, "chats", chatId);
    const chatSnap = await getDoc(chatRef);
    if (!chatSnap.exists()) {
      await setDoc(chatRef, {
        participants: sortedUids,
        createdAt: new Date(),
      });
    }
    return chatId;
  };

  const timeAgo = (timestamp: any): string => {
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
  };

  const getMessageStatus = (message: LastMessageData, otherUser: User) => {
    if (message.senderId !== currentUserUid) return null; // Only show status for sent messages
    const isDelivered = message.readBy && message.readBy.length > 0;
    const isRead = message.readBy && message.readBy.includes(otherUser.uid);
    return { isDelivered, isRead };
  };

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

  // Prepare display list
  const lowerSearch = search.toLowerCase();
  const filteredActive = activeChats.filter((chat) =>
    chat.otherUser.displayName.toLowerCase().includes(lowerSearch)
  );
  const activeUids = activeChats.map((chat) => chat.otherUser.uid);
  const filteredNew = searchedUsers.filter(
    (user) =>
      !activeUids.includes(user.uid) &&
      user.displayName.toLowerCase().includes(lowerSearch)
  );

  const displayList: (DisplayItem & { chatId: string | null })[] = [
    ...filteredActive,
    ...filteredNew.map((user) => ({ chatId: null, otherUser: user })),
  ];

  // Sort by last message timestamp descending (new chats at bottom)
  displayList.sort((a, b) => {
    const tsA = lastMessages[a.chatId!]?.timestamp?.toMillis() ?? -Infinity;
    const tsB = lastMessages[b.chatId!]?.timestamp?.toMillis() ?? -Infinity;
    return tsB - tsA;
  });
  const [menuOpen, setMenuOpen] = useState(false);

  // Fechar menu ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".menu-wrapper")) setMenuOpen(false);
    };
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  return (
    <SidebarContainer show={show}>
      <SidebarHeader>
        <UserAvatar>
          {auth.currentUser?.photoURL ? (
            <img
              src={auth.currentUser.photoURL}
              alt="User Avatar"
              onError={(e) => {
                e.currentTarget.style.display = "none";
                (e.currentTarget.nextSibling as HTMLElement).style.display =
                  "flex";
              }}
            />
          ) : (
            <LetterAvatar
              name={
                auth.currentUser?.displayName ||
                auth.currentUser?.email ||
                "User"
              }
              size={40}
            />
          )}
        </UserAvatar>
        {/* <HeaderIcons>
          <FiMessageCircle />
          <FiMoreVertical />
        </HeaderIcons> */}
        <HeaderIcons>
          <FiMessageCircle />
          <MenuWrapper>
            <FiMoreVertical onClick={() => setMenuOpen(!menuOpen)} />
            {menuOpen && (
              <DropdownMenu>
                <MenuItem onClick={() => alert("Novo grupo em breve!")}>
                  Novo grupo
                </MenuItem>
                <MenuItem onClick={() => alert("Perfil e configurações")}>
                  Configurações
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    auth.signOut();
                  }}
                >
                  Sair
                </MenuItem>
              </DropdownMenu>
            )}
          </MenuWrapper>
        </HeaderIcons>
      </SidebarHeader>

      <SearchBar>
        <FiSearch />
        <input
          type="text"
          placeholder="Procurar ou começar uma nova conversa"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </SearchBar>

      <ChatList>
        {displayList.length > 0 ? (
          displayList.map((item) => {
            const chatId = item.chatId;
            const user = item.otherUser;
            const lastMessage = chatId ? lastMessages[chatId] : undefined;
            const unreadCount = chatId ? unreadCounts[chatId] || 0 : 0;
            const status = lastMessage
              ? getMessageStatus(lastMessage, user)
              : null;
            return (
              <ChatItem
                key={user.uid}
                onClick={async () => {
                  let selectedChatId = chatId;
                  if (!selectedChatId) {
                    selectedChatId = await getChatId(user);
                  }
                  onSelectChat(selectedChatId!, user);
                }}
              >
                <Avatar>
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        (
                          e.currentTarget.nextSibling as HTMLElement
                        ).style.display = "flex";
                      }}
                    />
                  ) : (
                    <LetterAvatar name={user.displayName} size={40} />
                  )}
                </Avatar>
                <ChatInfo>
                  <ChatNameContainer>
                    <ChatName>{user.displayName}</ChatName>
                    {lastMessage && (
                      <LastMessageTime>
                        {timeAgo(lastMessage.timestamp)}
                      </LastMessageTime>
                    )}
                  </ChatNameContainer>
                  <LastMessage>
                    <LastMessageContent>
                      {lastMessage && status && status.isRead ? (
                        <DoubleCheckRead />
                      ) : lastMessage && status && status.isDelivered ? (
                        <DoubleCheck />
                      ) : lastMessage && status ? (
                        <SingleCheck />
                      ) : null}
                      <span>
                        {lastMessage ? lastMessage.text : "Nenhuma mensagem"}
                      </span>
                    </LastMessageContent>
                    {unreadCount > 0 && (
                      <UnreadBadge>{unreadCount}</UnreadBadge>
                    )}
                  </LastMessage>
                </ChatInfo>
              </ChatItem>
            );
          })
        ) : (
          <p>Nenhum usuário encontrado</p>
        )}
      </ChatList>
    </SidebarContainer>
  );
};

const ChatNameContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 5px 0px;
`;

const LastMessageTime = styled.div`
  font-size: 12px;
  color: #999;
`;

const UnreadBadge = styled.div`
  background-color: #25d366;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
`;

const LastMessageContent = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;

  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  svg {
    flex-shrink: 0;
  }
`;

export default Sidebar;
const MenuWrapper = styled.div.attrs({ className: "menu-wrapper" })`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    cursor: pointer;
    transition: transform 0.2s ease;
  }

  svg:hover {
    transform: scale(1.1);
  }
`;

const DropdownMenu = styled.div`
  position: absolute;
  top: 40px;
  right: 0;
  background: #212433;
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.2);
  border-radius: 10px;
  overflow: hidden;
  z-index: 100;
  width: 180px;
  animation: fadeIn 0.2s ease-in-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
      transform: translateY(-5px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
`;

const MenuItem = styled.div`
  padding: 12px 16px;
  font-size: 14px;
  color: #ffffff;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #3e4461;
  }

  &:active {
    background-color: #e0e0e0;
  }
`;
