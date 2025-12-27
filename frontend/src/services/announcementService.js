import api from './api';

const announcementService = {
  // Get all announcements
  getAllAnnouncements: async () => {
    try {
      const response = await api.get('/api/annonces');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get active announcements
  getActiveAnnouncements: async () => {
    try {
      const response = await api.get('/api/annonces/search/findByActiveTrue');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get announcement by ID
  getAnnouncementById: async (id) => {
    try {
      const response = await api.get(`/api/annonces/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get announcements by club ID
  getAnnouncementsByClubId: async (clubId) => {
    try {
      const response = await api.get(`/api/annonces/search/findByClub_Id?clubId=${clubId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create announcement
  createAnnouncement: async (announcementData) => {
    try {
      const response = await api.post('/api/annonces', announcementData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update announcement
  updateAnnouncement: async (id, announcementData) => {
    try {
      const response = await api.put(`/api/annonces/${id}`, announcementData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete announcement
  deleteAnnouncement: async (id) => {
    try {
      const response = await api.delete(`/api/annonces/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default announcementService;

