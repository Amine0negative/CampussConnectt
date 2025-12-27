import api from './api';

const membershipService = {
  // Join a club
  joinClub: async (userId, clubId) => {
    try {
      const response = await api.post('/api/memberships', {
        userId,
        clubId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Leave a club by membership ID
  leaveClub: async (membershipId) => {
    try {
      await api.delete(`/api/memberships/${membershipId}`);
    } catch (error) {
      throw error;
    }
  },

  // Leave a club by user ID and club ID
  leaveClubByUserAndClub: async (userId, clubId) => {
    try {
      await api.delete(`/api/memberships/user/${userId}/club/${clubId}`);
    } catch (error) {
      throw error;
    }
  },

  // Get user's memberships
  getUserMemberships: async (userId) => {
    try {
      const response = await api.get(`/api/memberships/user/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get club members
  getClubMembers: async (clubId) => {
    try {
      const response = await api.get(`/api/memberships/club/${clubId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get member count for a club
  getMemberCount: async (clubId) => {
    try {
      const response = await api.get(`/api/memberships/count/club/${clubId}`);
      return response.data.count;
    } catch (error) {
      throw error;
    }
  },

  // Update member role
  updateMemberRole: async (membershipId, role) => {
    try {
      const response = await api.put(`/api/memberships/${membershipId}/role`, {
        role,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default membershipService;

