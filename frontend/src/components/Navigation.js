import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FaChevronDown, FaBars, FaTimes } from 'react-icons/fa';
import './Navigation.css';
import logo from '../assets/logo.png';

function Navigation() {
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userAvatar, setUserAvatar] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRefs = useRef({});
  const dropdownTimeoutRef = useRef(null);

  // Check if user is logged in (will be replaced with context later)
  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsLoggedIn(!!token);
    // Get user avatar from localStorage or context
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    if (user) {
      setUserAvatar(user.avatar || `https://ui-avatars.com/api/?name=${user.nom}+${user.prenom}&size=40&background=A51C30&color=fff`);
    }
  }, []);

  const handleDropdownToggle = (menuName) => {
    // Clear any pending timeout
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setActiveDropdown(activeDropdown === menuName ? null : menuName);
  };

  const handleDropdownClose = () => {
    // Only close on mouse leave if not clicking inside dropdown
    // Don't auto-close - let click outside handler do it
    // This prevents premature closing when moving mouse to click
  };

  const handleDropdownEnter = (menuName) => {
    // Clear any pending close timeout
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    if (!isMobileMenuOpen) {
      setActiveDropdown(menuName);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // Check if click is outside all dropdowns
      let clickedOutside = true;
      Object.values(dropdownRefs.current).forEach(ref => {
        if (ref && ref.contains(event.target)) {
          clickedOutside = false;
        }
      });
      
      if (clickedOutside && activeDropdown) {
        if (dropdownTimeoutRef.current) {
          clearTimeout(dropdownTimeoutRef.current);
        }
        setActiveDropdown(null);
      }
    };

    // Use click instead of mousedown to allow dropdown items to be clicked first
    if (activeDropdown) {
      // Small delay to ensure dropdown item clicks register first
      setTimeout(() => {
        document.addEventListener('click', handleClickOutside, true);
      }, 0);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside, true);
      if (dropdownTimeoutRef.current) {
        clearTimeout(dropdownTimeoutRef.current);
      }
    };
  }, [activeDropdown]);

  const handleNavClick = () => {
    setIsMobileMenuOpen(false);
    handleDropdownClose();
  };

  const handleLoginClick = () => {
    navigate('/login');
    setIsMobileMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const clubsMenu = [
    { label: 'Browse All Clubs', path: '/clubs' },
    { label: 'My Clubs', path: '/clubs?filter=my-clubs' },
    { label: 'Create Club', path: '/create/club' },
    { label: 'Popular Clubs', path: '/clubs?filter=popular' },
  ];

  const eventsMenu = [
    { label: 'Upcoming Events', path: '/events' },
    { label: 'My Events', path: '/events?filter=my-events' },
    { label: 'Create Event', path: '/create/event' },
    { label: 'Past Events', path: '/events?filter=past' },
  ];

  const announcementsMenu = [
    { label: 'All Announcements', path: '/announcements' },
    { label: "My Clubs' Announcements", path: '/announcements?filter=my-clubs' },
    { label: 'Create Announcement', path: '/create/announcement' },
  ];

  const profileMenu = [
    { label: 'My Profile', path: '/profile' },
    { label: 'My Clubs', path: '/profile?tab=clubs' },
    { label: 'My Events', path: '/profile?tab=events' },
    { label: 'Settings', path: '/profile?tab=settings' },
    { label: 'Notifications', path: '/notifications' },
  ];

  const userMenu = [
    { label: 'Dashboard', path: '/dashboard' },
    { label: 'Profile', path: '/profile' },
    { label: 'Settings', path: '/profile?tab=settings' },
    { label: 'Logout', action: handleLogout },
  ];

  return (
    <>
      <nav className="navigation">
        {/* Top Section - Logo */}
        <div className="nav-top">
          <div className="nav-logo-container">
            <img src={logo} alt="Campus Connect Logo" className="nav-logo-image" />
            <div className="nav-logo-text">
              <span className="nav-logo-main">CAMPUS CONNECT</span>
            </div>
          </div>
        </div>

        {/* Divider Line */}
        <div className="nav-divider"></div>

        {/* Navigation Bar */}
        <div className="nav-bar">
          <div className="nav-container">
            {/* Mobile Hamburger Menu */}
            <button 
              className="nav-hamburger"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>

            {/* Desktop Navigation Links */}
            <div className="nav-links">
              <Link 
                to="/" 
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
                onClick={handleNavClick}
              >
                Home
              </Link>

              {/* Clubs Dropdown */}
              <div 
                className="nav-dropdown"
                ref={el => dropdownRefs.current.clubs = el}
                onMouseEnter={() => handleDropdownEnter('clubs')}
                onMouseLeave={() => !isMobileMenuOpen && handleDropdownClose()}
              >
                <button
                  className={`nav-link nav-link-dropdown ${isActive('/clubs') ? 'active' : ''}`}
                  onClick={() => handleDropdownToggle('clubs')}
                >
                  Clubs
                  <FaChevronDown className={`dropdown-arrow ${activeDropdown === 'clubs' ? 'open' : ''}`} />
                </button>
                {activeDropdown === 'clubs' && (
                  <div className="dropdown-menu">
                    {clubsMenu.map((item, index) => (
                      <Link
                        key={index}
                        to={item.path}
                        className="dropdown-item"
                        onClick={handleNavClick}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Events Dropdown */}
              <div 
                className="nav-dropdown"
                ref={el => dropdownRefs.current.events = el}
                onMouseEnter={() => handleDropdownEnter('events')}
                onMouseLeave={() => !isMobileMenuOpen && handleDropdownClose()}
              >
                <button
                  className={`nav-link nav-link-dropdown ${isActive('/events') ? 'active' : ''}`}
                  onClick={() => handleDropdownToggle('events')}
                >
                  Events
                  <FaChevronDown className={`dropdown-arrow ${activeDropdown === 'events' ? 'open' : ''}`} />
                </button>
                {activeDropdown === 'events' && (
                  <div className="dropdown-menu">
                    {eventsMenu.map((item, index) => (
                      <Link
                        key={index}
                        to={item.path}
                        className="dropdown-item"
                        onClick={handleNavClick}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Announcements Dropdown */}
              <div 
                className="nav-dropdown"
                ref={el => dropdownRefs.current.announcements = el}
                onMouseEnter={() => handleDropdownEnter('announcements')}
                onMouseLeave={() => !isMobileMenuOpen && handleDropdownClose()}
              >
                <button
                  className={`nav-link nav-link-dropdown ${isActive('/announcements') ? 'active' : ''}`}
                  onClick={() => handleDropdownToggle('announcements')}
                >
                  Announcements
                  <FaChevronDown className={`dropdown-arrow ${activeDropdown === 'announcements' ? 'open' : ''}`} />
                </button>
                {activeDropdown === 'announcements' && (
                  <div className="dropdown-menu">
                    {announcementsMenu.map((item, index) => (
                      <Link
                        key={index}
                        to={item.path}
                        className="dropdown-item"
                        onClick={handleNavClick}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Meet Up */}
              <Link 
                to="/meetup" 
                className={`nav-link ${isActive('/meetup') ? 'active' : ''}`}
                onClick={handleNavClick}
              >
                Meet Up
              </Link>

              {/* Profile Dropdown */}
              <div 
                className="nav-dropdown"
                ref={el => dropdownRefs.current.profile = el}
                onMouseEnter={() => handleDropdownEnter('profile')}
                onMouseLeave={() => !isMobileMenuOpen && handleDropdownClose()}
              >
                <button
                  className={`nav-link nav-link-dropdown ${isActive('/profile') ? 'active' : ''}`}
                  onClick={() => handleDropdownToggle('profile')}
                >
                  Profile
                  <FaChevronDown className={`dropdown-arrow ${activeDropdown === 'profile' ? 'open' : ''}`} />
                </button>
                {activeDropdown === 'profile' && (
                  <div className="dropdown-menu">
                    {profileMenu.map((item, index) => (
                      <Link
                        key={index}
                        to={item.path}
                        className="dropdown-item"
                        onClick={handleNavClick}
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Side - Login/User Menu */}
            <div className="nav-right">
              {isLoggedIn ? (
                <div 
                  className="nav-user-menu"
                  ref={el => dropdownRefs.current.user = el}
                >
                  <button
                    className="nav-user-button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDropdownToggle('user');
                    }}
                    type="button"
                  >
                    <img src={userAvatar || 'https://ui-avatars.com/api/?name=User&size=40&background=A51C30&color=fff'} alt="User" className="nav-user-avatar" />
                  </button>
                  {activeDropdown === 'user' && (
                    <div 
                      className="dropdown-menu dropdown-menu-right"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {userMenu.map((item, index) => (
                        item.action ? (
                          <button
                            key={index}
                            type="button"
                            className="dropdown-item"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setActiveDropdown(null);
                              // Small delay to ensure state updates
                              setTimeout(() => {
                                item.action();
                              }, 0);
                            }}
                          >
                            {item.label}
                          </button>
                        ) : (
                          <Link
                            key={index}
                            to={item.path}
                            className="dropdown-item"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveDropdown(null);
                              handleNavClick();
                            }}
                          >
                            {item.label}
                          </Link>
                        )
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <button className="nav-login-button" onClick={handleLoginClick}>
                  Member Login
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="mobile-menu-overlay" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="mobile-menu" onClick={(e) => e.stopPropagation()}>
            <Link to="/" className="mobile-menu-item" onClick={handleNavClick}>Home</Link>
            <div className="mobile-menu-section">
              <div className="mobile-menu-header">Clubs</div>
              {clubsMenu.map((item, index) => (
                <Link key={index} to={item.path} className="mobile-menu-subitem" onClick={handleNavClick}>
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mobile-menu-section">
              <div className="mobile-menu-header">Events</div>
              {eventsMenu.map((item, index) => (
                <Link key={index} to={item.path} className="mobile-menu-subitem" onClick={handleNavClick}>
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mobile-menu-section">
              <div className="mobile-menu-header">Announcements</div>
              {announcementsMenu.map((item, index) => (
                <Link key={index} to={item.path} className="mobile-menu-subitem" onClick={handleNavClick}>
                  {item.label}
                </Link>
              ))}
            </div>
            <Link to="/meetup" className="mobile-menu-item" onClick={handleNavClick}>Meet Up</Link>
            <div className="mobile-menu-section">
              <div className="mobile-menu-header">Profile</div>
              {profileMenu.map((item, index) => (
                <Link key={index} to={item.path} className="mobile-menu-subitem" onClick={handleNavClick}>
                  {item.label}
                </Link>
              ))}
            </div>
            {!isLoggedIn && (
              <button className="mobile-menu-login" onClick={handleLoginClick}>
                Member Login
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default Navigation;

