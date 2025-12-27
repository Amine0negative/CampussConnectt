import api from './api';

const authService = {
  // Student login
  loginStudent: async (email, password) => {
    try {
      // Use the auth endpoint (same as admin login)
      const response = await api.post('/api/auth/login', {
        email,
        password,
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Admin login - uses the same backend endpoint as student login
  loginAdmin: async (email, password) => {
    try {
      // Use the same auth endpoint - the backend will check the role
      const response = await api.post('/api/auth/login', {
        email,
        password,
      });
      
      if (response.data.token) {
        // Verify the user is actually an admin
        if (response.data.user && response.data.user.role !== 'ADMIN') {
          throw new Error('Access denied. Admin role required.');
        }
        
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Register student
  register: async (userData) => {
    try {
      // Use new auth endpoint
      const response = await api.post('/api/auth/register', {
        email: userData.email,
        password: userData.password,
        nom: userData.nom,
        prenom: userData.prenom,
        telephone: userData.telephone,
        university: userData.university,
        locationSharing: userData.locationSharing,
        profilePicture: userData.profilePicture,
      });
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  // Get current user
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  // Check if user is admin
  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user && user.role === 'ADMIN';
  },
};

export default authService;

