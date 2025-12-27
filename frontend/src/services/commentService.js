import api from './api';

const commentService = {
  // Create a comment
  createComment: async (userId, entityType, entityId, contenu) => {
    try {
      const response = await api.post('/api/comments', {
        userId,
        entityType,
        entityId,
        contenu,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get comments for an entity
  getComments: async (entityType, entityId) => {
    try {
      const response = await api.get(`/api/comments/entity/${entityType}/${entityId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update a comment
  updateComment: async (id, contenu) => {
    try {
      const response = await api.put(`/api/comments/${id}`, {
        contenu,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete a comment (soft delete)
  deleteComment: async (id) => {
    try {
      await api.delete(`/api/comments/${id}`);
    } catch (error) {
      throw error;
    }
  },

  // Get comment count for an entity
  getCommentCount: async (entityType, entityId) => {
    try {
      const response = await api.get(`/api/comments/count/${entityType}/${entityId}`);
      return response.data.count;
    } catch (error) {
      throw error;
    }
  },
};

export default commentService;

