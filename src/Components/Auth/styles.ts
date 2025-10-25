import styled from "styled-components";
import { theme } from "../../theme";

export const EnterContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100%;
  padding: 40px 10px;
  text-align: center;
  color: ${theme.authText};
  background-color: ${theme.authBackground};
`;

export const Logo = styled.div`
  margin-bottom: 20px;

  div {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  img {
    width: 50px;
    height: 50px;
    object-fit: contain;
    margin-right: 5px;
  }

  h1 {
    font-size: 42px;
    font-weight: bold;

    b {
      color: ${theme.authAccent};
    }
  }

  p {
    font-size: 16px;
    margin-top: 8px;
    color: ${theme.authTextMuted};
  }
`;

export const FormContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 300px;

  form {
    width: 100%;
  }

  input {
    width: 100%;
    margin: 8px 0;
    padding: 10px;
    font-size: 18px;
    color: ${theme.authText};
    background-color: ${theme.authInputBg};
    border: none;
    border-radius: 10px;
    outline: none;
  }

  button {
    width: 100%;
    margin-top: 10px;
    padding: 10px;
    background-color: ${theme.authCardBg};
    border: none;
    border-radius: 5px;
    color: ${theme.authText};
    font-size: 18px;
    cursor: pointer;
    transition: background 0.2s;

    &:hover {
      background-color: ${theme.authButtonHover};
    }
  }

  p {
    font-size: 16px;
    margin-top: 10px;
  }
`;

export const Divider = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  margin: 20px 0;
  color: ${theme.authDivider};
  font-size: 14px;
  gap: 8px;

  hr {
    flex: 1;
    border: none;
    border-top: 1px solid ${theme.authDivider};
  }
`;

export const GoogleButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background-color: ${theme.googleBg};
  color: ${theme.googleText};
  border-radius: 8px;
  padding: 12px;
  font-weight: 500;
  font-size: 16px;
  cursor: pointer;
  border: none;
  width: 100%;
  transition: 0.2s;

  &:hover {
    background-color: ${theme.googleHoverBg};
  }

  img {
    width: 20px;
    height: 20px;
  }
`;
