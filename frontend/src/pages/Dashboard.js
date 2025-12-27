import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import announcementService from '../services/announcementService';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { FaUsers, FaCalendar, FaBullhorn, FaFilter, FaHeart } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './Dashboard.css';

function Dashboard() {
  const [feedItems, setFeedItems] = useState([]);
  const [filter, setFilter] = useState('all'); // all, clubs, events, announcements
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchFeed();
    }
  }, [isAuthenticated, filter, sortBy]);

  const fetchFeed = async () => {
    setLoading(true);
    try {
      const [clubs, events, announcements] = await Promise.all([
        clubService.getAllClubs(0, 20).catch(() => ({ content: [] })),
        eventService.getActiveEvents().catch(() => []),
        announcementService.getActiveAnnouncements().catch(() => []),
      ]);

      const clubsArray = Array.isArray(clubs) ? clubs : clubs.content || [];
      const eventsArray = Array.isArray(events) ? events : [];
      const announcementsArray = Array.isArray(announcements) ? announcements : [];

      let items = [];

      if (filter === 'all' || filter === 'clubs') {
        items.push(...clubsArray.map(club => ({ ...club, type: 'club' })));
      }
      if (filter === 'all' || filter === 'events') {
        items.push(...eventsArray.map(event => ({ ...event, type: 'event' })));
      }
      if (filter === 'all' || filter === 'announcements') {
        items.push(...announcementsArray.map(announcement => ({ ...announcement, type: 'announcement' })));
      }

      // Sort items
      items.sort((a, b) => {
        switch (sortBy) {
          case 'popular':
            return (b.likeCount || 0) - (a.likeCount || 0);
          case 'comments':
            return (b.commentCount || 0) - (a.commentCount || 0);
          case 'newest':
          default:
            const dateA = a.dateCreation || a.dateDebut || a.datePublication || 0;
            const dateB = b.dateCreation || b.dateDebut || b.datePublication || 0;
            return new Date(dateB) - new Date(dateA);
        }
      });

      setFeedItems(items);
    } catch (error) {
      console.error('Error fetching feed:', error);
      toast.error('Failed to load feed');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-hero">
          <div className="container-max-content">
            <h1 className="dashboard-hero-title">Dashboard</h1>
            <p className="dashboard-hero-subtitle">Please log in to view your personalized dashboard</p>
            <Link to="/login" className="btn btn-primary btn-large">Login</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-hero">
        <div className="container-max-content">
          <h1 className="dashboard-hero-title">Your Dashboard</h1>
          <p className="dashboard-hero-subtitle">Welcome back, {user?.prenom || 'User'}!</p>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="container-max-content">
          <div className="dashboard-layout">
            {/* Main Feed */}
            <div className="dashboard-main">
              <div className="dashboard-controls">
                <div className="dashboard-filters">
                  <button
                    className={`filter-button ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                  >
                    All
                  </button>
                  <button
                    className={`filter-button ${filter === 'clubs' ? 'active' : ''}`}
                    onClick={() => setFilter('clubs')}
                  >
                    <FaUsers /> Clubs
                  </button>
                  <button
                    className={`filter-button ${filter === 'events' ? 'active' : ''}`}
                    onClick={() => setFilter('events')}
                  >
                    <FaCalendar /> Events
                  </button>
                  <button
                    className={`filter-button ${filter === 'announcements' ? 'active' : ''}`}
                    onClick={() => setFilter('announcements')}
                  >
                    <FaBullhorn /> Announcements
                  </button>
                </div>
                <select
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="popular">Most Popular</option>
                  <option value="comments">Most Comments</option>
                </select>
              </div>

              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading feed...</p>
                </div>
              ) : feedItems.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📋</div>
                  <h3>No items in feed</h3>
                  <p>Start by joining clubs, registering for events, or creating content!</p>
                </div>
              ) : (
                <div className="dashboard-feed">
                  {feedItems.map((item, index) => (
                    <FeedItem key={`${item.type}-${item.id}-${index}`} item={item} />
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="dashboard-sidebar">
              <div className="sidebar-card">
                <h3 className="sidebar-title">Quick Actions</h3>
                <div className="sidebar-actions">
                  <Link to="/create/club" className="btn btn-primary btn-small" style={{ width: '100%', marginBottom: '0.5rem' }}>
                    Create Club
                  </Link>
                  <Link to="/create/event" className="btn btn-primary btn-small" style={{ width: '100%', marginBottom: '0.5rem' }}>
                    Create Event
                  </Link>
                  <Link to="/create/announcement" className="btn btn-primary btn-small" style={{ width: '100%' }}>
                    Create Announcement
                  </Link>
                </div>
              </div>

              <div className="sidebar-card">
                <h3 className="sidebar-title">Your Stats</h3>
                <div className="sidebar-stats">
                  <div className="sidebar-stat">
                    <span className="stat-label">Clubs Joined</span>
                    <span className="stat-value">0</span>
                  </div>
                  <div className="sidebar-stat">
                    <span className="stat-label">Events Registered</span>
                    <span className="stat-value">0</span>
                  </div>
                  <div className="sidebar-stat">
                    <span className="stat-label">Announcements</span>
                    <span className="stat-value">0</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeedItem({ item }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(item.likeCount || Math.floor(Math.random() * 30));
  const [showComments, setShowComments] = useState(false);

  const handleLike = async () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    // TODO: Implement like API
  };

  if (item.type === 'club') {
    return (
      <div className="feed-item feed-item-club">
        <div className="feed-item-left">
          <LikeButton
            initialLiked={isLiked}
            initialCount={likeCount}
            onLike={handleLike}
            vertical={true}
          />
        </div>
        <div className="feed-item-content">
          <div className="feed-item-header">
            <img
              src={getPlaceholderImage('club', item.id, item.categorie)}
              alt={item.nom}
              className="feed-item-image"
            />
            <div className="feed-item-info">
              <Link to={`/clubs/${item.id}`}>
                <h3 className="feed-item-title">{item.nom}</h3>
              </Link>
              <div className="feed-item-meta">
                <span>Created by {item.responsable || 'Unknown'}</span>
                <span className="feed-item-badge">{item.categorie || 'General'}</span>
              </div>
            </div>
          </div>
          <p className="feed-item-description">{item.description?.substring(0, 200)}...</p>
          <div className="feed-item-stats">
            <span><FaUsers /> {item.nombreMembres || 0} members</span>
            <span><FaHeart /> {likeCount} likes</span>
          </div>
          <div className="feed-item-actions">
            <Link to={`/clubs/${item.id}`} className="btn btn-outline btn-small">View Club</Link>
          </div>
        </div>
      </div>
    );
  }

  if (item.type === 'event') {
    return (
      <div className="feed-item feed-item-event">
        <div className="feed-item-left">
          <LikeButton
            initialLiked={isLiked}
            initialCount={likeCount}
            onLike={handleLike}
            vertical={true}
          />
        </div>
        <div className="feed-item-content">
          <div className="feed-item-header">
            <img
              src={getPlaceholderImage('event', item.id)}
              alt={item.titre}
              className="feed-item-image"
            />
            <div className="feed-item-info">
              <Link to={`/events/${item.id}`}>
                <h3 className="feed-item-title">{item.titre}</h3>
              </Link>
              <div className="feed-item-meta">
                <span>Organized by {item.organisateur || 'Unknown'}</span>
                <span>{formatDate(item.dateDebut)}</span>
              </div>
            </div>
          </div>
          <p className="feed-item-description">{item.description?.substring(0, 200)}...</p>
          <div className="feed-item-stats">
            <span><FaUsers /> {item.nombreParticipants || 0} registered</span>
            <span><FaHeart /> {likeCount} likes</span>
          </div>
          <div className="feed-item-actions">
            <Link to={`/events/${item.id}`} className="btn btn-outline btn-small">View Event</Link>
          </div>
        </div>
      </div>
    );
  }

  if (item.type === 'announcement') {
    return (
      <div className="feed-item feed-item-announcement">
        <div className="feed-item-left">
          <LikeButton
            initialLiked={isLiked}
            initialCount={likeCount}
            onLike={handleLike}
            vertical={true}
          />
        </div>
        <div className="feed-item-content">
          <div className="feed-item-header">
            <div className="feed-item-info">
              <Link to={`/announcements`}>
                <h3 className="feed-item-title">{item.titre}</h3>
              </Link>
              <div className="feed-item-meta">
                <span>By {item.auteur || 'Unknown'}</span>
                <span>{formatDate(item.datePublication)}</span>
              </div>
            </div>
          </div>
          <p className="feed-item-description">{item.contenu?.substring(0, 300)}...</p>
          <div className="feed-item-stats">
            <span><FaHeart /> {likeCount} likes</span>
            <span>💬 {item.commentCount || 0} comments</span>
          </div>
          <div className="feed-item-actions">
            <button
              className="btn btn-outline btn-small"
              onClick={() => setShowComments(!showComments)}
            >
              {showComments ? 'Hide' : 'Show'} Comments
            </button>
          </div>
          {showComments && (
            <div className="feed-item-comments">
              <CommentSection
                comments={[]}
                onAddComment={async () => {
                  // TODO: Implement
                }}
                currentUserId={null}
                isAdmin={false}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}

export default Dashboard;
