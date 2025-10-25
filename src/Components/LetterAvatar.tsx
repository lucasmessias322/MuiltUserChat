import React from "react";
import styled from "styled-components";

interface LetterAvatarProps {
  name: string;
  size?: number;
}

export const LetterAvatar: React.FC<LetterAvatarProps> = ({
  name,
  size = 40,
}) => {
  const initial = name && name.trim() ? name.charAt(0).toUpperCase() : "?";
  return <AvatarContainer size={size}>{initial}</AvatarContainer>;
};

const AvatarContainer = styled.div<{ size: number }>`
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: #${(props) => {
      // Generate a consistent color based on the name prop
      const nameString = props.children?.toString() || "Unknown";
      let hash = 0;
      for (let i = 0; i < nameString.length; i++) {
        hash = nameString.charCodeAt(i) + ((hash << 5) - hash);
      }
      const c = (hash & 0x00ffffff).toString(16).toUpperCase();
      return "000000".substring(0, 6 - c.length) + c;
    }};
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: ${(props) => props.size * 0.5}px;
  font-weight: bold;
  text-transform: uppercase;
`;
