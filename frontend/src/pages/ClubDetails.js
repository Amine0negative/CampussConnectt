import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import announcementService from '../services/announcementService';
import membershipService from '../services/membershipService';
import clubRequestService from '../services/clubRequestService';
import notificationService from '../services/notificationService';
import LikeButton from '../components/LikeButton';
import CommentSection from '../components/CommentSection';
import { FaUsers, FaHeart, FaCalendar, FaBullhorn, FaMapMarkerAlt, FaEnvelope, FaPhone, FaUser } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './ClubDetails.css';

function ClubDetails() {
  const { id } = useParams();
  const [club, setClub] = useState(null);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [members, setMembers] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isMember, setIsMember] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchClubDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchClubDetails = async () => {
    try {
      setLoading(true);
      const results = await Promise.allSettled([
        clubService.getClubById(id),
        eventService.getEventsByClubId(id),
        announcementService.getAnnouncementsByClubId(id),
      ]);

      // Handle club data (required)
      if (results[0].status === 'fulfilled') {
        const clubData = results[0].value;
        setClub(clubData);
        setLikeCount(clubData.likeCount || Math.floor(Math.random() * 50));
        
        // Check membership and pending request status
        if (isAuthenticated && user) {
          try {
            // Check if user is a member
            const memberships = await membershipService.getUserMemberships(user.id);
            const membership = memberships.find(m => (m.club?.id || m.clubId) === parseInt(id));
            setIsMember(!!membership);
            
            // Check if there's a pending request
            const request = await clubRequestService.getRequestByUserAndClub(user.id, parseInt(id));
            setIsPending(request && request.status === 'PENDING');
          } catch (err) {
            console.error('Error checking membership status:', err);
          }
        }
        
        // Mock members data (replace with actual API call)
        setMembers([
          { id: 1, name: clubData.responsable || 'Creator', avatar: getAvatarUrl(clubData.responsable, 80), role: 'Creator' },
          { id: 2, name: 'John Doe', avatar: getAvatarUrl('John Doe', 80), role: 'Member' },
          { id: 3, name: 'Jane Smith', avatar: getAvatarUrl('Jane Smith', 80), role: 'Member' },
        ]);
      } else {
        console.error('Error fetching club:', results[0].reason);
        toast.error('Failed to load club details');
        return;
      }

      // Handle events data (optional)
      if (results[1].status === 'fulfilled') {
        setEvents(Array.isArray(results[1].value) ? results[1].value : []);
      } else {
        console.warn('Error fetching events:', results[1].reason);
        setEvents([]);
      }

      // Handle announcements data (optional)
      if (results[2].status === 'fulfilled') {
        setAnnouncements(Array.isArray(results[2].value) ? results[2].value : []);
      } else {
        console.warn('Error fetching announcements:', results[2].reason);
        setAnnouncements([]);
      }
    } catch (error) {
      console.error('Error fetching club details:', error);
      toast.error('Failed to load club details');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like clubs');
      navigate('/login');
      return;
    }
    setIsLiked(!isLiked);
    setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    // TODO: Implement like API call
    toast.success(isLiked ? 'Removed like' : 'Liked club!');
  };

  const handleJoin = async () => {
    if (!isAuthenticated || !user) {
      toast.error('Please login to join clubs');
      navigate('/login');
      return;
    }
    
    if (isPending || isMember) {
      return; // Don't allow clicking if pending or already member
    }
    
    try {
      if (!club) {
        toast.error('Club information not available');
        return;
      }

      if (!club.creatorId) {
        toast.error('Club creator information not available');
        return;
      }

      // Create club request
      const request = await clubRequestService.createRequest(user.id, parseInt(id));
      
      // Also create notification for club creator
      await notificationService.createNotification({
        userId: club.creatorId,
        titre: 'Club Join Request',
        message: `${request.id}|${user.id}|${parseInt(id)}|${user.prenom} ${user.nom} wants to join your club "${club.nom}"`,
        type: 'CLUB_INVITE'
      });
      
      setIsPending(true);
      toast.success('Join request sent! The club creator will review your request.');
    } catch (err) {
      console.error('Error sending join request:', err);
      const errorMessage = err.response?.data?.error || err.message || 'Failed to send join request. Please try again.';
      toast.error(errorMessage);
    }
  };

  const getJoinButtonText = () => {
    if (isMember) return 'Joined';
    if (isPending) return 'Pending';
    return 'Join Club';
  };

  const getJoinButtonClass = () => {
    if (isMember) return 'btn btn-large btn-secondary';
    if (isPending) return 'btn btn-large btn-outline';
    return 'btn btn-large btn-primary';
  };

  if (loading) {
    return (
      <div className="club-details-page">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading club details...</p>
        </div>
      </div>
    );
  }

  if (!club) {
    return (
      <div className="club-details-page">
        <div className="error-state">
          <h2>Club not found</h2>
          <Link to="/clubs" className="btn btn-primary">Back to Clubs</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="club-details-page">
      {/* Hero Section */}
      <div className="club-details-hero">
        <img
          src={club.imageUrl || getPlaceholderImage('banner', club.id)}
          alt={club.nom}
          className="club-hero-image"
          onError={(e) => {
            e.target.src = getPlaceholderImage('banner', club.id);
          }}
        />
        <div className="club-hero-overlay">
          <div className="container-max-content">
            <div className="club-hero-content">
              <h1 className="club-hero-title">{club.nom}</h1>
              <p className="club-hero-subtitle">{club.description?.substring(0, 150)}...</p>
              <div className="club-hero-actions">
                <button
                  className={getJoinButtonClass()}
                  onClick={handleJoin}
                  disabled={isPending || isMember}
                >
                  {getJoinButtonText()}
                </button>
                <div className="club-hero-like">
                  <LikeButton
                    initialLiked={isLiked}
                    initialCount={likeCount}
                    onLike={handleLike}
                    size="large"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="club-stats-bar">
        <div className="container-max-content">
          <div className="club-stats">
            <div className="club-stat-item">
              <FaUsers className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{club.nombreMembres || members.length}</div>
                <div className="stat-label">Members</div>
              </div>
            </div>
            <div className="club-stat-item">
              <FaHeart className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{likeCount}</div>
                <div className="stat-label">Likes</div>
              </div>
            </div>
            <div className="club-stat-item">
              <FaCalendar className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{events.length}</div>
                <div className="stat-label">Events</div>
              </div>
            </div>
            <div className="club-stat-item">
              <FaBullhorn className="stat-icon" />
              <div className="stat-content">
                <div className="stat-value">{announcements.length}</div>
                <div className="stat-label">Announcements</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="club-details-content">
        <div className="container-max-content">
          <div className="club-details-layout">
            {/* Main Column */}
            <div className="club-details-main">
              {/* Tabs */}
              <div className="club-tabs">
                <button
                  className={`club-tab ${activeTab === 'overview' ? 'active' : ''}`}
                  onClick={() => setActiveTab('overview')}
                >
                  Overview
                </button>
                <button
                  className={`club-tab ${activeTab === 'announcements' ? 'active' : ''}`}
                  onClick={() => setActiveTab('announcements')}
                >
                  Announcements ({announcements.length})
                </button>
                <button
                  className={`club-tab ${activeTab === 'events' ? 'active' : ''}`}
                  onClick={() => setActiveTab('events')}
                >
                  Events ({events.length})
                </button>
                <button
                  className={`club-tab ${activeTab === 'members' ? 'active' : ''}`}
                  onClick={() => setActiveTab('members')}
                >
                  Members ({members.length})
                </button>
                <button
                  className={`club-tab ${activeTab === 'comments' ? 'active' : ''}`}
                  onClick={() => setActiveTab('comments')}
                >
                  Comments
                </button>
              </div>

              {/* Tab Content */}
              <div className="club-tab-content">
                {activeTab === 'overview' && (
                  <div className="club-overview">
                    <h2 className="section-title">About This Club</h2>
                    <p className="club-description">{club.description}</p>
                    
                    {club.categorie && (
                      <div className="club-category-section">
                        <span className="badge badge-primary">{club.categorie}</span>
                      </div>
                    )}

                    <div className="club-contact-info">
                      <h3 className="contact-title">Contact Information</h3>
                      {club.responsable && (
                        <div className="contact-item">
                          <FaUser className="contact-icon" />
                          <span>{club.responsable}</span>
                        </div>
                      )}
                      {club.email && (
                        <div className="contact-item">
                          <FaEnvelope className="contact-icon" />
                          <a href={`mailto:${club.email}`}>{club.email}</a>
                        </div>
                      )}
                      {club.telephone && (
                        <div className="contact-item">
                          <FaPhone className="contact-icon" />
                          <a href={`tel:${club.telephone}`}>{club.telephone}</a>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'announcements' && (
                  <div className="club-announcements">
                    <div className="announcements-header">
                      <h2 className="section-title">Announcements</h2>
                      {isAuthenticated && isMember && (
                        <Link to="/create/announcement" className="btn btn-primary">
                          + Create Announcement
                        </Link>
                      )}
                    </div>
                    {announcements.length === 0 ? (
                      <div className="empty-state">
                        <p>No announcements yet.</p>
                      </div>
                    ) : (
                      <div className="announcements-list">
                        {announcements.map((announcement) => (
                          <div key={announcement.id} className="announcement-card">
                            <h3 className="announcement-title">{announcement.titre}</h3>
                            <p className="announcement-content">{announcement.contenu}</p>
                            <div className="announcement-meta">
                              <span>{formatDate(announcement.datePublication)}</span>
                              <span>By {announcement.auteur || 'Unknown'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'events' && (
                  <div className="club-events">
                    <div className="events-header">
                      <h2 className="section-title">Upcoming Events</h2>
                      {isAuthenticated && isMember && (
                        <Link to="/create/event" className="btn btn-primary">
                          + Create Event
                        </Link>
                      )}
                    </div>
                    {events.length === 0 ? (
                      <div className="empty-state">
                        <p>No events scheduled yet.</p>
                      </div>
                    ) : (
                      <div className="events-list">
                        {events.map((event) => (
                          <Link key={event.id} to={`/events/${event.id}`} className="event-card-link">
                            <div className="event-card">
                              <div className="event-date">
                                <div className="event-day">{new Date(event.dateDebut).getDate()}</div>
                                <div className="event-month">{new Date(event.dateDebut).toLocaleString('en-US', { month: 'short' })}</div>
                              </div>
                              <div className="event-content">
                                <h3 className="event-title">{event.titre}</h3>
                                <p className="event-description">{event.description?.substring(0, 100)}...</p>
                                <div className="event-meta">
                                  {event.lieu && (
                                    <span className="event-location">
                                      <FaMapMarkerAlt /> {event.lieu}
                                    </span>
                                  )}
                                  <span className="event-time">
                                    <FaCalendar /> {formatDate(event.dateDebut)}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'members' && (
                  <div className="club-members">
                    <h2 className="section-title">Club Members</h2>
                    <div className="members-grid">
                      {members.map((member) => (
                        <div key={member.id} className="member-card">
                          <img src={member.avatar} alt={member.name} className="member-avatar" />
                          <h4 className="member-name">{member.name}</h4>
                          <span className={`member-role ${member.role === 'Creator' ? 'creator' : ''}`}>
                            {member.role}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'comments' && (
                  <div className="club-comments">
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
            <div className="club-details-sidebar">
              <div className="sidebar-card">
                <h3 className="sidebar-title">Club Info</h3>
                <div className="sidebar-info">
                  <div className="info-item">
                    <span className="info-label">Category</span>
                    <span className="info-value">{club.categorie || 'General'}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Created</span>
                    <span className="info-value">{formatDate(club.dateCreation || new Date())}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Creator</span>
                    <span className="info-value">{club.responsable || 'Unknown'}</span>
                  </div>
                </div>
              </div>

              {isAuthenticated && isMember && (
                <div className="sidebar-card">
                  <h3 className="sidebar-title">Quick Actions</h3>
                  <div className="sidebar-actions">
                    <Link to="/create/event" className="btn btn-primary btn-small" style={{ width: '100%', marginBottom: '0.5rem' }}>
                      Create Event
                    </Link>
                    <Link to="/create/announcement" className="btn btn-outline btn-small" style={{ width: '100%' }}>
                      Create Announcement
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ClubDetails;
