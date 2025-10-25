// import React, { useState } from "react";
// import {
//   EnterContainer,
//   Logo,
//   FormContainer,
//   Divider,
//   GoogleButton,
// } from "./styles";
// import { FiMessageCircle } from "react-icons/fi";
// import { auth, provider } from "../../firebaseConfig";
// import {
//   signInWithEmailAndPassword,
//   createUserWithEmailAndPassword,
//   signInWithPopup,
// } from "firebase/auth";

// interface AuthScreenProps {
//   onAuthSuccess: () => void;
// }

// export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
//   const [isRegistering, setIsRegistering] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     const email = e.currentTarget.email.value;
//     const password = e.currentTarget.password.value;

//     try {
//       if (isRegistering) {
//         await createUserWithEmailAndPassword(auth, email, password);
//       } else {
//         await signInWithEmailAndPassword(auth, email, password);
//       }
//       onAuthSuccess();
//     } catch (error) {
//       alert("Erro: " + (error as any).message);
//     }
//   };
//   const handleGoogleLogin = async () => {
//     try {
//       await signInWithPopup(auth, provider);
//       onAuthSuccess();
//     } catch (error) {
//       alert("Erro ao logar com Google");
//     }
//   };

//   return (
//     <EnterContainer>
//       <Logo>
//         <div>
//           <FiMessageCircle size={48} color="#ff5100" />
//           <h1>
//             Chat<b>Sphere</b>
//           </h1>
//         </div>
//         <p>Conecte-se com seus amigos agora mesmo</p>
//       </Logo>

//       <FormContainer>
//         <form onSubmit={handleSubmit}>
//           {isRegistering && (
//             <input type="text" placeholder="Nome de usuário" required />
//           )}
//           <input type="email" placeholder="Email" required />
//           <input type="password" placeholder="Senha" required />
//           <button type="submit">
//             {isRegistering ? "Cadastrar" : "Entrar"}
//           </button>
//         </form>

//         <Divider>
//           <hr />
//           ou
//           <hr />
//         </Divider>

//         <GoogleButton type="button" onClick={handleGoogleLogin}>
//           <img
//             src="https://www.svgrepo.com/show/355037/google.svg"
//             alt="Google"
//             width="20"
//           />
//           Entrar com Google
//         </GoogleButton>

//         <p>
//           {isRegistering ? "Já tem conta?" : "Não tem conta?"}{" "}
//           <span
//             style={{
//               color: "#ff5100",
//               cursor: "pointer",
//               textDecoration: "underline",
//             }}
//             onClick={() => setIsRegistering((prev) => !prev)}
//           >
//             {isRegistering ? "Entrar" : "Cadastrar"}
//           </span>
//         </p>
//       </FormContainer>
//     </EnterContainer>
//   );
// };

import React, { useState } from "react";
import {
  EnterContainer,
  Logo,
  FormContainer,
  Divider,
  GoogleButton,
} from "./styles";
import { FiMessageCircle } from "react-icons/fi";
import { auth, provider, db } from "../../firebaseConfig";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import styled from "styled-components";

interface AuthScreenProps {
  onAuthSuccess: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthSuccess }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const email = form.email.value;
    const password = form.password.value;
    const username = isRegistering ? form.username?.value : null;

    try {
      if (isRegistering) {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        // Set displayName in Firebase Auth
        await updateProfile(user, { displayName: username || email.split("@")[0] });
        // Save user data to Firestore
        await setDoc(doc(db, "users", user.uid), {
          uid: user.uid,
          email,
          displayName: username || email.split("@")[0],
          photoURL: "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
        });
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onAuthSuccess();
    } catch (error: any) {
      setError(error.message || "Authentication failed. Please try again.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setError(null);
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      // Save Google user data to Firestore
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          email: user.email || "",
          displayName: user.displayName || user.email?.split("@")[0] || "Unknown User",
          photoURL: user.photoURL || "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y",
        },
        { merge: true }
      );
      onAuthSuccess();
    } catch (error: any) {
      setError("Failed to sign in with Google. Please try again.");
    }
  };

  return (
    <EnterContainer>
      <Logo>
        <div>
          <FiMessageCircle size={48} color="#ff5100" />
          <h1>
            Chat<b>Sphere</b>
          </h1>
        </div>
        <p>Conecte-se com seus amigos agora mesmo</p>
      </Logo>

      <FormContainer>
        <form onSubmit={handleSubmit}>
          {isRegistering && (
            <input type="text" name="username" placeholder="Nome de usuário" required />
          )}
          <input type="email" name="email" placeholder="Email" required />
          <input type="password" name="password" placeholder="Senha" required />
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <button type="submit">
            {isRegistering ? "Cadastrar" : "Entrar"}
          </button>
        </form>

        <Divider>
          <hr />
          ou
          <hr />
        </Divider>

        <GoogleButton type="button" onClick={handleGoogleLogin}>
          <img
            src="https://www.svgrepo.com/show/355037/google.svg"
            alt="Google"
            width="20"
          />
          Entrar com Google
        </GoogleButton>

        <p>
          {isRegistering ? "Já tem conta?" : "Não tem conta?"}{" "}
          <span
            style={{
              color: "#ff5100",
              cursor: "pointer",
              textDecoration: "underline",
            }}
            onClick={() => setIsRegistering((prev) => !prev)}
          >
            {isRegistering ? "Entrar" : "Cadastrar"}
          </span>
        </p>
      </FormContainer>
    </EnterContainer>
  );
};

const ErrorMessage = styled.p`
  color: red;
  font-size: 0.9rem;
  margin: 0.5rem 0;
`;