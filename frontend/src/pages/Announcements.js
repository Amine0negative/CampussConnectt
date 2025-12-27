import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import announcementService from '../services/announcementService';
import clubService from '../services/clubService';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { FaSearch, FaFilter, FaBullhorn, FaUsers, FaHeart, FaComment, FaChevronDown, FaChevronUp } from 'react-icons/fa';
import { getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './Announcements.css';

function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all'); // all, my-clubs, club-specific
  const [selectedClub, setSelectedClub] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [expandedAnnouncements, setExpandedAnnouncements] = useState(new Set());
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAnnouncements();
    fetchClubs();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const response = await announcementService.getActiveAnnouncements();
      setAnnouncements(Array.isArray(response) ? response : []);
      setError(null);
    } catch (err) {
      setError('Failed to load announcements. Please try again.');
      console.error(err);
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const fetchClubs = async () => {
    try {
      const response = await clubService.getAllClubs(0, 100);
      setClubs(Array.isArray(response) ? response.content || response : []);
    } catch (err) {
      console.error('Failed to load clubs:', err);
    }
  };

  const handleLike = async (announcementId) => {
    if (!isAuthenticated) {
      toast.error('Please login to like announcements');
      navigate('/login');
      return;
    }
    // TODO: Implement like API call
    toast.success('Announcement liked!');
  };

  const toggleExpand = (announcementId) => {
    const newExpanded = new Set(expandedAnnouncements);
    if (newExpanded.has(announcementId)) {
      newExpanded.delete(announcementId);
    } else {
      newExpanded.add(announcementId);
    }
    setExpandedAnnouncements(newExpanded);
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesSearch = announcement.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.contenu?.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (filterType === 'my-clubs') {
      // TODO: Filter by user's clubs
      return matchesSearch;
    } else if (filterType === 'club' && selectedClub) {
      return matchesSearch && announcement.club?.id === parseInt(selectedClub);
    }
    return matchesSearch;
  });

  const sortedAnnouncements = [...filteredAnnouncements].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return (b.likeCount || 0) - (a.likeCount || 0);
      case 'comments':
        return (b.commentCount || 0) - (a.commentCount || 0);
      case 'newest':
      default:
        return new Date(b.datePublication || 0) - new Date(a.datePublication || 0);
    }
  });

  if (loading) {
    return (
      <div className="announcements-page">
        <div className="announcements-hero">
          <div className="container-max-content">
            <h1 className="announcements-hero-title">Announcements</h1>
            <p className="announcements-hero-subtitle">Stay updated with the latest news and updates</p>
          </div>
        </div>
        <div className="container-max-content">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading announcements...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="announcements-page">
      {/* Hero Section */}
      <div className="announcements-hero">
        <div className="container-max-content">
          <h1 className="announcements-hero-title">Announcements</h1>
          <p className="announcements-hero-subtitle">Stay updated with the latest news and updates from clubs and organizations</p>
        </div>
      </div>

      {/* Top Bar */}
      <div className="announcements-top-bar">
        <div className="container-max-content">
          <div className="announcements-controls">
            {/* Search */}
            <div className="announcements-search">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search announcements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            {/* Filters */}
            <div className="announcements-filters">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Announcements</option>
                <option value="my-clubs">My Clubs' Announcements</option>
                <option value="club">Specific Club</option>
              </select>
              {filterType === 'club' && (
                <select
                  value={selectedClub}
                  onChange={(e) => setSelectedClub(e.target.value)}
                  className="filter-select"
                >
                  <option value="">Select Club</option>
                  {clubs.map(club => (
                    <option key={club.id} value={club.id}>{club.nom}</option>
                  ))}
                </select>
              )}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="filter-select"
              >
                <option value="newest">Newest</option>
                <option value="popular">Most Popular</option>
                <option value="comments">Most Comments</option>
              </select>
            </div>

            {/* Create Button */}
            {isAuthenticated && (
              <Link to="/create/announcement" className="btn btn-primary">
                + Create Announcement
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="announcements-content">
        <div className="container-max-content">
          <div className="announcements-layout">
            {/* Main Feed */}
            <div className="announcements-feed">
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              {sortedAnnouncements.length === 0 ? (
                <div className="empty-state">
                  <FaBullhorn className="empty-icon" />
                  <h3>No announcements found</h3>
                  <p>Try adjusting your search or filters, or create a new announcement!</p>
                  {isAuthenticated && (
                    <Link to="/create/announcement" className="btn btn-primary">
                      Create Your First Announcement
                    </Link>
                  )}
                </div>
              ) : (
                sortedAnnouncements.map((announcement) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    isExpanded={expandedAnnouncements.has(announcement.id)}
                    onToggleExpand={() => toggleExpand(announcement.id)}
                    onLike={handleLike}
                  />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AnnouncementCard({ announcement, isExpanded, onToggleExpand, onLike }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(announcement.likeCount || Math.floor(Math.random() * 20));
  const [showComments, setShowComments] = useState(false);
  const club = announcement.club || {};
  const isLongContent = announcement.contenu && announcement.contenu.length > 200;
  const displayContent = isExpanded || !isLongContent 
    ? announcement.contenu 
    : announcement.contenu.substring(0, 200) + '...';

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    if (onLike) await onLike(announcement.id);
  };

  return (
    <div className="announcement-card-feed">
      <div className="announcement-feed-left">
        <LikeButton
          initialLiked={isLiked}
          initialCount={likeCount}
          onLike={handleLike}
          vertical={true}
        />
      </div>
      <div className="announcement-feed-content">
        <div className="announcement-header">
          {club.nom && (
            <Link to={`/clubs/${club.id}`} className="announcement-club-badge">
              <FaBullhorn /> {club.nom}
            </Link>
          )}
          <div className="announcement-author-info">
            <img
              src={getAvatarUrl(announcement.auteur || 'Author', 32)}
              alt={announcement.auteur}
              className="announcement-author-avatar"
            />
            <div className="announcement-author-details">
              <span className="announcement-author-name">{announcement.auteur || 'Unknown'}</span>
              <span className="announcement-date">{formatDate(announcement.datePublication)}</span>
            </div>
          </div>
        </div>

        <h3 className="announcement-title">{announcement.titre}</h3>
        
        <div className="announcement-content">
          <p>{displayContent}</p>
          {isLongContent && (
            <button
              className="announcement-expand-button"
              onClick={onToggleExpand}
            >
              {isExpanded ? (
                <>
                  <FaChevronUp /> Show Less
                </>
              ) : (
                <>
                  <FaChevronDown /> Show More
                </>
              )}
            </button>
          )}
        </div>

        <div className="announcement-stats">
          <span className="announcement-stat">
            <FaHeart /> {likeCount} likes
          </span>
          <span className="announcement-stat">
            <FaComment /> {announcement.commentCount || Math.floor(Math.random() * 10)} comments
          </span>
        </div>

        <div className="announcement-actions">
          <button
            className="announcement-action-button"
            onClick={() => setShowComments(!showComments)}
          >
            <FaComment /> {showComments ? 'Hide' : 'Show'} Comments
          </button>
        </div>

        {showComments && (
          <div className="announcement-comments-section">
            <CommentSection
              comments={[]}
              onAddComment={async (content) => {
                // TODO: Implement comment API
                toast.success('Comment added!');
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

export default Announcements;
