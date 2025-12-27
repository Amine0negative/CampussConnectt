import api from './api';

const clubRequestService = {
  // Create a club join request
  createRequest: async (userId, clubId) => {
    try {
      const response = await api.post('/api/club-requests', {
        userId,
        clubId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get pending requests for a user
  getPendingRequestsByUserId: async (userId) => {
    try {
      const response = await api.get(`/api/club-requests/user/${userId}/pending`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get pending requests for a club
  getPendingRequestsByClubId: async (clubId) => {
    try {
      const response = await api.get(`/api/club-requests/club/${clubId}/pending`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get request by user and club
  getRequestByUserAndClub: async (userId, clubId) => {
    try {
      const response = await api.get(`/api/club-requests/user/${userId}/club/${clubId}`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null; // No request exists
      }
      throw error;
    }
  },

  // Accept a request
  acceptRequest: async (requestId) => {
    try {
      const response = await api.put(`/api/club-requests/${requestId}/accept`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reject a request
  rejectRequest: async (requestId) => {
    try {
      const response = await api.put(`/api/club-requests/${requestId}/reject`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default clubRequestService;

