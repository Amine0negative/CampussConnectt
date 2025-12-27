import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../services/eventService';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { FaUsers, FaHeart, FaCalendar, FaMapMarkerAlt, FaClock, FaEnvelope, FaUser, FaCheckCircle } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import { formatDateTime, getDaysUntil } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './EventDetails.css';

function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isRegistered, setIsRegistered] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const eventData = await eventService.getEventById(id);
      setEvent(eventData);
      setLikeCount(eventData.likeCount || Math.floor(Math.random() * 30));
      
      // Mock attendees data (replace with actual API call)
      setAttendees([
        { id: 1, name: eventData.organisateur || 'Organizer', avatar: getAvatarUrl(eventData.organisateur, 80), role: 'Organizer' },
        { id: 2, name: 'John Doe', avatar: getAvatarUrl('John Doe', 80), role: 'Attendee' },
        { id: 3, name: 'Jane Smith', avatar: getAvatarUrl('Jane Smith', 80), role: 'Attendee' },
      ]);
    } catch (error) {
      console.error('Error fetching event details:', error);
      toast.error('Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like events');
      navigate('/login');
      return;
    }
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    // TODO: Implement like API call
    toast.success(isLiked ? 'Removed like' : 'Liked event!');
  };

  const handleRegister = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }
    setIsRegistered(!isRegistered);
    // TODO: Implement registration API call
    toast.success(isRegistered ? 'Registration cancelled' : 'Registered for event!');
  };

  if (loading) {
    return (
      <div className="event-details-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading event details...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="event-details-page">
        <div className="error-state">
          <h2>Event not found</h2>
          <Link to="/events" className="btn btn-primary">Back to Events</Link>
        </div>
      </div>
    );
  }

  const daysUntil = getDaysUntil(event.dateDebut);
  const isUpcoming = daysUntil !== null && daysUntil >= 0;

  return (
    <div className="event-details-page">
      {/* Hero Section */}
      <div className="event-details-hero">
        <img
          src={getPlaceholderImage('banner', event.id)}
          alt={event.titre}
          className="event-hero-image"
        />
        <div className="event-hero-overlay">
          <div className="container-max-content">
            <div className="event-hero-content">
              <div className="event-hero-header">
                <div>
                  {isUpcoming && daysUntil <= 7 && (
                    <span className="event-hero-badge">
                      {daysUntil === 0 ? 'Happening Today!' : `${daysUntil} day${daysUntil > 1 ? 's' : ''} until event`}
                    </span>
                  )}
                  <h1 className="event-hero-title">{event.titre}</h1>
                  <div className="event-hero-meta">
                    <span className="event-meta-item">
                      <FaCalendar /> {formatDateTime(event.dateDebut)}
                    </span>
                    {event.lieu && (
                      <span className="event-meta-item">
                        <FaMapMarkerAlt /> {event.lieu}
                      </span>
                    )}
                    {event.organisateur && (
                      <span className="event-meta-item">
                        <FaUser /> {event.organisateur}
                      </span>
                    )}
                  </div>
                </div>
                <div className="event-hero-actions">
                  <div className="event-hero-like">
                    <LikeButton
                      initialLiked={isLiked}
                      initialCount={likeCount}
                      onLike={handleLike}
                      size="large"
                    />
                  </div>
                  <button
                    className={`btn btn-large ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
                    onClick={handleRegister}
                  >
                    {isRegistered ? (
                      <>
                        <FaCheckCircle /> Registered
                      </>
                    ) : (
                      'Register for Event'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="event-stats-bar">
        <div className="container-max-content">
          <div className="event-stats">
            <div className="event-stat-item">
              <FaUsers className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{event.nombreParticipants || attendees.length}</div>
                <div className="stat-label">Registered</div>
              </div>
            </div>
            {event.capaciteMax && (
              <div className="event-stat-item">
                <FaUsers className="stat-icon" />
                <div className="stat-content">
                  <div className="stat-value">{event.capaciteMax}</div>
                  <div className="stat-label">Capacity</div>
                </div>
              </div>
            )}
            <div className="event-stat-item">
              <FaHeart className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{likeCount}</div>
                <div className="stat-label">Likes</div>
              </div>
            </div>
            <div className="event-stat-item">
              <FaCalendar className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{formatDateTime(event.dateDebut).split(',')[0]}</div>
                <div className="stat-label">Date</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="event-details-content">
        <div className="container-max-content">
          <div className="event-details-layout">
            {/* Main Column */}
            <div className="event-details-main">
              {/* Tabs */}
              <div className="event-tabs">
                <button
                  className={`event-tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button
                  className={`event-tab ${activeTab === 'attendees' ? 'active' : ''}`}
                  onClick={() => setActiveTab('attendees')}
                >
                  Attendees ({attendees.length})
                </button>
                <button
                  className={`event-tab ${activeTab === 'comments' ? 'active' : ''}`}
                  onClick={() => setActiveTab('comments')}
                >
                  Comments
                </button>
              </div>

              {/* Tab Content */}
              <div className="event-tab-content">
                {activeTab === 'overview' && (
                  <div className="event-overview">
                    <h2 className="section-title">Event Description</h2>
                    <p className="event-description">{event.description}</p>
                    
                    <div className="event-details-grid">
                      <div className="event-detail-card">
                        <FaCalendar className="detail-card-icon" />
                        <div className="detail-card-content">
                          <div className="detail-card-label">Start Date & Time</div>
                          <div className="detail-card-value">{formatDateTime(event.dateDebut)}</div>
                        </div>
                      </div>
                      {event.dateFin && (
                        <div className="event-detail-card">
                          <FaClock className="detail-card-icon" />
                          <div className="detail-card-content">
                            <div className="detail-card-label">End Date & Time</div>
                            <div className="detail-card-value">{formatDateTime(event.dateFin)}</div>
                          </div>
                        </div>
                      )}
                      {event.lieu && (
                        <div className="event-detail-card">
                          <FaMapMarkerAlt className="detail-card-icon" />
                          <div className="detail-card-content">
                            <div className="detail-card-label">Location</div>
                            <div className="detail-card-value">{event.lieu}</div>
                          </div>
                        </div>
                      )}
                      {event.organisateur && (
                        <div className="event-detail-card">
                          <FaUser className="detail-card-icon" />
                          <div className="detail-card-content">
                            <div className="detail-card-label">Organizer</div>
                            <div className="detail-card-value">{event.organisateur}</div>
                          </div>
                        </div>
                      )}
                    </div>

                    {event.capaciteMax && (
                      <div className="event-capacity-info">
                        <div className="capacity-bar">
                          <div 
                            className="capacity-fill"
                            style={{ width: `${((event.nombreParticipants || 0) / event.capaciteMax) * 100}%` }}
                          />
                        </div>
                        <div className="capacity-text">
                          {event.nombreParticipants || 0} of {event.capaciteMax} spots filled
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'attendees' && (
                  <div className="event-attendees">
                    <h2 className="section-title">Event Attendees</h2>
                    {attendees.length === 0 ? (
                      <div className="empty-state">
                        <p>No attendees registered yet. Be the first!</p>
                      </div>
                    ) : (
                      <div className="attendees-grid">
                        {attendees.map((attendee) => (
                          <div key={attendee.id} className="attendee-card">
                            <img src={attendee.avatar} alt={attendee.name} className="attendee-avatar" />
                            <h4 className="attendee-name">{attendee.name}</h4>
                            <span className={`attendee-role ${attendee.role === 'Organizer' ? 'organizer' : ''}`}>
                              {attendee.role}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div className="event-comments">
                    <h2 className="section-title">Comments</h2>
                    <CommentSection
                      comments={[]}
                      onAddComment={async (content) => {
                        // TODO: Implement comment API
                        toast.success('Comment added!');
                      }}
                      currentUserId={user?.id}
                      isAdmin={user?.role === 'ADMIN'}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="event-details-sidebar">
              <div className="sidebar-card">
                <h3 className="sidebar-title">Event Info</h3>
                <div className="sidebar-info">
                  <div className="info-item">
                    <span className="info-label">Status</span>
                    <span className={`info-value ${isUpcoming ? 'status-upcoming' : 'status-past'}`}>
                      {isUpcoming ? 'Upcoming' : 'Past'}
                    </span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Date</span>
                    <span className="info-value">{formatDateTime(event.dateDebut).split(',')[0]}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Time</span>
                    <span className="info-value">{formatDateTime(event.dateDebut).split(',')[1]?.trim()}</span>
                  </div>
                  {event.lieu && (
                    <div className="info-item">
                      <span className="info-label">Location</span>
                      <span className="info-value">{event.lieu}</span>
                    </div>
                  )}
                  {event.organisateur && (
                    <div className="info-item">
                      <span className="info-label">Organizer</span>
                      <span className="info-value">{event.organisateur}</span>
                    </div>
                  )}
                </div>
              </div>

              {isAuthenticated && !isRegistered && isUpcoming && (
                <div className="sidebar-card">
                  <h3 className="sidebar-title">Join This Event</h3>
                  <button
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    onClick={handleRegister}
                  >
                    Register Now
                  </button>
                  {event.capaciteMax && (
                    <p className="sidebar-hint">
                      {event.capaciteMax - (event.nombreParticipants || 0)} spots remaining
                    </p>
                  )}
                </div>
              )}

              {isAuthenticated && isRegistered && (
                <div className="sidebar-card sidebar-card-success">
                  <FaCheckCircle className="success-icon" />
                  <h3 className="sidebar-title">You're Registered!</h3>
                  <p className="sidebar-text">You're all set for this event. We'll send you a reminder.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EventDetails;
