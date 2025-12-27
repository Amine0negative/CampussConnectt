import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaCheck, FaUsers, FaCalendar, FaBullhorn, FaHeart, FaMapMarkerAlt } from 'react-icons/fa';
import './Membership.css';

// Import carousel images
import carousel1 from '../assets/carousel-1.jpg';
import carousel2 from '../assets/carousel-2.jpg';
import carousel3 from '../assets/carousel-3.jpg';
import carousel4 from '../assets/carousel-4.jpg';
import carousel5 from '../assets/carousel-5.jpg';

function Membership() {
  const [activeAccordion, setActiveAccordion] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { isAuthenticated } = useAuth();

  const carouselImages = [
    carousel1,
    carousel2,
    carousel3,
    carousel4,
    carousel5,
  ];

  // Auto-rotate images every 2 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % carouselImages.length);
    }, 2000);

    return () => clearInterval(interval);
  }, [carouselImages.length]);

  const toggleAccordion = (index) => {
    setActiveAccordion(activeAccordion === index ? null : index);
  };

  const membershipCategories = [
    {
      title: 'Student Membership',
      description: 'For current university students enrolled in degree programs.',
      dues: [
        { years: 'Current Student', amount: 'Free' },
        { years: 'Graduate Student', amount: 'Free' },
      ],
      benefits: [
        'Access to all university clubs',
        'Event registration and participation',
        'Club creation and management',
        'Networking opportunities',
        'Exclusive student events',
      ],
    },
    {
      title: 'Alumni Membership',
      description: 'For university graduates who want to stay connected.',
      dues: [
        { years: '0-2 Years Since Graduation', amount: 'Free' },
        { years: '3-5 Years', amount: '$25/year' },
        { years: '6-10 Years', amount: '$50/year' },
        { years: '10+ Years', amount: '$100/year' },
      ],
      benefits: [
        'Access to all clubs and events',
        'Alumni networking events',
        'Mentorship opportunities',
        'Career development resources',
        'Lifetime community access',
      ],
    },
    {
      title: 'Mentor Membership',
      description: 'For professionals, alumni, and advisors who want to mentor and guide students.',
      dues: [
        { years: 'Active Mentor', amount: 'Free' },
        { years: 'Premium Mentor', amount: '$50/year' },
      ],
      benefits: [
        'Full platform access',
        'Student mentorship tools',
        'Career guidance opportunities',
        'Event hosting capabilities',
        'Professional networking resources',
      ],
    },
  ];

  const specialCategories = [
    {
      title: 'Guest Membership',
      description: 'Membership for friends and family of active members who want to participate in specific clubs or events. Annual dues will be 50% of the standard student membership rate. There is no entrance fee.',
      hasButton: true,
      buttonText: 'Apply Online',
      buttonLink: '/register',
    },
    {
      title: 'Alumni Network Membership',
      description: 'Extended membership for graduates who want to maintain connections with current students and other alumni. Annual dues will be 50% of the standard alumni rate. There is no entrance fee.',
      hasButton: true,
      buttonText: 'Apply Online',
      buttonLink: '/register',
    },
    {
      title: 'Joint Membership',
      description: 'Members may enjoy a reduced dues rate if you are concurrently a member of another student organization platform. Please contact the Membership Office for additional details.',
      hasButton: false,
      contactInfo: true,
    },
    {
      title: 'Organization Partnership',
      description: 'Membership for student organizations, clubs, or groups that want to join as a collective. Special rates apply for group memberships. An entrance fee may apply to this category.',
      hasButton: false,
    },
  ];

  return (
    <div className="membership-page">
      {/* Hero Section */}
      <div className="membership-hero">
        <div className="membership-hero-carousel">
          <div 
            className="membership-hero-images"
            style={{
              transform: `translateX(-${currentImageIndex * 100}%)`,
            }}
          >
            {carouselImages.map((image, index) => (
              <div key={index} className="membership-hero-image-wrapper">
                <img 
                  src={image} 
                  alt={`Membership hero ${index + 1}`}
                  className="membership-hero-image"
                />
                <div className="membership-hero-overlay"></div>
              </div>
            ))}
          </div>
        </div>
        <div className="membership-hero-content">
          <div className="container-max-content">
            <nav className="breadcrumb">
              <Link to="/">Home</Link>
              <span> / </span>
              <span>Membership</span>
            </nav>
            <h1 className="membership-hero-title">Join the Club</h1>
            <h2 className="membership-hero-subtitle">Your Home Away from Campus</h2>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="membership-content">
        <div className="container-max-content">
          {/* Introduction Section */}
          <section className="membership-intro">
            <p className="intro-text">
              UniLife fosters a dynamic community that reflects the spirit of university life. 
              Members enjoy exclusive access to clubs, diverse networking opportunities, and a range of events—from 
              academic talks and performances to social gatherings and professional development workshops. 
              Join us to connect with fellow students, alumni, and faculty while participating in enriching 
              programs for all interests.
            </p>
          </section>

          {/* Accordion Section */}
          <section className="membership-accordion-section">
            <div className="accordion-item">
              <button
                className={`accordion-header ${activeAccordion === 0 ? 'active' : ''}`}
                onClick={() => toggleAccordion(0)}
              >
                <span>General Membership Eligibility</span>
                <span className="accordion-icon">{activeAccordion === 0 ? '−' : '+'}</span>
              </button>
              {activeAccordion === 0 && (
                <div className="accordion-content">
                  <p>Applicants for standard membership must meet one of the following eligibility requirements:</p>
                  <ul className="eligibility-list">
                    <li>Current university or college students enrolled in degree programs</li>
                    <li>University graduates (alumni) from any institution</li>
                    <li>Professionals and mentors interested in guiding students</li>
                    <li>Student organization leaders and advisors</li>
                    <li>Former students who were in good standing for at least one academic year</li>
                  </ul>
                  <p className="note-text">
                    <strong>Note:</strong> This platform is open to students from all universities and colleges. 
                    Guest access may be available for specific events. Contact us for more information.
                  </p>
                </div>
              )}
            </div>

            <div className="accordion-item">
              <button
                className={`accordion-header ${activeAccordion === 1 ? 'active' : ''}`}
                onClick={() => toggleAccordion(1)}
              >
                <span>Regular Membership Application/Timeline</span>
                <span className="accordion-icon">{activeAccordion === 1 ? '−' : '+'}</span>
              </button>
              {activeAccordion === 1 && (
                <div className="accordion-content">
                  <p>
                    After you create an account and verify your student or alumni status, you will have 
                    immediate access to the platform. Your membership status will be confirmed within 24-48 hours. 
                    Contact our support team at <a href="mailto:support@campusconnect.edu">support@campusconnect.edu</a> with any questions.
                  </p>
                  {!isAuthenticated && (
                    <Link to="/register" className="btn btn-primary">
                      Start Your Application
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="accordion-item">
              <button
                className={`accordion-header ${activeAccordion === 2 ? 'active' : ''}`}
                onClick={() => toggleAccordion(2)}
              >
                <span>Rejoining the Platform</span>
                <span className="accordion-icon">{activeAccordion === 2 ? '−' : '+'}</span>
              </button>
              {activeAccordion === 2 && (
                <div className="accordion-content">
                  <p>
                    For members who previously deactivated their accounts and wish to reactivate, 
                    simply log in with your existing credentials. Your previous memberships and activity 
                    history will be restored. For inquiries, contact <a href="mailto:support@campusconnect.edu">support@campusconnect.edu</a>.
                  </p>
                </div>
              )}
            </div>

            <div className="accordion-item">
              <button
                className={`accordion-header ${activeAccordion === 3 ? 'active' : ''}`}
                onClick={() => toggleAccordion(3)}
              >
                <span>Membership Benefits & Features</span>
                <span className="accordion-icon">{activeAccordion === 3 ? '−' : '+'}</span>
              </button>
              {activeAccordion === 3 && (
                <div className="accordion-content">
                  <p>All memberships include access to:</p>
                  <ul className="benefits-list">
                    <li><FaUsers /> Join and create unlimited clubs</li>
                    <li><FaCalendar /> Register for and create events</li>
                    <li><FaBullhorn /> Post and view announcements</li>
                    <li><FaHeart /> Like and comment on content</li>
                    <li><FaMapMarkerAlt /> Use the Meet Up map feature</li>
                    <li>Access to exclusive member-only content</li>
                    <li>Networking opportunities with peers</li>
                    <li>Career development resources</li>
                  </ul>
                  <p className="note-text">
                    <strong>Note:</strong> Premium features and advanced analytics may require additional subscriptions. 
                    Contact us for enterprise and organization pricing.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Standard Membership Categories */}
          <section className="membership-categories">
            <h2 className="section-title">Standard Membership Categories</h2>
            
            {membershipCategories.map((category, index) => (
              <div key={index} className="membership-category-card">
                <div className="category-header">
                  <h3 className="category-title">{category.title}</h3>
                  <p className="category-description">{category.description}</p>
                </div>
                
                <div className="category-content">
                  <div className="dues-table-container">
                    <table className="dues-table">
                      <thead>
                        <tr>
                          <th>Membership Tier</th>
                          <th>Annual Dues</th>
                        </tr>
                      </thead>
                      <tbody>
                        {category.dues.map((due, idx) => (
                          <tr key={idx}>
                            <td>{due.years}</td>
                            <td>{due.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  
                  <div className="benefits-section">
                    <h4 className="benefits-title">Benefits Include:</h4>
                    <ul className="benefits-list">
                      {category.benefits.map((benefit, idx) => (
                        <li key={idx}>
                          <FaCheck className="check-icon" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>
                  
                  <div className="category-action">
                    {isAuthenticated ? (
                      <Link to="/clubs" className="btn btn-primary">
                        Browse Clubs
                      </Link>
                    ) : (
                      <Link to="/register" className="btn btn-primary">
                        Apply Online
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </section>

          {/* Special Membership Categories */}
          <section className="special-membership-categories">
            <h2 className="section-title" style={{ textAlign: 'center' }}>Special Membership Categories</h2>
            
            <div className="special-categories-grid">
              {specialCategories.map((category, index) => (
                <div key={index} className="special-category-card">
                  <div className="card-body">
                    <div className="card-text">
                      <h3 className="special-category-title">{category.title}</h3>
                      <p className="special-category-description">{category.description}</p>
                      {category.hasButton && (
                        <div className="special-category-action">
                          <Link to={category.buttonLink || '/register'} className="btn btn-primary">
                            {category.buttonText || 'Apply Online'}
                          </Link>
                        </div>
                      )}
                      {category.contactInfo && (
                        <p className="special-category-contact">
                          Please contact <a href="mailto:support@campusconnect.edu">support@campusconnect.edu</a> for additional details.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Contact Section */}
          <section className="membership-contact">
            <div className="contact-card">
              <h3 className="contact-title">Questions About Membership?</h3>
              <p className="contact-text">
                Our membership team is here to help. Contact us for more information about eligibility, 
                benefits, or to schedule a consultation.
              </p>
              <div className="contact-actions">
                <a href="mailto:support@campusconnect.edu" className="btn btn-primary">
                  Contact Us
                </a>
                <Link to="/register" className="btn btn-outline">
                  Create Account
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Membership;

