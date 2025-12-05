import { createContext, useContext, useState, ReactNode } from "react";
import { useAuth } from "@/hooks/useAuth";
import AuthModal from "@/components/AuthModal";

interface AuthContextType {
  user: any;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => void;
  openAuthModal: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const { user, isAuthenticated, isLoading, login, register, logout, isLoggingIn, isRegistering } = useAuth();

  const handleLogin = (data: { username: string; password: string }) => {
    login(data, {
      onSuccess: () => setIsAuthModalOpen(false),
    });
  };

  const handleRegister = (data: { username: string; password: string }) => {
    register(data, {
      onSuccess: () => setIsAuthModalOpen(false),
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        logout,
        openAuthModal: () => setIsAuthModalOpen(true),
      }}
    >
      {children}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLogin={handleLogin}
        onRegister={handleRegister}
        isLoading={isLoggingIn || isRegistering}
      />
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used within AuthProvider");
  }
  return context;
}