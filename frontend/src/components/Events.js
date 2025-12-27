import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../services/eventService';
import LikeButton from './LikeButton';
import { FaSearch, FaFilter, FaCalendar, FaMapMarkerAlt, FaUsers, FaHeart, FaComment, FaClock } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import { formatDateTime, isUpcoming, getDaysUntil } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './Events.css';

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('upcoming'); // upcoming, past, all
  const [sortBy, setSortBy] = useState('date');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await eventService.getActiveEvents();
      setEvents(Array.isArray(response) ? response : []);
      setError(null);
    } catch (err) {
      setError('Failed to load events. Please try again.');
      console.error(err);
      toast.error('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (eventId) => {
    if (!isAuthenticated) {
      toast.error('Please login to like events');
      navigate('/login');
      return;
    }
    // TODO: Implement like API call
    toast.success('Event liked!');
  };

  const handleRegister = async (eventId) => {
    if (!isAuthenticated) {
      toast.error('Please login to register for events');
      navigate('/login');
      return;
    }
    // TODO: Implement registration API call
    toast.success('Registered for event!');
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.lieu?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'upcoming') {
      return matchesSearch && isUpcoming(event.dateDebut);
    } else if (filterType === 'past') {
      return matchesSearch && !isUpcoming(event.dateDebut);
    }
    return matchesSearch;
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return (b.nombreParticipants || 0) - (a.nombreParticipants || 0);
      case 'name':
        return (a.titre || '').localeCompare(b.titre || '');
      case 'date':
      default:
        return new Date(a.dateDebut || 0) - new Date(b.dateDebut || 0);
    }
  });

  if (loading) {
    return (
      <div className="events-page">
        <div className="events-hero">
          <div className="container-max-content">
            <h1 className="events-hero-title">Upcoming Events</h1>
            <p className="events-hero-subtitle">Join exciting events and activities</p>
          </div>
        </div>
        <div className="container-max-content">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading events...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      {/* Hero Section */}
      <div className="events-hero">
        <div className="container-max-content">
          <h1 className="events-hero-title">Upcoming Events</h1>
          <p className="events-hero-subtitle">Discover and join exciting events happening around campus</p>
        </div>
      </div>

      {/* Top Bar */}
      <div className="events-top-bar">
        <div className="container-max-content">
          <div className="events-controls">
            {/* Search */}
            <div className="events-search">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search events..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            {/* Filters */}
            <div className="events-filters">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                <option value="upcoming">Upcoming</option>
                <option value="past">Past Events</option>
                <option value="all">All Events</option>
              </select>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="date">Date</option>
                <option value="popular">Most Popular</option>
                <option value="name">Name (A-Z)</option>
              </select>
            </div>

            {/* Create Button */}
            {isAuthenticated && (
              <Link to="/create/event" className="btn btn-primary">
                + Create Event
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="events-content">
        <div className="container-max-content">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {sortedEvents.length === 0 ? (
            <div className="empty-state">
              <FaCalendar className="empty-icon" />
              <h3>No events found</h3>
              <p>Try adjusting your search or filters, or create a new event!</p>
              {isAuthenticated && (
                <Link to="/create/event" className="btn btn-primary">
                  Create Your First Event
                </Link>
              )}
            </div>
          ) : (
            <div className="events-feed">
              {sortedEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onLike={handleLike}
                  onRegister={handleRegister}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EventCard({ event, onLike, onRegister }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(event.likeCount || Math.floor(Math.random() * 30));
  const [isRegistered, setIsRegistered] = useState(false);
  const daysUntil = getDaysUntil(event.dateDebut);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    if (onLike) await onLike(event.id);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRegistered(!isRegistered);
    if (onRegister) await onRegister(event.id);
  };

  return (
    <div className="event-card-feed">
      <div className="event-feed-left">
        <LikeButton
          initialLiked={isLiked}
          initialCount={likeCount}
          onLike={handleLike}
          vertical={true}
        />
      </div>
      <div className="event-feed-content">
        <Link to={`/events/${event.id}`} className="event-feed-link">
          <div className="event-feed-header">
            <img
              src={getPlaceholderImage('event', event.id)}
              alt={event.titre}
              className="event-feed-image"
            />
            <div className="event-feed-info">
              <div className="event-feed-title-row">
                <h3 className="event-feed-title">{event.titre}</h3>
                {daysUntil !== null && daysUntil >= 0 && daysUntil <= 7 && (
                  <span className="event-badge event-badge-upcoming">
                    {daysUntil === 0 ? 'Today' : `${daysUntil} day${daysUntil > 1 ? 's' : ''} left`}
                  </span>
                )}
              </div>
              <div className="event-feed-meta">
                <span className="event-organizer">
                  <FaUsers /> {event.organisateur || 'Unknown Organizer'}
                </span>
                {event.clubId && (
                  <span className="event-club">Club Event</span>
                )}
              </div>
            </div>
          </div>
          <p className="event-feed-description">{event.description?.substring(0, 200)}...</p>
          <div className="event-feed-details">
            <div className="event-detail-item">
              <FaCalendar className="detail-icon" />
              <div className="detail-content">
                <div className="detail-label">Start</div>
                <div className="detail-value">{formatDateTime(event.dateDebut)}</div>
              </div>
            </div>
            {event.dateFin && (
              <div className="event-detail-item">
                <FaClock className="detail-icon" />
                <div className="detail-content">
                  <div className="detail-label">End</div>
                  <div className="detail-value">{formatDateTime(event.dateFin)}</div>
                </div>
              </div>
            )}
            {event.lieu && (
              <div className="event-detail-item">
                <FaMapMarkerAlt className="detail-icon" />
                <div className="detail-content">
                  <div className="detail-label">Location</div>
                  <div className="detail-value">{event.lieu}</div>
                </div>
              </div>
            )}
          </div>
          <div className="event-feed-stats">
            <span className="event-stat">
              <FaUsers /> {event.nombreParticipants || 0} registered
            </span>
            {event.capaciteMax && (
              <span className="event-stat">
                Capacity: {event.capaciteMax}
              </span>
            )}
            <span className="event-stat">
              <FaHeart /> {likeCount} likes
            </span>
            <span className="event-stat">
              <FaComment /> {Math.floor(Math.random() * 10)} comments
            </span>
          </div>
        </Link>
        <div className="event-feed-actions">
          <button
            className={`btn ${isRegistered ? 'btn-secondary' : 'btn-primary'}`}
            onClick={handleRegister}
          >
            {isRegistered ? 'Registered ✓' : 'Register'}
          </button>
          <Link to={`/events/${event.id}`} className="btn btn-outline">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export default Events;
