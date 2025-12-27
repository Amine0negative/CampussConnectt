import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import clubService from '../services/clubService';
import eventService from '../services/eventService';
import announcementService from '../services/announcementService';
import userService from '../services/userService';
import { FaSearch, FaUsers, FaCalendar, FaBullhorn, FaUser } from 'react-icons/fa';
import { getPlaceholderImage, getAvatarUrl } from '../utils/imageUtils';
import { formatDate } from '../utils/dateUtils';
import './Search.css';

function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [filterType, setFilterType] = useState('all'); // all, clubs, events, announcements, users
  const [results, setResults] = useState({
    clubs: [],
    events: [],
    announcements: [],
    users: [],
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchTerm) {
      performSearch();
    }
  }, [searchTerm, filterType]);

  const performSearch = async () => {
    setLoading(true);
    try {
      const queries = [];
      
      if (filterType === 'all' || filterType === 'clubs') {
        queries.push(
          clubService.searchByName(searchTerm)
            .then(data => ({ type: 'clubs', data: Array.isArray(data) ? data : [] }))
            .catch(() => ({ type: 'clubs', data: [] }))
        );
      }
      
      if (filterType === 'all' || filterType === 'events') {
        queries.push(
          eventService.getAllEvents()
            .then(data => {
              const filtered = Array.isArray(data) ? data : [];
              return {
                type: 'events',
                data: filtered.filter(e => 
                  e.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  e.description?.toLowerCase().includes(searchTerm.toLowerCase())
                ),
              };
            })
            .catch(() => ({ type: 'events', data: [] }))
        );
      }
      
      if (filterType === 'all' || filterType === 'announcements') {
        queries.push(
          announcementService.getAllAnnouncements()
            .then(data => {
              const filtered = Array.isArray(data) ? data : [];
              return {
                type: 'announcements',
                data: filtered.filter(a =>
                  a.titre?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  a.contenu?.toLowerCase().includes(searchTerm.toLowerCase())
                ),
              };
            })
            .catch(() => ({ type: 'announcements', data: [] }))
        );
      }
      
      if (filterType === 'all' || filterType === 'users') {
        queries.push(
          userService.getAllUsers()
            .then(data => {
              const filtered = Array.isArray(data) ? data : [];
              return {
                type: 'users',
                data: filtered.filter(u =>
                  `${u.prenom} ${u.nom}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.university?.toLowerCase().includes(searchTerm.toLowerCase())
                ),
              };
            })
            .catch(() => ({ type: 'users', data: [] }))
        );
      }

      const searchResults = await Promise.all(queries);
      const newResults = {
        clubs: [],
        events: [],
        announcements: [],
        users: [],
      };

      searchResults.forEach(result => {
        newResults[result.type] = result.data;
      });

      setResults(newResults);
      setSearchParams({ q: searchTerm });
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performSearch();
  };

  const highlightText = (text, term) => {
    if (!term) return text;
    const regex = new RegExp(`(${term})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="search-highlight">{part}</mark>
      ) : (
        part
      )
    );
  };

  const totalResults = results.clubs.length + results.events.length + results.announcements.length + results.users.length;

  return (
    <div className="search-page">
      <div className="search-hero">
        <div className="container-max-content">
          <h1 className="search-hero-title">Search</h1>
          <p className="search-hero-subtitle">Find clubs, events, announcements, and students</p>
          
          <form className="search-form" onSubmit={handleSubmit}>
            <div className="search-input-wrapper">
              <FaSearch className="search-form-icon" />
              <input
                type="text"
                className="search-form-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search for clubs, events, announcements, or users..."
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </div>
          </form>

          <div className="search-filters">
            <button
              className={`search-filter-button ${filterType === 'all' ? 'active' : ''}`}
              onClick={() => setFilterType('all')}
            >
              All
            </button>
            <button
              className={`search-filter-button ${filterType === 'clubs' ? 'active' : ''}`}
              onClick={() => setFilterType('clubs')}
            >
              <FaUsers /> Clubs
            </button>
            <button
              className={`search-filter-button ${filterType === 'events' ? 'active' : ''}`}
              onClick={() => setFilterType('events')}
            >
              <FaCalendar /> Events
            </button>
            <button
              className={`search-filter-button ${filterType === 'announcements' ? 'active' : ''}`}
              onClick={() => setFilterType('announcements')}
            >
              <FaBullhorn /> Announcements
            </button>
            <button
              className={`search-filter-button ${filterType === 'users' ? 'active' : ''}`}
              onClick={() => setFilterType('users')}
            >
              <FaUser /> Users
            </button>
          </div>
        </div>
      </div>

      <div className="search-results">
        <div className="container-max-content">
          {loading ? (
            <div className="loading-state">
              <div className="loading-spinner"></div>
              <p>Searching...</p>
            </div>
          ) : searchTerm && totalResults === 0 ? (
            <div className="empty-state">
              <FaSearch className="empty-icon" />
              <h3>No results found</h3>
              <p>Try different keywords or check your spelling</p>
            </div>
          ) : searchTerm ? (
            <div className="search-results-content">
              {filterType === 'all' ? (
                <>
                  {results.clubs.length > 0 && (
                    <SearchResultsSection
                      title="Clubs"
                      icon={<FaUsers />}
                      items={results.clubs}
                      type="club"
                      highlightTerm={searchTerm}
                    />
                  )}
                  {results.events.length > 0 && (
                    <SearchResultsSection
                      title="Events"
                      icon={<FaCalendar />}
                      items={results.events}
                      type="event"
                      highlightTerm={searchTerm}
                    />
                  )}
                  {results.announcements.length > 0 && (
                    <SearchResultsSection
                      title="Announcements"
                      icon={<FaBullhorn />}
                      items={results.announcements}
                      type="announcement"
                      highlightTerm={searchTerm}
                    />
                  )}
                  {results.users.length > 0 && (
                    <SearchResultsSection
                      title="Users"
                      icon={<FaUser />}
                      items={results.users}
                      type="user"
                      highlightTerm={searchTerm}
                    />
                  )}
                </>
              ) : (
                <SearchResultsSection
                  title={filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                  icon={
                    filterType === 'clubs' ? <FaUsers /> :
                    filterType === 'events' ? <FaCalendar /> :
                    filterType === 'announcements' ? <FaBullhorn /> :
                    <FaUser />
                  }
                  items={results[filterType] || []}
                  type={filterType.slice(0, -1)}
                  highlightTerm={searchTerm}
                />
              )}
            </div>
          ) : (
            <div className="empty-state">
              <FaSearch className="empty-icon" />
              <h3>Start Searching</h3>
              <p>Enter a search term above to find clubs, events, announcements, or users</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SearchResultsSection({ title, icon, items, type, highlightTerm }) {
  if (items.length === 0) return null;

  return (
    <div className="search-results-section">
      <h2 className="results-section-title">
        {icon} {title} ({items.length})
      </h2>
      <div className="results-grid">
        {items.map(item => (
          <SearchResultItem
            key={item.id}
            item={item}
            type={type}
            highlightTerm={highlightTerm}
          />
        ))}
      </div>
    </div>
  );
}

function SearchResultItem({ item, type, highlightTerm }) {
  const highlightText = (text) => {
    if (!highlightTerm || !text) return text;
    const regex = new RegExp(`(${highlightTerm})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="search-highlight">{part}</mark>
      ) : (
        part
      )
    );
  };

  if (type === 'club') {
    return (
      <Link to={`/clubs/${item.id}`} className="search-result-card">
        <img
          src={getPlaceholderImage('club', item.id, item.categorie)}
          alt={item.nom}
          className="result-image"
        />
        <div className="result-content">
          <h3 className="result-title">{highlightText(item.nom)}</h3>
          <p className="result-description">{highlightText(item.description?.substring(0, 150))}</p>
          <div className="result-meta">
            <span>{item.categorie || 'General'}</span>
            <span>{item.nombreMembres || 0} members</span>
          </div>
        </div>
      </Link>
    );
  }

  if (type === 'event') {
    return (
      <Link to={`/events/${item.id}`} className="search-result-card">
        <img
          src={getPlaceholderImage('event', item.id)}
          alt={item.titre}
          className="result-image"
        />
        <div className="result-content">
          <h3 className="result-title">{highlightText(item.titre)}</h3>
          <p className="result-description">{highlightText(item.description?.substring(0, 150))}</p>
          <div className="result-meta">
            <span>{formatDate(item.dateDebut)}</span>
            {item.lieu && <span>{item.lieu}</span>}
          </div>
        </div>
      </Link>
    );
  }

  if (type === 'announcement') {
    return (
      <Link to={`/announcements`} className="search-result-card">
        <div className="result-content">
          <h3 className="result-title">{highlightText(item.titre)}</h3>
          <p className="result-description">{highlightText(item.contenu?.substring(0, 200))}</p>
          <div className="result-meta">
            <span>{formatDate(item.datePublication)}</span>
            {item.auteur && <span>By {item.auteur}</span>}
          </div>
        </div>
      </Link>
    );
  }

  if (type === 'user') {
    return (
      <Link to={`/profile`} className="search-result-card">
        <img
          src={getAvatarUrl(`${item.prenom} ${item.nom}`, 80)}
          alt={`${item.prenom} ${item.nom}`}
          className="result-avatar"
        />
        <div className="result-content">
          <h3 className="result-title">
            {highlightText(`${item.prenom} ${item.nom}`)}
          </h3>
          <div className="result-meta">
            {item.university && <span>{item.university}</span>}
            <span>{item.email}</span>
          </div>
        </div>
      </Link>
    );
  }

  return null;
}

export default Search;
