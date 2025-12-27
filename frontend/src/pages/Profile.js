import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useUser } from '../context/UserContext';
import userService from '../services/userService';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import { FaEdit, FaMapMarkerAlt, FaUniversity, FaUsers, FaCalendar, FaCog, FaBell, FaSave, FaTimes } from 'react-icons/fa';
import { getAvatarUrl, createImagePreview, validateImageFile } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import { UNIVERSITIES, LOCATION_PRIVACY_LEVELS, LOCATION_VISIBILITY } from '../utils/constants';
import toast from 'react-hot-toast';
import './Profile.css';

// Custom event for location settings updates
const LOCATION_SETTINGS_UPDATED_EVENT = 'locationSettingsUpdated';

function Profile() {
  const { user: authUser, updateUser } = useAuth();
  const { currentUser, updateUserData } = useUser();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [myClubs, setMyClubs] = useState([]);
  const [myEvents, setMyEvents] = useState([]);
  const [myAnnouncements, setMyAnnouncements] = useState([]);

  useEffect(() => {
    if (authUser) {
      fetchUserContent();
    }
  }, [authUser]);

  const fetchUserContent = async () => {
    try {
      // TODO: Implement API calls to get user's clubs, events, announcements
      // For now, using mock data
      setMyClubs([]);
      setMyEvents([]);
      setMyAnnouncements([]);
    } catch (error) {
      console.error('Error fetching user content:', error);
    }
  };

  const user = currentUser || authUser;

  return (
    <div className="profile-page">
      {/* Profile Header */}
      <div className="profile-header">
        <div className="container-max-content">
          <div className="profile-header-content">
            <div className="profile-avatar-section">
              <div className="profile-avatar-container">
                <img
                  src={user?.avatar || getAvatarUrl(`${user?.prenom} ${user?.nom}`, 150)}
                  alt={`${user?.prenom} ${user?.nom}`}
                  className="profile-avatar"
                />
                <button className="profile-avatar-edit" title="Change profile picture">
                  <FaEdit />
                </button>
              </div>
              <div className="profile-info">
                <h1 className="profile-name">
                  {user?.prenom} {user?.nom}
                </h1>
                <div className="profile-badges">
                  {user?.university && (
                    <span className="profile-badge">
                      <FaUniversity /> {user.university}
                    </span>
                  )}
                  {user?.locationSharing && (
                    <span className="profile-badge">
                      <FaMapMarkerAlt /> Location Shared
                    </span>
                  )}
                </div>
                <div className="profile-stats">
                  <div className="profile-stat">
                    <FaUsers className="stat-icon" />
                    <span className="stat-value">{myClubs.length}</span>
                    <span className="stat-label">Clubs</span>
                  </div>
                  <div className="profile-stat">
                    <FaCalendar className="stat-icon" />
                    <span className="stat-value">{myEvents.length}</span>
                    <span className="stat-label">Events</span>
                  </div>
                  <div className="profile-stat">
                    <span className="stat-value">{formatDate(user?.dateInscription)}</span>
                    <span className="stat-label">Joined</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="profile-tabs-container">
        <div className="container-max-content">
          <div className="profile-tabs">
            <button
              className={`profile-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => setActiveTab('profile')}
            >
              Profile
            </button>
            <button
              className={`profile-tab ${activeTab === 'clubs' ? 'active' : ''}`}
              onClick={() => setActiveTab('clubs')}
            >
              My Clubs ({myClubs.length})
            </button>
            <button
              className={`profile-tab ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              My Events ({myEvents.length})
            </button>
            <button
              className={`profile-tab ${activeTab === 'announcements' ? 'active' : ''}`}
              onClick={() => setActiveTab('announcements')}
            >
              My Announcements ({myAnnouncements.length})
            </button>
            <button
              className={`profile-tab ${activeTab === 'map-settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('map-settings')}
            >
              Map Settings
            </button>
            <button
              className={`profile-tab ${activeTab === 'settings' ? 'active' : ''}`}
              onClick={() => setActiveTab('settings')}
            >
              <FaCog /> Settings
            </button>
            <button
              className={`profile-tab ${activeTab === 'notifications' ? 'active' : ''}`}
              onClick={() => setActiveTab('notifications')}
            >
              <FaBell /> Notifications
            </button>
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="profile-content">
        <div className="container-max-content">
          {activeTab === 'profile' && (
            <ProfileTab user={user} updateUserData={updateUserData} loading={loading} setLoading={setLoading} />
          )}
          {activeTab === 'clubs' && (
            <MyClubsTab clubs={myClubs} />
          )}
          {activeTab === 'events' && (
            <MyEventsTab events={myEvents} />
          )}
          {activeTab === 'announcements' && (
            <MyAnnouncementsTab announcements={myAnnouncements} />
          )}
          {activeTab === 'map-settings' && (
            <MapSettingsTab user={user} updateUserData={updateUserData} />
          )}
          {activeTab === 'settings' && (
            <SettingsTab user={user} updateUserData={updateUserData} />
          )}
          {activeTab === 'notifications' && (
            <NotificationsTab />
          )}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ user, updateUserData, loading, setLoading }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    prenom: user?.prenom || '',
    nom: user?.nom || '',
    email: user?.email || '',
    telephone: user?.telephone || '',
    university: user?.university || '',
    bio: user?.bio || '',
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState(user?.avatar || null);
  const fileInputRef = useRef(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        return;
      }
      
      setProfilePicture(file);
      try {
        const preview = await createImagePreview(file);
        setProfilePicturePreview(preview);
      } catch (error) {
        toast.error('Failed to load image preview');
      }
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const updatedData = {
        ...formData,
        avatar: profilePicturePreview,
      };
      await updateUserData(user.id, updatedData);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
      // Refresh user data to reflect changes
      window.location.reload(); // Simple refresh - could be improved with context update
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      prenom: user?.prenom || '',
      nom: user?.nom || '',
      email: user?.email || '',
      telephone: user?.telephone || '',
      university: user?.university || '',
      bio: user?.bio || '',
    });
    setProfilePicture(null);
    setProfilePicturePreview(user?.avatar || null);
    setIsEditing(false);
  };

  return (
    <div className="profile-tab-content">
      <div className="profile-tab-header">
        <h2 className="section-title">Profile Information</h2>
        {!isEditing && (
          <button className="btn btn-outline" onClick={() => setIsEditing(true)}>
            <FaEdit /> Edit Profile
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="profile-edit-form">
          <div className="form-group">
            <label className="form-label">Profile Picture</label>
            <div className="profile-picture-upload-container">
              <div className="profile-picture-preview-large">
                <img src={profilePicturePreview || getAvatarUrl(`${formData.prenom} ${formData.nom}`, 150)} alt="Profile" />
                <button
                  type="button"
                  className="change-picture-button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Change Picture
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input
                type="text"
                name="prenom"
                className="form-input"
                value={formData.prenom}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input
                type="text"
                name="nom"
                className="form-input"
                value={formData.nom}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              className="form-input"
              value={formData.email}
              onChange={handleChange}
              disabled
            />
            <p className="form-hint">Email cannot be changed</p>
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <input
              type="tel"
              name="telephone"
              className="form-input"
              value={formData.telephone}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label className="form-label">University (Optional)</label>
            <select
              name="university"
              className="form-input form-select"
              value={formData.university}
              onChange={handleChange}
            >
              <option value="">Select university</option>
              {UNIVERSITIES.map(uni => (
                <option key={uni} value={uni}>{uni}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              name="bio"
              className="form-input form-textarea"
              value={formData.bio}
              onChange={handleChange}
              rows="4"
              placeholder="Tell us about yourself..."
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={loading}
            >
              <FaTimes /> Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={loading}
            >
              <FaSave /> {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      ) : (
        <div className="profile-view">
          <div className="profile-view-section">
            <h3 className="profile-view-title">Personal Information</h3>
            <div className="profile-view-grid">
              <div className="profile-view-item">
                <span className="profile-view-label">First Name</span>
                <span className="profile-view-value">{user?.prenom || 'Not set'}</span>
              </div>
              <div className="profile-view-item">
                <span className="profile-view-label">Last Name</span>
                <span className="profile-view-value">{user?.nom || 'Not set'}</span>
              </div>
              <div className="profile-view-item">
                <span className="profile-view-label">Email</span>
                <span className="profile-view-value">{user?.email || 'Not set'}</span>
              </div>
              <div className="profile-view-item">
                <span className="profile-view-label">Phone</span>
                <span className="profile-view-value">{user?.telephone || 'Not set'}</span>
              </div>
              <div className="profile-view-item">
                <span className="profile-view-label">University</span>
                <span className="profile-view-value">{user?.university || 'Not specified'}</span>
              </div>
              <div className="profile-view-item">
                <span className="profile-view-label">Member Since</span>
                <span className="profile-view-value">{formatDate(user?.dateInscription)}</span>
              </div>
            </div>
          </div>

          {user?.bio && (
            <div className="profile-view-section">
              <h3 className="profile-view-title">Bio</h3>
              <p className="profile-view-bio">{user.bio}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MyClubsTab({ clubs }) {
  return (
    <div className="profile-tab-content">
      <h2 className="section-title">My Clubs</h2>
      {clubs.length === 0 ? (
        <div className="empty-state">
          <p>You haven't joined any clubs yet.</p>
          <a href="/clubs" className="btn btn-primary">Browse Clubs</a>
        </div>
      ) : (
        <div className="clubs-grid">
          {clubs.map(club => (
            <div key={club.id} className="club-card">
              <img src={club.imageUrl || `https://picsum.photos/400/300?random=${club.id}`} alt={club.nom} />
              <h3>{club.nom}</h3>
              <p>{club.description?.substring(0, 100)}...</p>
              <a href={`/clubs/${club.id}`} className="btn btn-outline btn-small">View Club</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MyEventsTab({ events }) {
  return (
    <div className="profile-tab-content">
      <h2 className="section-title">My Events</h2>
      {events.length === 0 ? (
        <div className="empty-state">
          <p>You haven't registered for any events yet.</p>
          <a href="/events" className="btn btn-primary">Browse Events</a>
        </div>
      ) : (
        <div className="events-list">
          {events.map(event => (
            <div key={event.id} className="event-item">
              <div className="event-date-badge">
                <span className="event-day">{new Date(event.dateDebut).getDate()}</span>
                <span className="event-month">{new Date(event.dateDebut).toLocaleString('en-US', { month: 'short' })}</span>
              </div>
              <div className="event-info">
                <h3>{event.titre}</h3>
                <p>{event.description?.substring(0, 150)}...</p>
                <div className="event-meta">
                  <span><FaMapMarkerAlt /> {event.lieu}</span>
                  <span><FaCalendar /> {formatDate(event.dateDebut)}</span>
                </div>
              </div>
              <a href={`/events/${event.id}`} className="btn btn-outline btn-small">View Event</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MyAnnouncementsTab({ announcements }) {
  return (
    <div className="profile-tab-content">
      <h2 className="section-title">My Announcements</h2>
      {announcements.length === 0 ? (
        <div className="empty-state">
          <p>You haven't created any announcements yet.</p>
          <a href="/create/announcement" className="btn btn-primary">Create Announcement</a>
        </div>
      ) : (
        <div className="announcements-list">
          {announcements.map(announcement => (
            <div key={announcement.id} className="announcement-item">
              <h3>{announcement.titre}</h3>
              <p>{announcement.contenu?.substring(0, 200)}...</p>
              <span className="announcement-date">{formatDate(announcement.datePublication)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MapSettingsTab({ user, updateUserData }) {
  const [settings, setSettings] = useState({
    locationSharing: user?.locationSharing || false,
    privacyLevel: user?.locationPrivacyLevel || 'APPROXIMATE',
    visibility: user?.locationVisibility || 'UNIVERSITY_ONLY',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSave = async () => {
    try {
      await updateUserData(user.id, {
        locationSharing: settings.locationSharing,
        locationPrivacyLevel: settings.privacyLevel,
        locationVisibility: settings.visibility,
      });
      toast.success('Map settings updated!');
      // Notify map page to refresh data
      window.dispatchEvent(new CustomEvent('locationSettingsUpdated'));
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  return (
    <div className="profile-tab-content">
      <h2 className="section-title">Map & Location Settings</h2>
      <div className="map-settings-form">
        <div className="form-group form-group-checkbox">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="locationSharing"
              checked={settings.locationSharing}
              onChange={handleChange}
            />
            <span>Enable Location Sharing</span>
          </label>
          <p className="checkbox-hint">Allow others to see your location on the map</p>
        </div>

        {settings.locationSharing && (
          <>
            <div className="form-group">
              <label className="form-label">Privacy Level</label>
              <select
                name="privacyLevel"
                className="form-input form-select"
                value={settings.privacyLevel}
                onChange={handleChange}
              >
                {Object.entries(LOCATION_PRIVACY_LEVELS).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
              <p className="form-hint">
                {settings.privacyLevel === 'EXACT' && 'Your exact location will be shown'}
                {settings.privacyLevel === 'APPROXIMATE' && 'An approximate location will be shown (within ~1km)'}
                {settings.privacyLevel === 'NONE' && 'Location sharing is disabled'}
              </p>
            </div>

            <div className="form-group">
              <label className="form-label">Visibility</label>
              <select
                name="visibility"
                className="form-input form-select"
                value={settings.visibility}
                onChange={handleChange}
              >
                {Object.entries(LOCATION_VISIBILITY).map(([key, value]) => (
                  <option key={key} value={key}>{value}</option>
                ))}
              </select>
              <p className="form-hint">
                {settings.visibility === 'PUBLIC' && 'Everyone can see your location'}
                {settings.visibility === 'UNIVERSITY_ONLY' && 'Only students from your university can see your location'}
                {settings.visibility === 'PRIVATE' && 'Only you can see your location'}
              </p>
            </div>
          </>
        )}

        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <FaSave /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsTab({ user, updateUserData }) {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    eventReminders: true,
    announcementAlerts: true,
  });

  const handleChange = (e) => {
    const { name, checked } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleSave = async () => {
    try {
      await updateUserData(user.id, settings);
      toast.success('Settings saved!');
    } catch (error) {
      toast.error('Failed to save settings');
    }
  };

  return (
    <div className="profile-tab-content">
      <h2 className="section-title">Account Settings</h2>
      <div className="settings-form">
        <div className="form-group form-group-checkbox">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="emailNotifications"
              checked={settings.emailNotifications}
              onChange={handleChange}
            />
            <span>Email Notifications</span>
          </label>
        </div>
        <div className="form-group form-group-checkbox">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="pushNotifications"
              checked={settings.pushNotifications}
              onChange={handleChange}
            />
            <span>Push Notifications</span>
          </label>
        </div>
        <div className="form-group form-group-checkbox">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="eventReminders"
              checked={settings.eventReminders}
              onChange={handleChange}
            />
            <span>Event Reminders</span>
          </label>
        </div>
        <div className="form-group form-group-checkbox">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="announcementAlerts"
              checked={settings.announcementAlerts}
              onChange={handleChange}
            />
            <span>Announcement Alerts</span>
          </label>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSave}>
            <FaSave /> Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}

function NotificationsTab() {
  return (
    <div className="profile-tab-content">
      <h2 className="section-title">Notifications</h2>
      <p>Notifications page content - See Notifications page for full implementation</p>
      <a href="/notifications" className="btn btn-primary">View All Notifications</a>
    </div>
  );
}

export default Profile;
