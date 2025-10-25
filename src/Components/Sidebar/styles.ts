import styled from "styled-components";
import { theme } from "../../theme";

export const SidebarContainer = styled.div<{ show: boolean }>`
  flex: 0.35;
  background-color: ${theme.sidebarBg};
  border-right: 1px solid #2b2d3a;
  display: ${({ show }) => (show ? "flex" : "none")};
  flex-direction: column;

  @media (min-width: 769px) {
    display: flex;
  }
`;

export const SidebarHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px;
  background-color: ${theme.headerBg};
`;

export const UserAvatar = styled.div`
  width: 40px;
  height: 40px;
  background-color: ${theme.avatarBg};
  border-radius: 100%;
  img {
    width: 100%;
    height: 100%;
    border-radius: 100%;
    object-fit: cover;
  }
`;

export const SearchBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background-color: ${theme.searchBg};

  input {
    flex: 1;
    border: none;
    background: transparent;
    outline: none;
    color: ${theme.textPrimary};
  }

  svg {
    color: #777;
  }
`;

export const ChatList = styled.div`
  flex: 1;
  overflow-y: auto;
`;

export const ChatItem = styled.div`
  display: flex;
  align-items: center;
  padding: 12px;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background-color: ${theme.chatHover};
  }
`;

export const Avatar = styled.div`
  width: 50px;
  height: 50px;
  background-color: ${theme.avatarBg};
  border-radius: 100%;
  margin-right: 10px;

  img {
    width: 100%;
    height: 100%;
    border-radius: 100%;
    object-fit: cover;
  }
`;

export const ChatInfo = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const ChatName = styled.span`
  font-weight: 500;
  color: ${theme.textPrimary};
`;

export const LastMessage = styled.div`
  font-size: 0.85rem;
  color: ${theme.textSecondary};
  display: flex;
  justify-content: space-between;
  text-align: center;
  gap: 10px;
  width: 100%;

  div {
    display: flex;
    text-align: center;

    span {
    }
  }
`;


