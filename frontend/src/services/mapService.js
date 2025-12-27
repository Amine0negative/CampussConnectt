import api from './api';

const mapService = {
  // Get user locations (with privacy controls)
  getUserLocations: async (filters = {}) => {
    try {
      // This will be implemented when backend is ready
      // For now, return mock data structure
      const response = await api.get('/api/map/users', { params: filters });
      return response.data;
    } catch (error) {
      // Return empty array if endpoint doesn't exist yet
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },

  // Get event locations
  getEventLocations: async (filters = {}) => {
    try {
      const response = await api.get('/api/map/events', { params: filters });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },

  // Get club locations
  getClubLocations: async (filters = {}) => {
    try {
      const response = await api.get('/api/map/clubs', { params: filters });
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return [];
      }
      throw error;
    }
  },

  // Update user location
  updateUserLocation: async (userId, locationData) => {
    try {
      const response = await api.put(`/api/map/users/${userId}/location`, locationData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update location sharing preferences
  updateLocationSharing: async (userId, preferences) => {
    try {
      const response = await api.put(`/api/map/users/${userId}/location-sharing`, preferences);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default mapService;

