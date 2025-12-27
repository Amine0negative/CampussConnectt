import api from './api';

const clubService = {
  // Get all clubs
  getAllClubs: async (page = 0, size = 10) => {
    try {
      const response = await api.get(`/api/clubs?page=${page}&size=${size}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get club by ID
  getClubById: async (id) => {
    try {
      const response = await api.get(`/api/clubs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search clubs by category
  searchByCategory: async (categorie) => {
    try {
      const response = await api.get(`/api/clubs/categorie/${categorie}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Search clubs by name
  searchByName: async (nom) => {
    try {
      const response = await api.get(`/api/clubs/nom/${nom}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create club
  createClub: async (clubData) => {
    try {
      const response = await api.post('/api/clubs', clubData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update club
  updateClub: async (id, clubData) => {
    try {
      const response = await api.put(`/api/clubs/${id}`, clubData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete club
  deleteClub: async (id) => {
    try {
      const response = await api.delete(`/api/clubs/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default clubService;

