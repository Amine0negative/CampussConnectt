import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clubService from '../services/clubService';
import membershipService from '../services/membershipService';
import clubRequestService from '../services/clubRequestService';
import notificationService from '../services/notificationService';
import LikeButton from './LikeButton';
import { FaSearch, FaTh, FaList, FaStream, FaUsers, FaHeart, FaComment } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import toast from 'react-hot-toast';
import './Clubs.css';

function Clubs() {
  const [sortedClubs, setSortedClubs] = useState([]);
  const [allClubs, setAllClubs] = useState([]);
  const [userMemberships, setUserMemberships] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // grid, list, feed
  const [filter, setFilter] = useState('all'); // all, popular, comments, members, my-clubs
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const categories = ['All', 'Academic', 'Sports', 'Arts', 'Cultural', 'Social', 'Professional', 'Volunteer', 'Religious', 'Other'];

  const fetchClubs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await clubService.getAllClubs(0, 100);
      const clubsData = Array.isArray(response) ? response : response.content || [];
      setAllClubs(clubsData);
      setSortedClubs(clubsData);
      setError(null);
    } catch (err) {
      setError('Failed to load clubs. Please try again.');
      console.error(err);
      toast.error('Failed to load clubs');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUserMemberships = useCallback(async () => {
    if (!user) return;
    try {
      const memberships = await membershipService.getUserMemberships(user.id);
      setUserMemberships(memberships || []);
    } catch (err) {
      console.error('Error fetching memberships:', err);
    }
  }, [user]);

  const fetchPendingRequests = useCallback(async () => {
    if (!user) return;
    try {
      const requests = await clubRequestService.getPendingRequestsByUserId(user.id);
      setPendingRequests(requests || []);
    } catch (err) {
      console.error('Error fetching pending requests:', err);
    }
  }, [user]);

  useEffect(() => {
    fetchClubs();
    if (isAuthenticated && user) {
      fetchUserMemberships();
      fetchPendingRequests();
    }
  }, [isAuthenticated, user, fetchClubs, fetchUserMemberships, fetchPendingRequests]);

  const handleLike = async (clubId) => {
    if (!isAuthenticated) {
      toast.error('Please login to like clubs');
      navigate('/login');
      return;
    }
    // TODO: Implement like API call
    toast.success('Club liked!');
  };

  const handleJoinClub = async (clubId) => {
    if (!isAuthenticated || !user) {
      toast.error('Please login to join clubs');
      navigate('/login');
      return;
    }
    
    try {
      const club = allClubs.find(c => c.id === clubId);
      if (!club) {
        toast.error('Club not found');
        return;
      }

      if (!club.creatorId) {
        toast.error('Club creator information not available');
        return;
      }

      // Create club request
      const request = await clubRequestService.createRequest(user.id, clubId);
      
      // Also create notification for club creator with request ID
      // Format: "REQUEST_ID|USER_ID|CLUB_ID|USER_NAME wants to join your club CLUB_NAME"
      await notificationService.createNotification({
        userId: club.creatorId,
        titre: 'Club Join Request',
        message: `${request.id}|${user.id}|${clubId}|${user.prenom} ${user.nom} wants to join your club "${club.nom}"`,
        type: 'CLUB_INVITE'
      });
      
      // Refresh pending requests
      await fetchPendingRequests();
      
      toast.success('Join request sent! The club creator will review your request.');
    } catch (err) {
      console.error('Error sending join request:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to send join request. Please try again.';
      toast.error(errorMessage);
    }
  };

  // Apply filters
  useEffect(() => {
    let filtered = [...allClubs];

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(club => 
        club.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        club.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Apply category filter
    if (selectedCategory && selectedCategory !== 'All') {
      filtered = filtered.filter(club => club.categorie === selectedCategory);
    }

    // Apply main filter (popular, comments, members, my-clubs)
    if (filter === 'my-clubs' && isAuthenticated && user) {
      const userClubIds = userMemberships.map(m => m.club?.id || m.clubId);
      filtered = filtered.filter(club => userClubIds.includes(club.id));
    }

    // Sort based on filter
    if (filter === 'popular') {
      // Sort by likes (we'll need to fetch like counts)
      filtered.sort((a, b) => (b.likeCount || 0) - (a.likeCount || 0));
    } else if (filter === 'comments') {
      // Sort by comment count (we'll need to fetch comment counts)
      filtered.sort((a, b) => (b.commentCount || 0) - (a.commentCount || 0));
    } else if (filter === 'members') {
      filtered.sort((a, b) => (b.nombreMembres || 0) - (a.nombreMembres || 0));
    } else {
      // Default: newest
      filtered.sort((a, b) => (b.id || 0) - (a.id || 0));
    }

    setSortedClubs(filtered);
  }, [filter, searchTerm, selectedCategory, allClubs, userMemberships, isAuthenticated, user]);

  if (loading) {
    return (
      <div className="clubs-page">
        <div className="clubs-hero">
          <div className="container-max-content">
            <h1 className="clubs-hero-title">University Clubs</h1>
            <p className="clubs-hero-subtitle">Discover and join student organizations</p>
          </div>
        </div>
        <div className="container-max-content">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading clubs...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="clubs-page">
      {/* Hero Section */}
      <div className="clubs-hero">
        <div className="container-max-content">
          <h1 className="clubs-hero-title">University Clubs</h1>
          <p className="clubs-hero-subtitle">Discover and join student organizations that match your interests</p>
        </div>
      </div>

      {/* Top Bar */}
      <div className="clubs-top-bar">
        <div className="container-max-content">
          <div className="clubs-controls">
            {/* Search */}
            <div className="clubs-search">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search clubs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>

            {/* Filters */}
            <div className="clubs-filters">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="filter-select"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              
              {/* Filter Buttons */}
              <div className="filter-buttons">
                <button
                  className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All
                </button>
                <button
                  className={`filter-btn ${filter === 'popular' ? 'active' : ''}`}
                  onClick={() => setFilter('popular')}
                >
                  Most Popular
                </button>
                <button
                  className={`filter-btn ${filter === 'comments' ? 'active' : ''}`}
                  onClick={() => setFilter('comments')}
                >
                  Most Comments
                </button>
                <button
                  className={`filter-btn ${filter === 'members' ? 'active' : ''}`}
                  onClick={() => setFilter('members')}
                >
                  Most Members
                </button>
                {isAuthenticated && (
                  <button
                    className={`filter-btn ${filter === 'my-clubs' ? 'active' : ''}`}
                    onClick={() => setFilter('my-clubs')}
                  >
                    My Clubs
                  </button>
                )}
              </div>
            </div>

            {/* View Toggle */}
            <div className="view-toggle">
              <button
                className={`view-button ${viewMode === 'grid' ? 'active' : ''}`}
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
              >
                <FaTh />
              </button>
              <button
                className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
                aria-label="List view"
              >
                <FaList />
              </button>
              <button
                className={`view-button ${viewMode === 'feed' ? 'active' : ''}`}
                onClick={() => setViewMode('feed')}
                aria-label="Feed view"
              >
                <FaStream />
              </button>
            </div>

            {/* Create Button */}
            {isAuthenticated && (
              <Link to="/create/club" className="btn btn-primary">
                + Create Club
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="clubs-content">
        <div className="container-max-content">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {sortedClubs.length === 0 ? (
            <div className="empty-state">
              <FaUsers className="empty-icon" />
              <h3>No clubs found</h3>
              <p>Try adjusting your search or filters, or create a new club!</p>
              {isAuthenticated && (
                <Link to="/create/club" className="btn btn-primary">
                  Create Your First Club
                </Link>
              )}
            </div>
          ) : (
            <div className={`clubs-${viewMode}`}>
              {sortedClubs.map((club) => {
                const isMember = userMemberships.some(m => (m.club?.id || m.clubId) === club.id);
                const pendingRequest = pendingRequests.find(r => (r.club?.id || r.clubId) === club.id);
                return (
                  <ClubCard
                    key={club.id}
                    club={club}
                    viewMode={viewMode}
                    onLike={handleLike}
                    onJoin={handleJoinClub}
                    isMember={isMember}
                    isPending={!!pendingRequest}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ClubCard({ club, viewMode, onLike, onJoin, isMember = false, isPending = false }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(club.likeCount || Math.floor(Math.random() * 50));

  const handleLike = async () => {
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    if (onLike) await onLike(club.id);
  };

  const handleJoin = async () => {
    if (isPending || isMember) return; // Don't allow clicking if pending or already member
    if (onJoin) await onJoin(club.id);
  };

  const getJoinButtonText = () => {
    if (isMember) return 'Joined';
    if (isPending) return 'Pending';
    return 'Join Club';
  };

  const getJoinButtonClass = () => {
    if (isMember) return 'btn btn-secondary';
    if (isPending) return 'btn btn-outline';
    return 'btn btn-primary';
  };

  if (viewMode === 'feed') {
    return (
      <div className="club-card-feed">
        <div className="club-feed-left">
          <LikeButton
            initialLiked={isLiked}
            initialCount={likeCount}
            onLike={handleLike}
            vertical={true}
          />
        </div>
        <div className="club-feed-content">
          <Link to={`/clubs/${club.id}`} className="club-feed-link">
            <div className="club-feed-header">
              <img
                src={club.imageUrl || getPlaceholderImage('club', club.id, club.categorie)}
                alt={club.nom}
                className="club-feed-image"
                onError={(e) => {
                  e.target.src = getPlaceholderImage('club', club.id, club.categorie);
                }}
              />
              <div className="club-feed-info">
                <h3 className="club-feed-title">{club.nom}</h3>
                <div className="club-feed-meta">
                  <span className="club-creator">Created by {club.responsable || 'Unknown'}</span>
                  <span className="club-category">{club.categorie || 'General'}</span>
                </div>
              </div>
            </div>
            <p className="club-feed-description">{club.description}</p>
            <div className="club-feed-stats">
              <span className="club-stat">
                <FaUsers /> {club.nombreMembres || 0} members
              </span>
              <span className="club-stat">
                <FaHeart /> {likeCount} likes
              </span>
              <span className="club-stat">
                <FaComment /> {Math.floor(Math.random() * 10)} comments
              </span>
            </div>
          </Link>
          <div className="club-feed-actions">
            <button
              className={getJoinButtonClass()}
              onClick={handleJoin}
              disabled={isPending || isMember}
            >
              {getJoinButtonText()}
            </button>
            <Link to={`/clubs/${club.id}`} className="btn btn-outline">
              View Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (viewMode === 'list') {
    const clubImage = club.imageUrl || getPlaceholderImage('club', club.id, club.categorie);
    return (
      <div className="club-card-list">
        <img
          src={clubImage}
          alt={club.nom}
          className="club-list-image"
          onError={(e) => {
            e.target.src = getPlaceholderImage('club', club.id, club.categorie);
          }}
        />
        <div className="club-list-content">
          <div className="club-list-header">
            <Link to={`/clubs/${club.id}`}>
              <h3 className="club-list-title">{club.nom}</h3>
            </Link>
            {club.categorie && (
              <span className="badge badge-primary">{club.categorie}</span>
            )}
          </div>
          <p className="club-list-description">{club.description}</p>
          <div className="club-list-meta">
            <span className="club-meta-item">
              <FaUsers /> {club.nombreMembres || 0} members
            </span>
            <span className="club-meta-item">
              <FaHeart /> {likeCount} likes
            </span>
            <span className="club-meta-item">
              Created by {club.responsable || 'Unknown'}
            </span>
          </div>
          <div className="club-list-actions">
            <LikeButton
              initialLiked={isLiked}
              initialCount={likeCount}
              onLike={handleLike}
            />
            <button
              className={`btn btn-small ${getJoinButtonClass()}`}
              onClick={handleJoin}
              disabled={isPending || isMember}
            >
              {getJoinButtonText()}
            </button>
            <Link to={`/clubs/${club.id}`} className="btn btn-outline btn-small">
              View Details
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Grid view (default)
  // Use actual imageUrl if available, otherwise use placeholder
  const clubImage = club.imageUrl || getPlaceholderImage('club', club.id, club.categorie);
  
  return (
    <div className="club-card-grid">
      <div className="club-card-image-container">
        <img
          src={clubImage}
          alt={club.nom}
          className="club-card-image"
          onError={(e) => {
            // Fallback to placeholder if image fails to load
            e.target.src = getPlaceholderImage('club', club.id, club.categorie);
          }}
        />
        <div className="club-card-overlay">
          <LikeButton
            initialLiked={isLiked}
            initialCount={likeCount}
            onLike={handleLike}
            size="large"
          />
        </div>
        {club.categorie && (
          <span className="club-card-badge badge badge-primary">{club.categorie}</span>
        )}
      </div>
      <div className="club-card-content">
        <Link to={`/clubs/${club.id}`}>
          <h3 className="club-card-title">{club.nom}</h3>
        </Link>
        <p className="club-card-description">
          {club.description?.substring(0, 100)}
          {club.description?.length > 100 && '...'}
        </p>
        <div className="club-card-stats">
          <span className="club-stat">
            <FaUsers /> {club.nombreMembres || 0}
          </span>
          <span className="club-stat">
            <FaHeart /> {likeCount}
          </span>
        </div>
        <div className="club-card-footer">
          <div className="club-creator-info">
            <img
              src={getAvatarUrl(club.responsable || 'Creator', 32)}
              alt={club.responsable}
              className="club-creator-avatar"
            />
            <span className="club-creator-name">{club.responsable || 'Unknown'}</span>
          </div>
          <div className="club-card-actions">
            <button
              className={`btn btn-small ${getJoinButtonClass()}`}
              onClick={handleJoin}
              disabled={isPending || isMember}
            >
              {getJoinButtonText()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Clubs;
