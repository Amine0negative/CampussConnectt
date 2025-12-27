import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import eventService from '../services/eventService';
import clubService from '../services/clubService';
import { FaUpload, FaTimes, FaMapMarkerAlt } from 'react-icons/fa';
import { validateRequired, validateMinLength } from '../utils/validation';
import { createImagePreview, validateImageFile } from '../utils/imageUtils';
import { geocodeAddress, reverseGeocode } from '../utils/geocoding';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import './CreateEvent.css';

// Fix for default marker icons in Leaflet
import L from 'leaflet';
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Component to handle map clicks
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click: (e) => {
      onMapClick([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
}

function CreateEvent() {
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    dateDebut: '',
    dateFin: '',
    lieu: '',
    clubId: '',
    organisateur: '',
    capaciteMax: '',
  });
  const [clubs, setClubs] = useState([]);
  const [eventImage, setEventImage] = useState(null);
  const [eventImagePreview, setEventImagePreview] = useState(null);
  const [selectedCoordinates, setSelectedCoordinates] = useState(null); // [lat, lng]
  const [mapCenter, setMapCenter] = useState([34.0522, -118.2437]); // Default: Los Angeles
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchClubs();
    if (user) {
      setFormData(prev => ({
        ...prev,
        organisateur: `${user.prenom || ''} ${user.nom || ''}`.trim() || user.email,
      }));
    }
  }, [user]);

  // Get user's location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userLocation = [position.coords.latitude, position.coords.longitude];
          setMapCenter(userLocation);
        },
        (error) => {
          console.log('Could not get user location, using default');
        }
      );
    }
  }, []);

  // Handle map click to select location
  const handleMapClick = async (coordinates) => {
    setSelectedCoordinates(coordinates);
    setMapCenter(coordinates);
    
    // Reverse geocode to get address
    try {
      const address = await reverseGeocode(coordinates[0], coordinates[1]);
      if (address) {
        setFormData(prev => ({
          ...prev,
          lieu: address,
        }));
        toast.success('Location selected!', { duration: 2000 });
      } else {
        toast.success('Location selected!', { duration: 2000 });
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      toast.success('Location selected!', { duration: 2000 });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const validation = validateImageFile(file);
      if (!validation.valid) {
        toast.error(validation.error);
        return;
      }
      
      setEventImage(file);
      try {
        const preview = await createImagePreview(file);
        setEventImagePreview(preview);
      } catch (error) {
        toast.error('Failed to load image preview');
      }
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileChange({ target: { files: [file] } });
    }
  };

  const removeImage = () => {
    setEventImage(null);
    setEventImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(formData.titre)) {
      newErrors.titre = 'Event title is required';
    } else if (!validateMinLength(formData.titre, 3)) {
      newErrors.titre = 'Event title must be at least 3 characters';
    }

    if (!validateRequired(formData.description)) {
      newErrors.description = 'Description is required';
    } else if (!validateMinLength(formData.description, 20)) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    if (!validateRequired(formData.dateDebut)) {
      newErrors.dateDebut = 'Start date is required';
    } else {
      const startDate = new Date(formData.dateDebut);
      if (startDate < new Date()) {
        newErrors.dateDebut = 'Start date must be in the future';
      }
    }

    if (formData.dateFin && formData.dateDebut) {
      const startDate = new Date(formData.dateDebut);
      const endDate = new Date(formData.dateFin);
      if (endDate <= startDate) {
        newErrors.dateFin = 'End date must be after start date';
      }
    }

    if (!validateRequired(formData.lieu)) {
      newErrors.lieu = 'Location is required';
    }

    if (!validateRequired(formData.organisateur)) {
      newErrors.organisateur = 'Organizer is required';
    }

    if (formData.capaciteMax && parseInt(formData.capaciteMax) < 1) {
      newErrors.capaciteMax = 'Capacity must be at least 1';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setLoading(true);

    try {
      // Use clicked coordinates if available, otherwise try to geocode the address
      let locationCoords = selectedCoordinates;
      
      if (!locationCoords && formData.lieu && formData.lieu.trim().length > 0) {
        toast.loading('Geocoding location...', { id: 'geocoding' });
        locationCoords = await geocodeAddress(formData.lieu);
        toast.dismiss('geocoding');
        
        if (!locationCoords) {
          toast.error('Could not find coordinates for this location. Event will be created without map location.');
        } else {
          toast.success('Location found!', { duration: 2000 });
        }
      }

      const eventData = {
        ...formData,
        clubId: formData.clubId ? parseInt(formData.clubId) : null,
        capaciteMax: formData.capaciteMax ? parseInt(formData.capaciteMax) : null,
        actif: true,
        imageUrl: eventImagePreview,
        latitude: locationCoords ? locationCoords[0] : null,
        longitude: locationCoords ? locationCoords[1] : null,
        creatorId: user?.id || null,
      };

      await eventService.createEvent(eventData);
      toast.success('Event created successfully!');
      navigate(`/events`);
    } catch (error) {
      console.error('Error creating event:', error);
      toast.error(error.response?.data?.message || 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-event-page">
      <div className="create-event-hero">
        <div className="container-max-content">
          <h1 className="create-event-title">Create a New Event</h1>
          <p className="create-event-subtitle">Organize an event and invite students to join</p>
        </div>
      </div>

      <div className="create-event-content">
        <div className="container-narrow-content">
          <form className="create-event-form" onSubmit={handleSubmit}>
            {/* Basic Info Section */}
            <div className="form-section">
              <h2 className="section-title">Basic Information</h2>
              
              <div className="form-group">
                <label className="form-label">Event Title *</label>
                <input
                  type="text"
                  name="titre"
                  className={`form-input ${errors.titre ? 'error' : ''}`}
                  value={formData.titre}
                  onChange={handleChange}
                  placeholder="Enter event title"
                />
                {errors.titre && <span className="form-error">{errors.titre}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  name="description"
                  className={`form-input form-textarea ${errors.description ? 'error' : ''}`}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your event, what attendees can expect, and any important details..."
                  rows="6"
                />
                {errors.description && <span className="form-error">{errors.description}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Associated Club (Optional)</label>
                <select
                  name="clubId"
                  className="form-input form-select"
                  value={formData.clubId}
                  onChange={handleChange}
                >
                  <option value="">No club (General Event)</option>
                  {clubs.map(club => (
                    <option key={club.id} value={club.id}>{club.nom}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time Section */}
            <div className="form-section">
              <h2 className="section-title">Date & Time</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Date & Time *</label>
                  <input
                    type="datetime-local"
                    name="dateDebut"
                    className={`form-input ${errors.dateDebut ? 'error' : ''}`}
                    value={formData.dateDebut}
                    onChange={handleChange}
                  />
                  {errors.dateDebut && <span className="form-error">{errors.dateDebut}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">End Date & Time</label>
                  <input
                    type="datetime-local"
                    name="dateFin"
                    className={`form-input ${errors.dateFin ? 'error' : ''}`}
                    value={formData.dateFin}
                    onChange={handleChange}
                  />
                  {errors.dateFin && <span className="form-error">{errors.dateFin}</span>}
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div className="form-section">
              <h2 className="section-title">Location</h2>
              <div className="form-group">
                <label className="form-label">Select Location on Map</label>
                <p className="form-hint" style={{ marginBottom: '1rem' }}>
                  Click anywhere on the map below to set the event location. The address will be automatically filled in.
                </p>
                <div className="map-container" style={{ height: '400px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '2px solid var(--color-cream-dark)' }}>
                  <MapContainer
                    center={mapCenter}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <MapClickHandler onMapClick={handleMapClick} />
                    {selectedCoordinates && (
                      <Marker position={selectedCoordinates}>
                      </Marker>
                    )}
                  </MapContainer>
                </div>
                {selectedCoordinates && (
                  <p className="form-hint" style={{ marginTop: '0.5rem', color: 'var(--color-crimson)' }}>
                    ✓ Location selected: {selectedCoordinates[0].toFixed(6)}, {selectedCoordinates[1].toFixed(6)}
                  </p>
                )}
              </div>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label className="form-label">Or Enter Address Manually *</label>
                <div className="location-input-wrapper">
                  <FaMapMarkerAlt className="location-icon" />
                  <input
                    type="text"
                    name="lieu"
                    className={`form-input location-input ${errors.lieu ? 'error' : ''}`}
                    value={formData.lieu}
                    onChange={handleChange}
                    placeholder="Enter event location or address"
                  />
                </div>
                {errors.lieu && <span className="form-error">{errors.lieu}</span>}
                <p className="form-hint">You can also type an address here, or click on the map above to select a location.</p>
              </div>
              {selectedCoordinates && (
                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <button
                    type="button"
                    className="clear-location-button"
                    onClick={() => {
                      setSelectedCoordinates(null);
                      setFormData(prev => ({ ...prev, lieu: '' }));
                    }}
                  >
                    Clear Selected Location
                  </button>
                </div>
              )}
            </div>

            {/* Event Image Section */}
            <div className="form-section">
              <h2 className="section-title">Event Image</h2>
              <div className="form-group">
                <label className="form-label">Upload Event Image</label>
                <div
                  className="image-upload-area"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {eventImagePreview ? (
                    <div className="image-preview-container">
                      <img src={eventImagePreview} alt="Event preview" className="image-preview" />
                      <button
                        type="button"
                        className="remove-image-button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImage();
                        }}
                      >
                        <FaTimes />
                      </button>
                    </div>
                  ) : (
                    <div className="image-upload-placeholder">
                      <FaUpload className="upload-icon" />
                      <p>Click or drag to upload event image</p>
                      <span className="upload-hint">Recommended: 800x500px, Max 5MB</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: 'none' }}
                  />
                </div>
              </div>
            </div>

            {/* Additional Info Section */}
            <div className="form-section">
              <h2 className="section-title">Additional Information</h2>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Organizer *</label>
                  <input
                    type="text"
                    name="organisateur"
                    className={`form-input ${errors.organisateur ? 'error' : ''}`}
                    value={formData.organisateur}
                    onChange={handleChange}
                    placeholder="Your name or organization name"
                  />
                  {errors.organisateur && <span className="form-error">{errors.organisateur}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Maximum Capacity</label>
                  <input
                    type="number"
                    name="capaciteMax"
                    className={`form-input ${errors.capaciteMax ? 'error' : ''}`}
                    value={formData.capaciteMax}
                    onChange={handleChange}
                    placeholder="Leave empty for unlimited"
                    min="1"
                  />
                  {errors.capaciteMax && <span className="form-error">{errors.capaciteMax}</span>}
                  <p className="form-hint">Maximum number of attendees (optional)</p>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary btn-large"
                onClick={() => navigate('/events')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Event'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateEvent;
