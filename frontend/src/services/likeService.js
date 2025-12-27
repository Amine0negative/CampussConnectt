import api from './api';

const likeService = {
  // Like an entity (announcement, event, club, comment)
  likeEntity: async (userId, entityType, entityId) => {
    try {
      const response = await api.post('/api/likes', {
        userId,
        entityType,
        entityId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Unlike an entity
  unlikeEntity: async (userId, entityType, entityId) => {
    try {
      await api.delete('/api/likes', {
        params: {
          userId,
          entityType,
          entityId,
        },
      });
    } catch (error) {
      throw error;
    }
  },

  // Get all likes for an entity
  getLikes: async (entityType, entityId) => {
    try {
      const response = await api.get(`/api/likes/entity/${entityType}/${entityId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get like count for an entity
  getLikeCount: async (entityType, entityId) => {
    try {
      const response = await api.get(`/api/likes/count/${entityType}/${entityId}`);
      return response.data.count;
    } catch (error) {
      throw error;
    }
  },

  // Check if user has liked an entity
  checkIfLiked: async (userId, entityType, entityId) => {
    try {
      const response = await api.get(`/api/likes/user/${userId}/check`, {
        params: {
          entityType,
          entityId,
        },
      });
      return response.data.liked;
    } catch (error) {
      return false;
    }
  },
};

export default likeService;

