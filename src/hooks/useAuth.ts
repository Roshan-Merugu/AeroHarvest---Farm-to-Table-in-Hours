import { useState } from 'react';
import { User, UserRole } from '@/types';
import { mockUsers } from '@/data/mockData';

export function useAuth() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const login = (email: string, _password: string): boolean => {
    const user = mockUsers.find(u => u.email === email);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('aeroharvest-user', JSON.stringify(user));
      return true;
    }
    return false;
  };

  const loginAs = (role: UserRole) => {
    const user = mockUsers.find(u => u.role === role);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('aeroharvest-user', JSON.stringify(user));
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('aeroharvest-user');
  };

  const loadUser = () => {
    const stored = localStorage.getItem('aeroharvest-user');
    if (stored) {
      setCurrentUser(JSON.parse(stored));
    }
  };

  return { currentUser, login, loginAs, logout, loadUser };
}
