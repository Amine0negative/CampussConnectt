import api from './api';

const eventService = {
  // Get all events
  getAllEvents: async () => {
    try {
      const response = await api.get('/api/events');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get active events
  getActiveEvents: async () => {
    try {
      const response = await api.get('/api/events/active');
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get event by ID
  getEventById: async (id) => {
    try {
      const response = await api.get(`/api/events/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get events by club ID
  getEventsByClubId: async (clubId) => {
    try {
      const response = await api.get(`/api/events/club/${clubId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Create event
  createEvent: async (eventData) => {
    try {
      const response = await api.post('/api/events', eventData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Update event
  updateEvent: async (id, eventData) => {
    try {
      const response = await api.put(`/api/events/${id}`, eventData);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Delete event
  deleteEvent: async (id) => {
    try {
      const response = await api.delete(`/api/events/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default eventService;

