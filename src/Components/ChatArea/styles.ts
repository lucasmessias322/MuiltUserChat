import styled from "styled-components";
import { theme } from "../../theme";

export const ChatContainer = styled.div<{ show: boolean }>`
  flex: 0.65;
  display: ${({ show }) => (show ? "flex" : "none")};
  flex-direction: column;
  background-color: ${theme.background};

  @media (min-width: 769px) {
    display: flex;
  }
`;

export const ChatHeader = styled.div`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  background-color: ${theme.headerBg};
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.233);
  color: ${theme.textPrimary};

  @media (max-width: 768px) {
    position: fixed;
  }
`;

export const UserNameAndAvatar = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const OnlineStatus = styled.span<{ online?: boolean }>`
  font-size: 14px;
  color: ${({ online }) => (online ? "#4caf50" : "#f44336")};
`;

export const BackButton = styled.button`
  display: none;
  border: none;
  background: none;
  font-size: 1.3rem;
  cursor: pointer;
  color: ${theme.textPrimary};

  @media (max-width: 768px) {
    display: block;
  }
`;

export const MessagesArea = styled.div`
  flex: 1;
  padding: 10px 10px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;

  @media (max-width: 768px) {
    padding: 80px 5px;
  }
`;

export const MessageBubble = styled.div<{ sender?: boolean }>`
  align-self: ${({ sender }) => (sender ? "flex-end" : "flex-start")};
  background-color: ${theme.messageBg};
  padding: 10px 15px;
  border-radius: 20px;
  border-top-left-radius: 0;
  ${({ sender }) =>
    sender && `border-top-left-radius: 20px; border-top-right-radius: 0; `}

  max-width: 70%;
  min-width: 150px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  color: ${theme.textPrimary};
`;

export const MessageUsername = styled.div<{ sender?: boolean; color?: string }>`
  padding-bottom: 10px;
  font-size: 14px;
  color: ${({ color }) => color || "#e9d4c4"};
  font-weight: bold;
  ${({ sender }) => sender && `color: #ff5100;`}
`;

export const MessageText = styled.p<{ isEncrypted?: boolean }>`
  max-width: 400px;
  font-size: 16px;
  color: white;
  white-space: pre-wrap;
  word-wrap: break-word;
  word-break: break-word;
  margin: 0;
  ${({ isEncrypted }) => isEncrypted && `filter: blur(5px);`}
`;

export const MessageInput = styled.div`
  padding: 5px 5px;

  width: 100%;

  display: flex;
  justify-content: center;
  @media (max-width: 768px) {
    position: fixed;
    bottom: 0;
  }
  form {
    box-shadow: 5px 5px 20px #0d1214;

    border-radius: 10px;
    background-color: #212433;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    padding: 5px;

    input {
      width: 100%;
      padding: 10px;
      border: 0;
      outline: none;
      font-size: 20px;
      background-color: transparent;
      color: #e9d4c4;
      background-color: #212433;
    }

    .formitem {
      margin: 0px 5px;
    }

    button {
      border: 0;
      padding: 0px;
      border-radius: 5px;
      background-color: transparent;
      cursor: pointer;
      color: #e9d4c4;
    }

    img {
      width: 40px;
      height: 40px;
      border: 1px dashed whitesmoke;
      object-fit: contain;
    }
  }

  @media (min-width: 1000px) {
    padding: 10px 10px;
  }
`;

export const EmptyChat = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.textSecondary};
`;
