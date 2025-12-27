import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import clubService from '../services/clubService';
import { FaUpload, FaTimes, FaMapMarkerAlt } from 'react-icons/fa';
import { CLUB_CATEGORIES } from '../utils/constants';
import { validateRequired, validateMinLength } from '../utils/validation';
import { createImagePreview, validateImageFile } from '../utils/imageUtils';
import { geocodeAddress, reverseGeocode } from '../utils/geocoding';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import toast from 'react-hot-toast';
import './CreateClub.css';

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

function CreateClub() {
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    responsable: '',
    email: '',
    telephone: '',
    categorie: '',
    location: '', // Optional club location (address string)
  });
  const [selectedCoordinates, setSelectedCoordinates] = useState(null); // [lat, lng]
  const [mapCenter, setMapCenter] = useState([34.0522, -118.2437]); // Default: Los Angeles
  const [clubImagePreview, setClubImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Get user's location on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = [position.coords.latitude, position.coords.longitude];
          setMapCenter(location);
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
          location: address,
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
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
      
      try {
        const preview = await createImagePreview(file);
        setClubImagePreview(preview);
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
    setClubImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(formData.nom)) {
      newErrors.nom = 'Club name is required';
    } else if (!validateMinLength(formData.nom, 3)) {
      newErrors.nom = 'Club name must be at least 3 characters';
    }

    if (!validateRequired(formData.description)) {
      newErrors.description = 'Description is required';
    } else if (!validateMinLength(formData.description, 20)) {
      newErrors.description = 'Description must be at least 20 characters';
    }

    if (!validateRequired(formData.responsable)) {
      newErrors.responsable = 'Responsible person is required';
    }

    if (!validateRequired(formData.email)) {
      newErrors.email = 'Email is required';
    }

    if (!validateRequired(formData.categorie)) {
      newErrors.categorie = 'Category is required';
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
      
      if (!locationCoords && formData.location && formData.location.trim().length > 0) {
        toast.loading('Geocoding location...', { id: 'geocoding' });
        locationCoords = await geocodeAddress(formData.location);
        toast.dismiss('geocoding');
        
        if (!locationCoords) {
          toast.error('Could not find coordinates for this location. Club will be created without map location.');
        } else {
          toast.success('Location found!', { duration: 2000 });
        }
      }

      const clubData = {
        ...formData,
        // In a real app, upload image to server first and get URL
        imageUrl: clubImagePreview,
        latitude: locationCoords ? locationCoords[0] : null,
        longitude: locationCoords ? locationCoords[1] : null,
        creatorId: user?.id || null,
      };

      await clubService.createClub(clubData);
      toast.success('Club created successfully!');
      navigate(`/clubs`);
    } catch (error) {
      console.error('Error creating club:', error);
      toast.error(error.response?.data?.message || 'Failed to create club. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-club-page">
      <div className="create-club-hero">
        <div className="container-max-content">
          <h1 className="create-club-title">Create a New Club</h1>
          <p className="create-club-subtitle">Start a new student organization and build your community</p>
        </div>
      </div>

      <div className="create-club-content">
        <div className="container-narrow-content">
          <form className="create-club-form" onSubmit={handleSubmit}>
            {/* Basic Info Section */}
            <div className="form-section">
              <h2 className="section-title">Basic Information</h2>
              
              <div className="form-group">
                <label className="form-label">Club Name *</label>
                <input
                  type="text"
                  name="nom"
                  className={`form-input ${errors.nom ? 'error' : ''}`}
                  value={formData.nom}
                  onChange={handleChange}
                  placeholder="Enter club name"
                />
                {errors.nom && <span className="form-error">{errors.nom}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea
                  name="description"
                  className={`form-input form-textarea ${errors.description ? 'error' : ''}`}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your club, its purpose, activities, and what makes it special..."
                  rows="6"
                />
                {errors.description && <span className="form-error">{errors.description}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select
                    name="categorie"
                    className={`form-input form-select ${errors.categorie ? 'error' : ''}`}
                    value={formData.categorie}
                    onChange={handleChange}
                  >
                    <option value="">Select category</option>
                    {CLUB_CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  {errors.categorie && <span className="form-error">{errors.categorie}</span>}
                </div>
              </div>
            </div>

            {/* Club Image Section */}
            <div className="form-section">
              <h2 className="section-title">Club Image</h2>
              <div className="form-group">
                <label className="form-label">Upload Club Image</label>
                <div
                  className="image-upload-area"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {clubImagePreview ? (
                    <div className="image-preview-container">
                      <img src={clubImagePreview} alt="Club preview" className="image-preview" />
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
                      <p>Click or drag to upload club image</p>
                      <span className="upload-hint">Recommended: 400x300px, Max 5MB</span>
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

            {/* Contact Info Section */}
            <div className="form-section">
              <h2 className="section-title">Contact Information</h2>
              
              <div className="form-group">
                <label className="form-label">Responsible Person *</label>
                <input
                  type="text"
                  name="responsable"
                  className={`form-input ${errors.responsable ? 'error' : ''}`}
                  value={formData.responsable}
                  onChange={handleChange}
                  placeholder="Your name or club leader's name"
                />
                {errors.responsable && <span className="form-error">{errors.responsable}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input
                    type="email"
                    name="email"
                    className={`form-input ${errors.email ? 'error' : ''}`}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="club@example.com"
                  />
                  {errors.email && <span className="form-error">{errors.email}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label">Phone</label>
                  <input
                    type="tel"
                    name="telephone"
                    className="form-input"
                    value={formData.telephone}
                    onChange={handleChange}
                    placeholder="(555) 123-4567"
                  />
                </div>
              </div>
            </div>

            {/* Location Section */}
            <div className="form-section">
              <h2 className="section-title">Club Location (Optional)</h2>
              <div className="form-group">
                <label className="form-label">Select Location on Map</label>
                <p className="form-hint" style={{ marginBottom: '1rem' }}>
                  Click anywhere on the map below to set the club location. The address will be automatically filled in.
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
                <label className="form-label">Or Enter Address Manually</label>
                <div className="location-input-wrapper">
                  <FaMapMarkerAlt className="location-icon" />
                  <input
                    type="text"
                    name="location"
                    className="form-input location-input"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter club location or address (optional)"
                  />
                </div>
                <p className="form-hint">You can also type an address here, or click on the map above to select a location.</p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary btn-large"
                onClick={() => navigate('/clubs')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Club'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateClub;
