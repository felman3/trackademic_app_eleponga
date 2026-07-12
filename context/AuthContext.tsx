import React, { createContext, useContext, useState } from 'react';

export type Student = {
  id: number;
  sr_code: string;
  firstname: string;
  middle_initial: string;
  lastname: string;
  section: string;
  year_level: number;
  email: string;
};

type AuthContextType = {
  student: Student | null;
  setStudent: (student: Student | null) => void;
  unreadCount: number;
  setUnreadCount: (count: number) => void;
};

const AuthContext = createContext<AuthContextType>({
  student: null,
  setStudent: () => {},
  unreadCount: 0,
  setUnreadCount: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [student, setStudent] = useState<Student | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  return (
    <AuthContext.Provider value={{ student, setStudent, unreadCount, setUnreadCount }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
