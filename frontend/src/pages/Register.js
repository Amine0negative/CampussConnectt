import React, { useState, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Register.css';
import logo from '../assets/logo.png';

function Register() {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    password: '',
    confirmPassword: '',
    university: '',
    locationSharing: false,
    termsAccepted: false,
  });
  const [profilePicturePreview, setProfilePicturePreview] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Common universities list (can be expanded)
  const universities = [
    'Harvard University',
    'MIT',
    'Stanford University',
    'Yale University',
    'Princeton University',
    'Columbia University',
    'University of Pennsylvania',
    'Cornell University',
    'Other',
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Calculate password strength
    if (name === 'password') {
      calculatePasswordStrength(value);
    }
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    setPasswordStrength(strength);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size must be less than 5MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePicturePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleFileChange({ target: { files: [file] } });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (!formData.termsAccepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setLoading(true);

    try {
      const userData = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        telephone: formData.telephone,
        password: formData.password,
        university: formData.university || null,
        locationSharing: formData.locationSharing,
        // Only include profilePicture if it exists (not null/empty)
        ...(profilePicturePreview && { profilePicture: profilePicturePreview }),
      };

      await register(userData);
      toast.success('Registration successful!');
      navigate('/dashboard');
    } catch (error) {
      // Better error handling for network/connection errors
      const isConnectionError = 
        error.code === 'ERR_CONNECTION_REFUSED' ||
        error.code === 'ECONNREFUSED' ||
        error.message?.includes('ERR_CONNECTION_REFUSED') ||
        error.message?.includes('ECONNREFUSED') ||
        error.message?.includes('Network Error') ||
        (error.request && !error.response);

      if (isConnectionError) {
        // No response from server - backend might not be running
        toast.error('Cannot connect to server. Please make sure the backend services are running (API Gateway on port 8080).', {
          duration: 5000,
        });
      } else if (error.response?.data?.message) {
        // Server returned an error message
        toast.error(error.response.data.message);
      } else if (error.response?.data?.error) {
        // Server returned error object
        toast.error(error.response.data.error);
      } else if (error.message) {
        // Generic error message
        toast.error(error.message);
      } else {
        // Fallback
        toast.error('Registration failed. Please try again.');
      }
      console.error('Registration error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthLabel = () => {
    if (passwordStrength === 0) return 'Very Weak';
    if (passwordStrength === 1) return 'Weak';
    if (passwordStrength === 2) return 'Fair';
    if (passwordStrength === 3) return 'Good';
    return 'Strong';
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return '#dc3545';
    if (passwordStrength === 2) return '#ffc107';
    if (passwordStrength === 3) return '#17a2b8';
    return '#28a745';
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-card">
          <div className="register-logo">
            <img src={logo} alt="Campus Connect" />
          </div>

          <h2 className="register-title">Create Your Account</h2>
          <p className="register-subtitle">Join Campus Connect and connect with your university community</p>

          <form className="register-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <input
                  type="text"
                  name="prenom"
                  className="form-input"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  placeholder="Enter your first name"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Last Name *</label>
                <input
                  type="text"
                  name="nom"
                  className="form-input"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  placeholder="Enter your last name"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                name="email"
                className="form-input"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="Enter your email"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                name="telephone"
                className="form-input"
                value={formData.telephone}
                onChange={handleChange}
                placeholder="Enter your phone number"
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
                <option value="">Select your university</option>
                {universities.map((uni, index) => (
                  <option key={index} value={uni}>{uni}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Profile Picture</label>
              <div
                className="profile-picture-upload"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                {profilePicturePreview ? (
                  <div className="profile-picture-preview">
                    <img src={profilePicturePreview} alt="Profile preview" />
                    <button
                      type="button"
                      className="remove-picture-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setProfilePicturePreview(null);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <div className="profile-picture-placeholder">
                    <span>Click or drag to upload</span>
                    <span className="upload-hint">Max 5MB, JPG/PNG</span>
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

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                name="password"
                className="form-input"
                value={formData.password}
                onChange={handleChange}
                required
                placeholder="Enter your password"
              />
              {formData.password && (
                <div className="password-strength">
                  <div className="password-strength-bar">
                    <div
                      className="password-strength-fill"
                      style={{
                        width: `${(passwordStrength / 4) * 100}%`,
                        backgroundColor: getPasswordStrengthColor(),
                      }}
                    />
                  </div>
                  <span className="password-strength-label" style={{ color: getPasswordStrengthColor() }}>
                    {getPasswordStrengthLabel()}
                  </span>
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <input
                type="password"
                name="confirmPassword"
                className="form-input"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                placeholder="Confirm your password"
              />
              {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                <span className="form-error">Passwords do not match</span>
              )}
            </div>

            <div className="form-group form-group-checkbox">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="locationSharing"
                  checked={formData.locationSharing}
                  onChange={handleChange}
                />
                <span>Enable location sharing (optional)</span>
              </label>
              <span className="checkbox-hint">Allow others to see your location on the map</span>
            </div>

            <div className="form-group form-group-checkbox">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleChange}
                  required
                />
                <span>I accept the <Link to="/terms" className="terms-link">Terms and Conditions</Link></span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-large register-submit-button"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="register-footer">
            <p>
              Already have an account?{' '}
              <Link to="/login" className="login-link">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Register;

