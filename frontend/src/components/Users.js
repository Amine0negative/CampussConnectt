import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import userService from '../services/userService';
import { FaUser, FaEnvelope, FaPhone, FaCalendar } from 'react-icons/fa';
import { getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import toast from 'react-hot-toast';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getAllUsers();
      setUsers(Array.isArray(response) ? response : []);
      setError(null);
    } catch (err) {
      setError('Failed to load users. Please try again.');
      console.error(err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(user => {
    const fullName = `${user.prenom} ${user.nom}`.toLowerCase();
    const email = user.email?.toLowerCase() || '';
    const search = searchTerm.toLowerCase();
    return fullName.includes(search) || email.includes(search);
  });

  if (loading) {
    return (
      <div className="users-page">
        <div className="users-hero">
          <div className="container-max-content">
            <h1 className="users-hero-title">Users</h1>
            <p className="users-hero-subtitle">Browse all registered users</p>
          </div>
        </div>
        <div className="container-max-content">
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading users...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="users-hero">
        <div className="container-max-content">
          <h1 className="users-hero-title">Users</h1>
          <p className="users-hero-subtitle">Browse all registered users and connect with fellow students</p>
        </div>
      </div>

      <div className="users-top-bar">
        <div className="container-max-content">
          <div className="users-search">
            <FaUser className="search-icon" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </div>

      <div className="users-content">
        <div className="container-max-content">
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {filteredUsers.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👥</div>
              <h3>No users found</h3>
              <p>Try adjusting your search term</p>
            </div>
          ) : (
            <div className="users-grid">
              {filteredUsers.map((user) => (
                <Link key={user.id} to="/profile" className="user-card-link">
                  <div className="user-card">
                    <img
                      src={getAvatarUrl(`${user.prenom} ${user.nom}`, 100)}
                      alt={`${user.prenom} ${user.nom}`}
                      className="user-avatar"
                    />
                    <h3 className="user-name">
                      {user.prenom} {user.nom}
                    </h3>
                    <div className="user-info">
                      <div className="user-info-item">
                        <FaEnvelope className="info-icon" />
                        <span>{user.email}</span>
                      </div>
                      {user.telephone && (
                        <div className="user-info-item">
                          <FaPhone className="info-icon" />
                          <span>{user.telephone}</span>
                        </div>
                      )}
                      {user.university && (
                        <div className="user-info-item">
                          <FaUser className="info-icon" />
                          <span>{user.university}</span>
                        </div>
                      )}
                      {user.dateInscription && (
                        <div className="user-info-item">
                          <FaCalendar className="info-icon" />
                          <span>Joined {formatDate(user.dateInscription)}</span>
                        </div>
                      )}
                    </div>
                    <div className="user-badges">
                      <span className={`user-role-badge ${user.role === 'ADMIN' ? 'admin' : 'student'}`}>
                        {user.role}
                      </span>
                      {user.actif !== null && (
                        <span className={`user-status-badge ${user.actif ? 'active' : 'inactive'}`}>
                          {user.actif ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Users;
