import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import mapService from '../services/mapService';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import announcementService from '../services/announcementService';
import { FaMapMarkerAlt, FaUsers, FaCalendar, FaFilter, FaList, FaMap, FaUniversity, FaLock, FaBullhorn } from 'react-icons/fa';
import { getAvatarUrl } from '../utils/imageUtils';
import { formatDateTime } from '../utils/dateUtils';
import { UNIVERSITIES } from '../utils/constants';
import toast from 'react-hot-toast';
import './MeetUp.css';

// Fix for default marker icons in Leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom icons
const createCustomIcon = (color, iconUrl = null) => {
  if (iconUrl) {
    return new Icon({
      iconUrl: iconUrl,
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -40],
    });
  }
  return new Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
  });
};

const userLocationIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const eventIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const clubIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-gold.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const announcementIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// Component to handle map center updates
function MapCenter({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

const defaultCenter = [40.7128, -74.0060]; // New York (lat, lng format for Leaflet)

function MeetUp() {
  const [viewMode, setViewMode] = useState('map'); // map or list
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [zoom, setZoom] = useState(12);
  const [students, setStudents] = useState([]);
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [filters, setFilters] = useState({
    showStudents: true,
    showEvents: true,
    showClubs: false,
    showAnnouncements: false,
    university: '',
    distance: 10,
  });
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchMapData();
      getUserLocation();
    }
  }, [isAuthenticated, filters]);

  // Listen for location settings updates
  useEffect(() => {
    const handleLocationSettingsUpdate = () => {
      fetchMapData();
    };
    
    window.addEventListener('locationSettingsUpdated', handleLocationSettingsUpdate);
    return () => {
      window.removeEventListener('locationSettingsUpdated', handleLocationSettingsUpdate);
    };
  }, [filters]); // Include filters in dependency to ensure fresh data

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [position.coords.latitude, position.coords.longitude];
          setUserLocation(location);
          setMapCenter(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Could not get your location. Using default location.');
        }
      );
    }
  };

  // Add approximate offset for privacy (adds ~1km random offset)
  const addApproximateOffset = (location) => {
    if (!location || !Array.isArray(location) || location.length < 2) return location;
    
    // 1 degree of latitude ≈ 111 km
    // So 0.009 degrees ≈ 1 km
    const offsetRange = 0.009; // ~1km
    const latOffset = (Math.random() - 0.5) * 2 * offsetRange;
    const lngOffset = (Math.random() - 0.5) * 2 * offsetRange;
    
    return [location[0] + latOffset, location[1] + lngOffset];
  };

  // Check if student should be shown based on privacy settings
  const shouldShowStudent = (student) => {
    // Must have location sharing enabled
    if (!student.locationSharing) return false;
    
    // Must have a valid location
    if (!student.location || !Array.isArray(student.location) || student.location.length < 2) {
      return false;
    }
    
    // Check visibility settings
    if (student.locationVisibility === 'PRIVATE') return false;
    
    if (student.locationVisibility === 'UNIVERSITY_ONLY') {
      // Only show if current user is from same university
      if (!user?.university || student.university !== user.university) {
        return false;
      }
    }
    
    // Apply privacy level (approximate adds offset)
    if (student.locationPrivacyLevel === 'APPROXIMATE') {
      student.location = addApproximateOffset(student.location);
    }
    
    return true;
  };

  const fetchMapData = async () => {
    setLoading(true);
    try {
      // Fetch students, events, clubs, and announcements with location data
      const [studentsData, eventsData, clubsData, announcementsData] = await Promise.all([
        mapService.getUserLocations(filters).catch(() => []),
        mapService.getEventLocations(filters).catch(() => []),
        mapService.getClubLocations(filters).catch(() => []),
        announcementService.getActiveAnnouncements().catch(() => []).then(data => Array.isArray(data) ? data : []),
      ]);

      // Filter students based on privacy settings
      let filteredStudents = Array.isArray(studentsData) ? studentsData : [];
      filteredStudents = filteredStudents.filter(shouldShowStudent);
      
      // Apply university filter if selected
      if (filters.university) {
        filteredStudents = filteredStudents.filter(
          student => student.university === filters.university
        );
      }

      setStudents(filteredStudents);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setClubs(Array.isArray(clubsData) ? clubsData : []);

      // Process announcements: get locations from associated events/clubs
      let announcementsWithLocations = [];
      if (Array.isArray(announcementsData)) {
        // Get all events and clubs with locations for lookup
        const eventsMap = new Map();
        const clubsMap = new Map();
        
        (Array.isArray(eventsData) ? eventsData : []).forEach(event => {
          if (event.location && Array.isArray(event.location)) {
            eventsMap.set(event.id, event);
          }
        });
        
        (Array.isArray(clubsData) ? clubsData : []).forEach(club => {
          if (club.location && Array.isArray(club.location)) {
            clubsMap.set(club.id, club);
          }
        });

        // Find announcements linked to events/clubs with locations
        announcementsData.forEach(announcement => {
          let location = null;
          
          // Check if announcement is linked to an event with location
          if (announcement.eventId && eventsMap.has(announcement.eventId)) {
            location = eventsMap.get(announcement.eventId).location;
          }
          // Check if announcement is linked to a club with location
          else if (announcement.club?.id && clubsMap.has(announcement.club.id)) {
            location = clubsMap.get(announcement.club.id).location;
          }
          // Check if announcement has direct location (if backend supports it)
          else if (announcement.location && Array.isArray(announcement.location)) {
            location = announcement.location;
          }

          if (location) {
            announcementsWithLocations.push({
              ...announcement,
              location: location,
            });
          }
        });
      }
      
      setAnnouncements(announcementsWithLocations);

      // Mock data for demonstration if no data (with privacy settings)
      if (students.length === 0 && events.length === 0 && !isAuthenticated) {
        const mockStudents = [
          {
            id: 1,
            name: 'John Doe',
            university: 'Harvard University',
            location: [40.7128, -74.0060],
            avatar: getAvatarUrl('John Doe', 40),
            locationSharing: true,
            locationVisibility: 'PUBLIC',
            locationPrivacyLevel: 'EXACT',
          },
          {
            id: 2,
            name: 'Jane Smith',
            university: 'MIT',
            location: [40.7580, -73.9855],
            avatar: getAvatarUrl('Jane Smith', 40),
            locationSharing: true,
            locationVisibility: 'UNIVERSITY_ONLY',
            locationPrivacyLevel: 'APPROXIMATE',
          },
        ];
        setStudents(mockStudents.filter(shouldShowStudent));
        setEvents([
          {
            id: 1,
            titre: 'Tech Meetup',
            dateDebut: new Date().toISOString(),
            lieu: 'Central Park',
            location: [40.7829, -73.9654],
          },
        ]);
      }
    } catch (error) {
      console.error('Error fetching map data:', error);
      toast.error('Failed to load map data');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleMarkerClick = (item, type) => {
    setSelectedMarker({ ...item, type });
  };

  return (
    <div className="meetup-page">
      {/* Hero Section */}
      <div className="meetup-hero">
        <div className="container-max-content">
          <h1 className="meetup-hero-title">Meet Up</h1>
          <p className="meetup-hero-subtitle">Find students, events, and clubs near you</p>
        </div>
      </div>

      {/* Top Bar */}
      <div className="meetup-top-bar">
        <div className="container-max-content">
          <div className="meetup-controls">
            {/* View Toggle */}
            <div className="view-toggle">
              <button
                className={`view-button ${viewMode === 'map' ? 'active' : ''}`}
                onClick={() => setViewMode('map')}
              >
                <FaMap /> Map
              </button>
              <button
                className={`view-button ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                <FaList /> List
              </button>
            </div>

            {/* Filters */}
            <div className="meetup-filters">
              <div className="filter-group">
                <label className="filter-label">
                  <input
                    type="checkbox"
                    checked={filters.showStudents}
                    onChange={(e) => handleFilterChange('showStudents', e.target.checked)}
                  />
                  <span>Students</span>
                </label>
                <label className="filter-label">
                  <input
                    type="checkbox"
                    checked={filters.showEvents}
                    onChange={(e) => handleFilterChange('showEvents', e.target.checked)}
                  />
                  <span>Events</span>
                </label>
                <label className="filter-label">
                  <input
                    type="checkbox"
                    checked={filters.showClubs}
                    onChange={(e) => handleFilterChange('showClubs', e.target.checked)}
                  />
                  <span>Clubs</span>
                </label>
                <label className="filter-label">
                  <input
                    type="checkbox"
                    checked={filters.showAnnouncements}
                    onChange={(e) => handleFilterChange('showAnnouncements', e.target.checked)}
                  />
                  <span>Announcements</span>
                </label>
              </div>

              <select
                className="filter-select"
                value={filters.university}
                onChange={(e) => handleFilterChange('university', e.target.value)}
              >
                <option value="">All Universities</option>
                {UNIVERSITIES.map(uni => (
                  <option key={uni} value={uni}>{uni}</option>
                ))}
              </select>

              <select
                className="filter-select"
                value={filters.distance}
                onChange={(e) => handleFilterChange('distance', parseInt(e.target.value))}
              >
                <option value="5">5 km</option>
                <option value="10">10 km</option>
                <option value="25">25 km</option>
                <option value="50">50 km</option>
                <option value="100">100 km</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="meetup-content">
        <div className="container-max-content">
          {viewMode === 'map' ? (
            <div className="meetup-map-container">
              {loading ? (
                <div className="loading-state">
                  <div className="loading-spinner"></div>
                  <p>Loading map...</p>
                </div>
              ) : (
                <MapContainer
                  center={mapCenter}
                  zoom={zoom}
                  style={{ height: '600px', width: '100%' }}
                  scrollWheelZoom={true}
                >
                  <MapCenter center={mapCenter} zoom={zoom} />
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />

                  {/* User Location */}
                  {userLocation && (
                    <Marker position={userLocation} icon={userLocationIcon}>
                      <Popup>
                        <strong>Your Location</strong>
                      </Popup>
                    </Marker>
                  )}

                  {/* Student Markers */}
                  {filters.showStudents && students.map((student) => (
                    <Marker
                      key={`student-${student.id}`}
                      position={student.location}
                      icon={createCustomIcon('blue', student.avatar)}
                      eventHandlers={{
                        click: () => handleMarkerClick(student, 'student'),
                      }}
                    >
                      <Popup>
                        <div className="map-popup">
                          <img src={student.avatar} alt={student.name} className="popup-avatar" />
                          <h3>{student.name}</h3>
                          {student.university && (
                            <p><FaUniversity /> {student.university}</p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Event Markers */}
                  {filters.showEvents && events.map((event) => (
                    <Marker
                      key={`event-${event.id}`}
                      position={event.location}
                      icon={eventIcon}
                      eventHandlers={{
                        click: () => handleMarkerClick(event, 'event'),
                      }}
                    >
                      <Popup>
                        <div className="map-popup">
                          <h3>{event.titre}</h3>
                          <p><FaCalendar /> {formatDateTime(event.dateDebut)}</p>
                          {event.lieu && (
                            <p><FaMapMarkerAlt /> {event.lieu}</p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Club Markers */}
                  {filters.showClubs && clubs.map((club) => (
                    <Marker
                      key={`club-${club.id}`}
                      position={club.location}
                      icon={clubIcon}
                      eventHandlers={{
                        click: () => handleMarkerClick(club, 'club'),
                      }}
                    >
                      <Popup>
                        <div className="map-popup">
                          <h3>{club.nom}</h3>
                          <p>{club.description?.substring(0, 100)}...</p>
                        </div>
                      </Popup>
                    </Marker>
                  ))}

                  {/* Announcement Markers */}
                  {filters.showAnnouncements && announcements.map((announcement) => (
                    <Marker
                      key={`announcement-${announcement.id}`}
                      position={announcement.location}
                      icon={announcementIcon}
                      eventHandlers={{
                        click: () => handleMarkerClick(announcement, 'announcement'),
                      }}
                    >
                      <Popup>
                        <div className="map-popup">
                          <h3>{announcement.titre}</h3>
                          <p>{announcement.contenu?.substring(0, 100)}...</p>
                          {announcement.auteur && (
                            <p><FaBullhorn /> By {announcement.auteur}</p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              )}
            </div>
          ) : (
            <div className="meetup-list-view">
              <div className="list-section">
                {filters.showStudents && (
                  <div className="list-group">
                    <h3 className="list-group-title">
                      <FaUsers /> Students ({students.length})
                    </h3>
                    {students.length === 0 ? (
                      <p className="empty-list">No students found in this area</p>
                    ) : (
                      <div className="list-items">
                        {students.map(student => (
                          <div key={student.id} className="list-item">
                            <img src={student.avatar} alt={student.name} className="list-item-avatar" />
                            <div className="list-item-info">
                              <h4>{student.name}</h4>
                              {student.university && (
                                <p><FaUniversity /> {student.university}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {filters.showEvents && (
                  <div className="list-group">
                    <h3 className="list-group-title">
                      <FaCalendar /> Events ({events.length})
                    </h3>
                    {events.length === 0 ? (
                      <p className="empty-list">No events found in this area</p>
                    ) : (
                      <div className="list-items">
                        {events.map(event => (
                          <div key={event.id} className="list-item">
                            <div className="list-item-info">
                              <h4>{event.titre}</h4>
                              <p><FaCalendar /> {formatDateTime(event.dateDebut)}</p>
                              {event.lieu && (
                                <p><FaMapMarkerAlt /> {event.lieu}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {filters.showClubs && (
                  <div className="list-group">
                    <h3 className="list-group-title">
                      <FaUsers /> Clubs ({clubs.length})
                    </h3>
                    {clubs.length === 0 ? (
                      <p className="empty-list">No clubs found in this area</p>
                    ) : (
                      <div className="list-items">
                        {clubs.map(club => (
                          <div key={club.id} className="list-item">
                            <div className="list-item-info">
                              <h4>{club.nom}</h4>
                              <p>{club.description?.substring(0, 100)}...</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {filters.showAnnouncements && (
                  <div className="list-group">
                    <h3 className="list-group-title">
                      <FaBullhorn /> Announcements ({announcements.length})
                    </h3>
                    {announcements.length === 0 ? (
                      <p className="empty-list">No announcements found in this area</p>
                    ) : (
                      <div className="list-items">
                        {announcements.map(announcement => (
                          <div key={announcement.id} className="list-item">
                            <div className="list-item-info">
                              <h4>{announcement.titre}</h4>
                              <p>{announcement.contenu?.substring(0, 100)}...</p>
                              {announcement.auteur && (
                                <p>By {announcement.auteur}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Privacy Notice */}
          {isAuthenticated && (
            <div className="privacy-notice">
              <div className="privacy-notice-content">
                <FaLock className="privacy-icon" />
                <div>
                  <h4>Privacy & Location Sharing</h4>
                  <p>Your location is only shared if you've enabled location sharing in your profile settings. You can control your privacy at any time.</p>
                  <a href="/profile?tab=map-settings" className="privacy-link">Manage Location Settings</a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MeetUp;
