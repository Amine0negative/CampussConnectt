import api from './api';

const notificationService = {
  // Get all notifications for a user
  getUserNotifications: async (userId) => {
    try {
      const response = await api.get(`/api/notifications/user/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get unread notifications for a user
  getUnreadNotifications: async (userId) => {
    try {
      const response = await api.get(`/api/notifications/user/${userId}/unread`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create notification
  createNotification: async (notificationData) => {
    try {
      const response = await api.post('/api/notifications', {
        userId: notificationData.userId,
        titre: notificationData.titre,
        message: notificationData.message,
        type: notificationData.type || 'GENERAL'
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Mark notification as read
  markAsRead: async (id) => {
    try {
      const response = await api.put(`/api/notifications/${id}/read`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Mark all notifications as read
  markAllAsRead: async (userId) => {
    try {
      const response = await api.put(`/api/notifications/user/${userId}/read-all`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (id) => {
    try {
      const response = await api.delete(`/api/notifications/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default notificationService;

