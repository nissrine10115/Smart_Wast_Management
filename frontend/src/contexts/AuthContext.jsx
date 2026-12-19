
import { createContext, useContext, useState } from "react";
import * as authService from "../services/authService";

// Création du contexte
const AuthContext = createContext(null);

// Provider
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });


  // Connexion
  const login = async (credentials) => {
    const data = await authService.login(credentials);

    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));

    setUser(data.user);
    return data.user;
  };


  // Inscription
  const register = async (userData) => {
    return await authService.register(userData);
  };


  // Déconnexion
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };
  

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Utilisation du contexte
export function useAuth() {
  return useContext(AuthContext);
}
