import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import notificationService from '../services/notificationService';
import clubRequestService from '../services/clubRequestService';
import { FaBell, FaCheck, FaTrash, FaCalendar, FaBullhorn, FaHeart, FaComment, FaUsers, FaTimes } from 'react-icons/fa';
import { formatDateTime } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './Notifications.css';

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('all'); // all, unread, read
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchNotifications = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let response;
      if (filter === 'unread') {
        response = await notificationService.getUnreadNotifications(user.id);
      } else {
        response = await notificationService.getUserNotifications(user.id);
      }
      setNotifications(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      // Mock data for demonstration
      setNotifications([
        {
          id: 1,
          type: 'EVENT_REMINDER',
          titre: 'Event Reminder',
          message: 'Tech Meetup starts in 2 hours',
          dateCreation: new Date().toISOString(),
          lu: false,
        },
        {
          id: 2,
          type: 'ANNOUNCEMENT',
          titre: 'New Announcement',
          message: 'New announcement from Coding Club',
          dateCreation: new Date(Date.now() - 3600000).toISOString(),
          lu: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }, [user, filter]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, filter, fetchNotifications]);


  const handleMarkAsRead = async (notificationId) => {
    try {
      await notificationService.markAsRead(notificationId);
      setNotifications(prev =>
        prev.map(notif =>
          notif.id === notificationId ? { ...notif, lu: true } : notif
        )
      );
      toast.success('Notification marked as read');
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead(user.id);
      setNotifications(prev =>
        prev.map(notif => ({ ...notif, lu: true }))
      );
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark all as read');
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      await notificationService.deleteNotification(notificationId);
      setNotifications(prev => prev.filter(notif => notif.id !== notificationId));
      toast.success('Notification deleted');
    } catch (error) {
      toast.error('Failed to delete notification');
    }
  };

  const handleAcceptInvite = async (notification) => {
    try {
      // Parse the message to extract request ID, user ID, club ID
      // Format: "REQUEST_ID|USER_ID|CLUB_ID|USER_NAME wants to join your club CLUB_NAME"
      const message = notification.message || '';
      const parts = message.split('|');
      
      if (parts.length < 3) {
        toast.error('Invalid invite format');
        return;
      }

      // Try new format first (with request ID)
      let requestId, requestingUserId, clubId;
      if (parts.length >= 3) {
        requestId = parseInt(parts[0]);
        requestingUserId = parseInt(parts[1]);
        clubId = parseInt(parts[2]);
      } else {
        // Fallback to old format
        requestingUserId = parseInt(parts[0]);
        clubId = parseInt(parts[1]);
      }
      
      if (!requestingUserId || !clubId) {
        toast.error('Could not extract user or club information');
        return;
      }

      // Accept the club request (this will create membership)
      if (requestId) {
        await clubRequestService.acceptRequest(requestId);
      } else {
        // Fallback: find request by user and club
        const request = await clubRequestService.getRequestByUserAndClub(requestingUserId, clubId);
        if (request && request.id) {
          await clubRequestService.acceptRequest(request.id);
        } else {
          throw new Error('Request not found');
        }
      }
      
      // Mark notification as read and delete it
      await notificationService.markAsRead(notification.id);
      await notificationService.deleteNotification(notification.id);
      
      setNotifications(prev => prev.filter(notif => notif.id !== notification.id));
      toast.success('Request accepted! User has been added to the club.');
    } catch (error) {
      console.error('Error accepting invite:', error);
      toast.error('Failed to accept request. ' + (error.response?.data?.error || error.message));
    }
  };

  const handleRejectInvite = async (notification) => {
    try {
      // Parse the message to extract request ID
      const message = notification.message || '';
      const parts = message.split('|');
      
      if (parts.length >= 3) {
        const requestId = parseInt(parts[0]);
        if (requestId) {
          await clubRequestService.rejectRequest(requestId);
        }
      }
      
      await notificationService.deleteNotification(notification.id);
      setNotifications(prev => prev.filter(notif => notif.id !== notification.id));
      toast.success('Request rejected');
    } catch (error) {
      console.error('Error rejecting invite:', error);
      toast.error('Failed to reject request. ' + (error.response?.data?.error || error.message));
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'EVENT_REMINDER':
        return <FaCalendar />;
      case 'ANNOUNCEMENT':
        return <FaBullhorn />;
      case 'LIKE':
        return <FaHeart />;
      case 'COMMENT':
        return <FaComment />;
      case 'CLUB_INVITE':
        return <FaUsers />;
      default:
        return <FaBell />;
    }
  };

  const filteredNotifications = filter === 'read'
    ? notifications.filter(n => n.lu)
    : filter === 'unread'
    ? notifications.filter(n => !n.lu)
    : notifications;

  return (
    <div className="notifications-page">
      <div className="notifications-hero">
        <div className="container-max-content">
          <h1 className="notifications-hero-title">Notifications</h1>
          <p className="notifications-hero-subtitle">Stay updated with your activities and updates</p>
        </div>
      </div>

      <div className="notifications-content">
        <div className="container-max-content">
          <div className="notifications-header">
            <div className="notifications-filters">
              <button
                className={`filter-button ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({notifications.length})
              </button>
              <button
                className={`filter-button ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Unread ({notifications.filter(n => !n.lu).length})
              </button>
              <button
                className={`filter-button ${filter === 'read' ? 'active' : ''}`}
                onClick={() => setFilter('read')}
              >
                Read ({notifications.filter(n => n.lu).length})
              </button>
            </div>
            {notifications.filter(n => !n.lu).length > 0 && (
              <button className="btn btn-outline" onClick={handleMarkAllAsRead}>
                Mark All as Read
              </button>
            )}
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔔</div>
              <h3>No notifications</h3>
              <p>You're all caught up! No new notifications.</p>
            </div>
          ) : (
            <div className="notifications-list">
              {filteredNotifications.map(notification => (
                <div
                  key={notification.id}
                  className={`notification-item ${!notification.lu ? 'unread' : ''}`}
                >
                  <div className="notification-icon">
                    {getNotificationIcon(notification.type)}
                  </div>
                  <div className="notification-content">
                    <h3 className="notification-title">{notification.titre}</h3>
                    <p className="notification-message">
                      {notification.type === 'CLUB_INVITE' && notification.message.includes('|') 
                        ? notification.message.split('|').slice(3).join('|') // Show only the readable part
                        : notification.message}
                    </p>
                    <span className="notification-date">
                      {formatDateTime(notification.dateEnvoi || notification.dateCreation)}
                    </span>
                  </div>
                  <div className="notification-actions">
                    {notification.type === 'CLUB_INVITE' && !notification.lu && (
                      <>
                        <button
                          className="notification-action-button notification-action-accept"
                          onClick={() => handleAcceptInvite(notification)}
                          title="Accept invite"
                        >
                          <FaCheck />
                        </button>
                        <button
                          className="notification-action-button notification-action-reject"
                          onClick={() => handleRejectInvite(notification)}
                          title="Reject invite"
                        >
                          <FaTimes />
                        </button>
                      </>
                    )}
                    {!notification.lu && notification.type !== 'CLUB_INVITE' && (
                      <button
                        className="notification-action-button"
                        onClick={() => handleMarkAsRead(notification.id)}
                        title="Mark as read"
                      >
                        <FaCheck />
                      </button>
                    )}
                    <button
                      className="notification-action-button notification-action-delete"
                      onClick={() => handleDelete(notification.id)}
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Notifications;
