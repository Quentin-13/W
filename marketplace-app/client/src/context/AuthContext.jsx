import { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getProfile()
        .then((data) => {
          setUserType(data.type);
          setUser(data.type === 'user' ? data.user : data.partner);
        })
        .catch(() => {
          localStorage.removeItem('token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const loginUser = async (email, password) => {
    const data = await authAPI.loginUser({ email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    setUserType('user');
    return data;
  };

  const loginPartner = async (email, password) => {
    const data = await authAPI.loginPartner({ email, password });
    localStorage.setItem('token', data.token);
    setUser(data.partner);
    setUserType('partner');
    return data;
  };

  const registerUser = async (userData) => {
    const data = await authAPI.registerUser(userData);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    setUserType('user');
    return data;
  };

  const registerPartner = async (partnerData) => {
    const data = await authAPI.registerPartner(partnerData);
    localStorage.setItem('token', data.token);
    setUser(data.partner);
    setUserType('partner');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setUserType(null);
  };

  const refreshProfile = async () => {
    const data = await authAPI.getProfile();
    setUserType(data.type);
    setUser(data.type === 'user' ? data.user : data.partner);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userType,
        loading,
        isAuthenticated: !!user,
        isPartner: userType === 'partner',
        isUser: userType === 'user',
        loginUser,
        loginPartner,
        registerUser,
        registerPartner,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
