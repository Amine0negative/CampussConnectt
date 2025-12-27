import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import userService from '../services/userService';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import announcementService from '../services/announcementService';
import { FaUsers, FaUsersCog, FaCalendar, FaBullhorn, FaTrash, FaEdit, FaCheck, FaTimes, FaShieldAlt } from 'react-icons/fa';
import { getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './AdminDashboard.css';

function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalClubs: 0,
    totalEvents: 0,
    totalAnnouncements: 0,
  });
  const [users, setUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [usersData, clubsData, eventsData, announcementsData] = await Promise.all([
        userService.getAllUsers().catch(() => []),
        clubService.getAllClubs(0, 50).catch(() => []),
        eventService.getAllEvents().catch(() => []),
        announcementService.getAllAnnouncements().catch(() => []),
      ]);

      setUsers(Array.isArray(usersData) ? usersData : []);
      setClubs(Array.isArray(clubsData) ? clubsData.content || clubsData : []);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setAnnouncements(Array.isArray(announcementsData) ? announcementsData : []);

      setStats({
        totalUsers: Array.isArray(usersData) ? usersData.length : 0,
        totalClubs: Array.isArray(clubsData) ? (clubsData.content || clubsData).length : 0,
        totalEvents: Array.isArray(eventsData) ? eventsData.length : 0,
        totalAnnouncements: Array.isArray(announcementsData) ? announcementsData.length : 0,
      });
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      await userService.deleteUser(userId);
      toast.success('User deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const handleDeleteClub = async (clubId) => {
    if (!window.confirm('Are you sure you want to delete this club?')) return;
    
    try {
      await clubService.deleteClub(clubId);
      toast.success('Club deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete club');
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    
    try {
      await eventService.deleteEvent(eventId);
      toast.success('Event deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete event');
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    
    try {
      await announcementService.deleteAnnouncement(announcementId);
      toast.success('Announcement deleted successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to delete announcement');
    }
  };

  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await userService.updateUser(userId, { actif: !currentStatus });
      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'}`);
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  return (
    <div className="admin-dashboard-page">
      {/* Hero Section */}
      <div className="admin-hero">
        <div className="container-max-content">
          <div className="admin-hero-content">
            <div>
              <h1 className="admin-hero-title">Admin Dashboard</h1>
              <p className="admin-hero-subtitle">Manage users, clubs, events, and announcements</p>
            </div>
            <div className="admin-badge">
              <FaShieldAlt /> Administrator
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="admin-stats-section">
        <div className="container-max-content">
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <FaUsers className="stat-card-icon" />
              <div className="stat-card-content">
                <div className="stat-card-value">{stats.totalUsers}</div>
                <div className="stat-card-label">Total Users</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <FaUsersCog className="stat-card-icon" />
              <div className="stat-card-content">
                <div className="stat-card-value">{stats.totalClubs}</div>
                <div className="stat-card-label">Total Clubs</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <FaCalendar className="stat-card-icon" />
              <div className="stat-card-content">
                <div className="stat-card-value">{stats.totalEvents}</div>
                <div className="stat-card-label">Total Events</div>
              </div>
            </div>
            <div className="admin-stat-card">
              <FaBullhorn className="stat-card-icon" />
              <div className="stat-card-content">
                <div className="stat-card-value">{stats.totalAnnouncements}</div>
                <div className="stat-card-label">Announcements</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs-container">
        <div className="container-max-content">
          <div className="admin-tabs">
            <button
              className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button
              className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
              onClick={() => setActiveTab('users')}
            >
              Users ({stats.totalUsers})
            </button>
            <button
              className={`admin-tab ${activeTab === 'clubs' ? 'active' : ''}`}
              onClick={() => setActiveTab('clubs')}
            >
              Clubs ({stats.totalClubs})
            </button>
            <button
              className={`admin-tab ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              Events ({stats.totalEvents})
            </button>
            <button
              className={`admin-tab ${activeTab === 'announcements' ? 'active' : ''}`}
              onClick={() => setActiveTab('announcements')}
            >
              Announcements ({stats.totalAnnouncements})
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="admin-content">
        <div className="container-max-content">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Loading dashboard data...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <OverviewTab stats={stats} />
              )}
              {activeTab === 'users' && (
                <UsersTab
                  users={users}
                  onDelete={handleDeleteUser}
                  onToggleStatus={handleToggleUserStatus}
                />
              )}
              {activeTab === 'clubs' && (
                <ClubsTab
                  clubs={clubs}
                  onDelete={handleDeleteClub}
                />
              )}
              {activeTab === 'events' && (
                <EventsTab
                  events={events}
                  onDelete={handleDeleteEvent}
                />
              )}
              {activeTab === 'announcements' && (
                <AnnouncementsTab
                  announcements={announcements}
                  onDelete={handleDeleteAnnouncement}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function OverviewTab({ stats }) {
  return (
    <div className="admin-tab-content">
      <h2 className="section-title">Dashboard Overview</h2>
      <div className="overview-grid">
        <div className="overview-card">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <p className="admin-note">
              <strong>Note:</strong> As an administrator, you can moderate and manage content, but you cannot create new clubs, events, or announcements. Only students can create content.
            </p>
          </div>
        </div>
        <div className="overview-card">
          <h3>Recent Activity</h3>
          <p className="admin-note">Recent activity will be displayed here once implemented.</p>
        </div>
      </div>
    </div>
  );
}

function UsersTab({ users, onDelete, onToggleStatus }) {
  return (
    <div className="admin-tab-content">
      <h2 className="section-title">User Management</h2>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>University</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr>
                <td colSpan="7" className="empty-table">No users found</td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="table-user-info">
                      <img
                        src={getAvatarUrl(`${user.prenom} ${user.nom}`, 32)}
                        alt={`${user.prenom} ${user.nom}`}
                        className="table-avatar"
                      />
                      <span>{user.prenom} {user.nom}</span>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>{user.university || 'Not specified'}</td>
                  <td>
                    <span className={`role-badge ${user.role === 'ADMIN' ? 'admin' : 'student'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge ${user.actif ? 'active' : 'inactive'}`}>
                      {user.actif ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{formatDate(user.dateInscription)}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="action-button action-button-toggle"
                        onClick={() => onToggleStatus(user.id, user.actif)}
                        title={user.actif ? 'Deactivate' : 'Activate'}
                      >
                        {user.actif ? <FaTimes /> : <FaCheck />}
                      </button>
                      <button
                        className="action-button action-button-delete"
                        onClick={() => onDelete(user.id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ClubsTab({ clubs, onDelete }) {
  return (
    <div className="admin-tab-content">
      <h2 className="section-title">Club Management</h2>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Club Name</th>
              <th>Category</th>
              <th>Responsible</th>
              <th>Members</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clubs.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-table">No clubs found</td>
              </tr>
            ) : (
              clubs.map(club => (
                <tr key={club.id}>
                  <td>
                    <strong>{club.nom}</strong>
                  </td>
                  <td>{club.categorie || 'General'}</td>
                  <td>{club.responsable || 'Unknown'}</td>
                  <td>{club.nombreMembres || 0}</td>
                  <td>{formatDate(club.dateCreation)}</td>
                  <td>
                    <div className="table-actions">
                      <a
                        href={`/clubs/${club.id}`}
                        className="action-button action-button-view"
                        title="View"
                      >
                        <FaEdit />
                      </a>
                      <button
                        className="action-button action-button-delete"
                        onClick={() => onDelete(club.id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EventsTab({ events, onDelete }) {
  return (
    <div className="admin-tab-content">
      <h2 className="section-title">Event Management</h2>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Event Title</th>
              <th>Organizer</th>
              <th>Date</th>
              <th>Location</th>
              <th>Participants</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-table">No events found</td>
              </tr>
            ) : (
              events.map(event => (
                <tr key={event.id}>
                  <td>
                    <strong>{event.titre}</strong>
                  </td>
                  <td>{event.organisateur || 'Unknown'}</td>
                  <td>{formatDate(event.dateDebut)}</td>
                  <td>{event.lieu || 'Not specified'}</td>
                  <td>{event.nombreParticipants || 0}</td>
                  <td>
                    <div className="table-actions">
                      <a
                        href={`/events/${event.id}`}
                        className="action-button action-button-view"
                        title="View"
                      >
                        <FaEdit />
                      </a>
                      <button
                        className="action-button action-button-delete"
                        onClick={() => onDelete(event.id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnnouncementsTab({ announcements, onDelete }) {
  return (
    <div className="admin-tab-content">
      <h2 className="section-title">Announcement Management</h2>
      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Club</th>
              <th>Published</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {announcements.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-table">No announcements found</td>
              </tr>
            ) : (
              announcements.map(announcement => (
                <tr key={announcement.id}>
                  <td>
                    <strong>{announcement.titre}</strong>
                  </td>
                  <td>{announcement.auteur || 'Unknown'}</td>
                  <td>{announcement.club?.nom || 'N/A'}</td>
                  <td>{formatDate(announcement.datePublication)}</td>
                  <td>
                    <span className={`status-badge ${announcement.active ? 'active' : 'inactive'}`}>
                      {announcement.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="action-button action-button-delete"
                        onClick={() => onDelete(announcement.id)}
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;
