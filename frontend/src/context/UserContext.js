import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import userService from '../services/userService';

const UserContext = createContext(null);

export const UserProvider = ({ children }) => {
  const { user: authUser, isAuthenticated } = useAuth();
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && authUser) {
      loadUserData(authUser.id);
    } else {
      setCurrentUser(null);
    }
  }, [isAuthenticated, authUser]);

  const loadUserData = async (userId) => {
    setLoading(true);
    try {
      const userData = await userService.getUserById(userId);
      setCurrentUser(userData);
    } catch (error) {
      console.error('Error loading user data:', error);
      // Fallback to auth user if API call fails
      setCurrentUser(authUser);
    } finally {
      setLoading(false);
    }
  };

  const updateUserData = async (userId, userData) => {
    setLoading(true);
    try {
      const updatedUser = await userService.updateUser(userId, userData);
      setCurrentUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const refreshUserData = () => {
    if (authUser && authUser.id) {
      loadUserData(authUser.id);
    }
  };

  const value = {
    currentUser: currentUser || authUser,
    loading,
    updateUserData,
    refreshUserData,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserContext;

