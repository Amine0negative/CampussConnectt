import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import announcementService from '../services/announcementService';
import clubService from '../services/clubService';
import { validateRequired, validateMinLength } from '../utils/validation';
import toast from 'react-hot-toast';
import './CreateAnnouncement.css';

function CreateAnnouncement() {
  const [formData, setFormData] = useState({
    titre: '',
    contenu: '',
    clubId: '',
    active: true,
    allowComments: true,
    pinToTop: false,
    notifyMembers: true,
  });
  const [clubs, setClubs] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchClubs();
  }, []);

  const fetchClubs = async () => {
    try {
      const response = await clubService.getAllClubs(0, 100);
      setClubs(Array.isArray(response) ? response.content || response : []);
    } catch (err) {
      console.error('Failed to load clubs:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null,
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateRequired(formData.titre)) {
      newErrors.titre = 'Title is required';
    } else if (!validateMinLength(formData.titre, 5)) {
      newErrors.titre = 'Title must be at least 5 characters';
    }

    if (!validateRequired(formData.contenu)) {
      newErrors.contenu = 'Content is required';
    } else if (!validateMinLength(formData.contenu, 20)) {
      newErrors.contenu = 'Content must be at least 20 characters';
    }

    if (!validateRequired(formData.clubId)) {
      newErrors.clubId = 'Club selection is required';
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
      const announcementData = {
        titre: formData.titre,
        contenu: formData.contenu,
        clubId: parseInt(formData.clubId),
        auteur: `${user?.prenom || ''} ${user?.nom || ''}`.trim() || user?.email || 'Unknown',
        active: formData.active !== undefined ? formData.active : true,
        creatorId: user?.id || null,
        // Additional settings (to be implemented in backend)
        // allowComments: formData.allowComments,
        // pinToTop: formData.pinToTop,
        // notifyMembers: formData.notifyMembers,
      };

      await announcementService.createAnnouncement(announcementData);
      toast.success('Announcement published successfully!');
      navigate(`/announcements`);
    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error(error.response?.data?.message || 'Failed to create announcement. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-announcement-page">
      <div className="create-announcement-hero">
        <div className="container-max-content">
          <h1 className="create-announcement-title">Create Announcement</h1>
          <p className="create-announcement-subtitle">Share news and updates with your club members</p>
        </div>
      </div>

      <div className="create-announcement-content">
        <div className="container-narrow-content">
          <form className="create-announcement-form" onSubmit={handleSubmit}>
            {/* Basic Info Section */}
            <div className="form-section">
              <h2 className="section-title">Announcement Details</h2>
              
              <div className="form-group">
                <label className="form-label">Club *</label>
                <select
                  name="clubId"
                  className={`form-input form-select ${errors.clubId ? 'error' : ''}`}
                  value={formData.clubId}
                  onChange={handleChange}
                >
                  <option value="">Select a club</option>
                  {clubs.map(club => (
                    <option key={club.id} value={club.id}>{club.nom}</option>
                  ))}
                </select>
                {errors.clubId && <span className="form-error">{errors.clubId}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  name="titre"
                  className={`form-input ${errors.titre ? 'error' : ''}`}
                  value={formData.titre}
                  onChange={handleChange}
                  placeholder="Enter announcement title"
                />
                {errors.titre && <span className="form-error">{errors.titre}</span>}
              </div>

              <div className="form-group">
                <label className="form-label">Content *</label>
                <textarea
                  name="contenu"
                  className={`form-input form-textarea ${errors.contenu ? 'error' : ''}`}
                  value={formData.contenu}
                  onChange={handleChange}
                  placeholder="Write your announcement content here..."
                  rows="10"
                />
                {errors.contenu && <span className="form-error">{errors.contenu}</span>}
                <p className="form-hint">You can use plain text to format your announcement</p>
              </div>
            </div>

            {/* Settings Section */}
            <div className="form-section">
              <h2 className="section-title">Settings</h2>
              
              <div className="form-group form-group-checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="active"
                    checked={formData.active}
                    onChange={handleChange}
                  />
                  <span>Publish immediately (Active)</span>
                </label>
                <p className="checkbox-hint">If unchecked, the announcement will be saved as a draft</p>
              </div>

              <div className="form-group form-group-checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="allowComments"
                    checked={formData.allowComments}
                    onChange={handleChange}
                  />
                  <span>Allow Comments</span>
                </label>
                <p className="checkbox-hint">Let members comment on this announcement</p>
              </div>

              <div className="form-group form-group-checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="pinToTop"
                    checked={formData.pinToTop}
                    onChange={handleChange}
                  />
                  <span>Pin to Top</span>
                </label>
                <p className="checkbox-hint">Keep this announcement at the top of the feed</p>
              </div>

              <div className="form-group form-group-checkbox">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="notifyMembers"
                    checked={formData.notifyMembers}
                    onChange={handleChange}
                  />
                  <span>Notify Club Members</span>
                </label>
                <p className="checkbox-hint">Send notifications to all club members about this announcement</p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary btn-large"
                onClick={() => navigate('/announcements')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? 'Publishing...' : formData.active ? 'Publish Announcement' : 'Save as Draft'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateAnnouncement;
