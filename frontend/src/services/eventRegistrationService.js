import api from './api';

const eventRegistrationService = {
  // Register for an event
  registerForEvent: async (userId, eventId) => {
    try {
      const response = await api.post('/api/event-registrations', {
        userId,
        eventId,
      });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Cancel registration by registration ID
  cancelRegistration: async (registrationId) => {
    try {
      await api.delete(`/api/event-registrations/${registrationId}`);
    } catch (error) {
      throw error;
    }
  },

  // Cancel registration by user ID and event ID
  cancelRegistrationByUserAndEvent: async (userId, eventId) => {
    try {
      await api.delete(`/api/event-registrations/user/${userId}/event/${eventId}`);
    } catch (error) {
      throw error;
    }
  },

  // Get user's event registrations
  getUserRegistrations: async (userId) => {
    try {
      const response = await api.get(`/api/event-registrations/user/${userId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get event attendees
  getEventAttendees: async (eventId) => {
    try {
      const response = await api.get(`/api/event-registrations/event/${eventId}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Get attendee count for an event
  getAttendeeCount: async (eventId) => {
    try {
      const response = await api.get(`/api/event-registrations/count/event/${eventId}`);
      return response.data.count;
    } catch (error) {
      throw error;
    }
  },

  // Mark registration as attended
  markAsAttended: async (registrationId) => {
    try {
      const response = await api.put(`/api/event-registrations/${registrationId}/attend`);
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default eventRegistrationService;

