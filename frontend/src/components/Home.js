import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import ImageCarousel from './ImageCarousel';
import './Home.css';

// Import carousel images
import carousel1 from '../assets/carousel-1.jpg';
import carousel2 from '../assets/carousel-2.jpg';
import carousel3 from '../assets/carousel-3.jpg';
import carousel4 from '../assets/carousel-4.jpg';
import carousel5 from '../assets/carousel-5.jpg';

// Import gallery images
import gallery1 from '../assets/gallery-1.jpg';
import gallery2 from '../assets/gallery-2.jpg';
import gallery3 from '../assets/gallery-3.jpg';
import gallery4 from '../assets/gallery-4.jpg';
import gallery5 from '../assets/gallery-5.jpg';
import gallery6 from '../assets/gallery-6.jpg';

function Home() {
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [isTestimonialTransitioning, setIsTestimonialTransitioning] = useState(false);
  const welcomeRef = useRef(null);
  const experiencesRef = useRef(null);
  const testimonialsRef = useRef(null);
  const [visibleSections, setVisibleSections] = useState({
    welcome: false,
    experiences: false,
    testimonials: false,
  });

  // Use all local carousel images
  const carouselImages = [
    carousel1,
    carousel2,
    carousel3,
    carousel4,
    carousel5,
  ];

  const heroContent = {
    title: 'Welcome to Campus Connect',
    subtitle: 'Your gateway to university clubs, events, and community',
    buttonText: 'Get Started',
    onButtonClick: () => window.location.href = '/register',
  };

  // Testimonials with "Member for X months" format
  const testimonials = [
    {
      text: 'Campus Connect has transformed my university experience. I found amazing clubs and made lifelong friends!',
      member: 'MEMBER FOR 18 MONTHS, SJ',
    },
    {
      text: 'The event discovery feature is incredible. I never miss an important event anymore.',
      member: 'MEMBER FOR 19 MONTHS, MC',
    },
    {
      text: 'Love how easy it is to connect with other students and organize meetups!',
      member: 'MEMBER FOR 25 MONTHS, ER',
    },
    {
      text: 'As always, it was an absolutely outstanding experience. The service is unparalleled relative to other platforms.',
      member: 'MEMBER FOR 12 MONTHS, AB',
    },
  ];

  // Scroll-triggered animations
  useEffect(() => {
    const observers = [];
    
    const observerOptions = {
      threshold: 0.2,
      rootMargin: '0px 0px -100px 0px',
    };

    const handleIntersection = (entries, sectionName) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setVisibleSections((prev) => ({
            ...prev,
            [sectionName]: true,
          }));
        }
      });
    };

    if (welcomeRef.current) {
      const observer = new IntersectionObserver(
        (entries) => handleIntersection(entries, 'welcome'),
        observerOptions
      );
      observer.observe(welcomeRef.current);
      observers.push(observer);
    }

    if (experiencesRef.current) {
      const observer = new IntersectionObserver(
        (entries) => handleIntersection(entries, 'experiences'),
        observerOptions
      );
      observer.observe(experiencesRef.current);
      observers.push(observer);
    }

    if (testimonialsRef.current) {
      const observer = new IntersectionObserver(
        (entries) => handleIntersection(entries, 'testimonials'),
        observerOptions
      );
      observer.observe(testimonialsRef.current);
      observers.push(observer);
    }

    return () => {
      observers.forEach((observer) => observer.disconnect());
    };
  }, []);

  // Auto-rotate testimonials with smooth transition
  useEffect(() => {
    const interval = setInterval(() => {
      setIsTestimonialTransitioning(true);
      setTimeout(() => {
        setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
        setTimeout(() => setIsTestimonialTransitioning(false), 50);
      }, 300);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  const handleTestimonialPrev = () => {
    setIsTestimonialTransitioning(true);
    setTimeout(() => {
      setTestimonialIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
      setTimeout(() => setIsTestimonialTransitioning(false), 50);
    }, 300);
  };

  const handleTestimonialNext = () => {
    setIsTestimonialTransitioning(true);
    setTimeout(() => {
      setTestimonialIndex((prev) => (prev + 1) % testimonials.length);
      setTimeout(() => setIsTestimonialTransitioning(false), 50);
    }, 300);
  };

  const handleTestimonialDot = (index) => {
    if (index !== testimonialIndex) {
      setIsTestimonialTransitioning(true);
      setTimeout(() => {
        setTestimonialIndex(index);
        setTimeout(() => setIsTestimonialTransitioning(false), 50);
      }, 300);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Carousel */}
      <ImageCarousel 
        images={carouselImages} 
        heroContent={heroContent}
        showControls={true}
      />

      {/* Section 1: Harvard's History Style - Two Column */}
      <section 
        ref={welcomeRef}
        className={`home-section home-section-welcome ${visibleSections.welcome ? 'revealed' : ''}`}
      >
        <div className="container-welcome">
          <div className="welcome-area">
            <div className="welcome-img-area">
              <div className="welcome-img1">
                <img src={gallery1} alt="Campus Connect History" />
              </div>
            </div>
            <div className="welcome-text-area">
              <div className="welcome-text-small-heading">Campus Connect's History</div>
              <h2 className="welcome-text-heading">Founded in 2024</h2>
              <p className="welcome-text-description">
                Campus Connect, founded by students, fosters the fellowship of university life in the heart of your campus. 
                Members enjoy access to clubs, events, announcements, and a variety of programs and activities that connect 
                students across universities.
              </p>
              <Link to="/clubs" className="content-btn">
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Unique Experiences, Exceptional Service */}
      <section 
        ref={experiencesRef}
        className={`home-section home-section-experiences ${visibleSections.experiences ? 'revealed' : ''}`}
      >
        <div className="container-max-content">
          <h2 className="experiences-title">Unique Experiences, Exceptional Service</h2>
          <p className="experiences-description">
            At Campus Connect, we offer a welcoming atmosphere and unparalleled service. Every visit is a memorable experience, 
            with members enjoying a variety of services and amenities.
          </p>
          <div className="experiences-grid">
            <div className="experience-card">
              <div className="experience-image-container">
                <img src={gallery2} alt="Explore Clubs" className="experience-image" />
                <div className="experience-overlay">
                  <p className="experience-overlay-text">Discover student organizations and find your community.</p>
                  <Link to="/clubs" className="experience-overlay-link">View More</Link>
                </div>
              </div>
              <h3 className="experience-label">Explore Clubs</h3>
            </div>
            <div className="experience-card">
              <div className="experience-image-container">
                <img src={gallery3} alt="Join Events" className="experience-image" />
                <div className="experience-overlay">
                  <p className="experience-overlay-text">Stay updated with upcoming events and activities.</p>
                  <Link to="/events" className="experience-overlay-link">View More</Link>
                </div>
              </div>
              <h3 className="experience-label">Join Events</h3>
            </div>
            <div className="experience-card">
              <div className="experience-image-container">
                <img src={gallery4} alt="Announcements" className="experience-image" />
                <div className="experience-overlay">
                  <p className="experience-overlay-text">Get the latest news and updates from your clubs.</p>
                  <Link to="/announcements" className="experience-overlay-link">View More</Link>
                </div>
              </div>
              <h3 className="experience-label">Announcements</h3>
            </div>
            <div className="experience-card">
              <div className="experience-image-container">
                <div className="experience-multi-image">
                  <img src={gallery5} alt="Member Programs 1" className="experience-multi-img" />
                  <img src={gallery6} alt="Member Programs 2" className="experience-multi-img" />
                  <img src={gallery1} alt="Member Programs 3" className="experience-multi-img" />
                </div>
                <div className="experience-overlay">
                  <p className="experience-overlay-text">Wide range of events, programs, and special interest groups.</p>
                  <Link to="/membership" className="experience-overlay-link">View More</Link>
                </div>
              </div>
              <h3 className="experience-label">Member Programs</h3>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Testimonials Carousel */}
      <section 
        ref={testimonialsRef}
        className={`home-section home-section-testimonials ${visibleSections.testimonials ? 'revealed' : ''}`}
      >
        <div className="container-testimonials">
          <div className="testimonial-icon">
            <svg width="41" height="16" viewBox="0 0 41 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.032 22.8C16.4987 22.8 16.232 22.5667 16.232 22.1C16.232 21.7 16.4987 21.1333 17.032 20.4C17.4987 19.7333 18.0654 18.9 18.732 17.9C19.332 16.9 19.8987 15.8 20.432 14.6C20.8987 13.4 21.132 12.1333 21.132 10.8C21.132 9.46667 20.8987 8.2 20.432 7C19.8987 5.8 19.332 4.7 18.732 3.7C18.0654 2.7 17.4987 1.86667 17.032 1.2C16.4987 0.533333 16.232 0.2 16.232 0.2C16.232 0.2 16.4987 0.466667 17.032 1.1C17.4987 1.73333 18.0654 2.53333 18.732 3.5C19.332 4.46667 19.8987 5.53333 20.432 6.7C20.8987 7.86667 21.132 9.06667 21.132 10.3C21.132 11.5333 20.8987 12.7333 20.432 13.9C19.8987 15.0667 19.332 16.1333 18.732 17.1C18.0654 18.0667 17.4987 18.8667 17.032 19.5C16.4987 20.1333 16.232 20.4667 16.232 20.5C16.232 20.5333 16.4987 20.8 17.032 21.4C17.4987 22 18.0654 22.8333 18.732 23.9C19.332 24.9 19.8987 26 20.432 27.2C20.8987 28.4 21.132 29.6667 21.132 31C21.132 32.3333 20.8987 33.6 20.432 34.8C19.8987 36 19.332 37.1 18.732 38.1C18.0654 39.1 17.4987 39.9333 17.032 40.6C16.4987 41.2667 16.232 41.6 16.232 41.6C16.232 41.6 16.4987 41.3333 17.032 40.7C17.4987 40.0667 18.0654 39.2667 18.732 38.3C19.332 37.3333 19.8987 36.2667 20.432 35.1C20.8987 33.9333 21.132 32.7333 21.132 31.5C21.132 30.2667 20.8987 29.0667 20.432 27.9C19.8987 26.7333 19.332 25.6667 18.732 24.7C18.0654 23.7333 17.4987 22.9333 17.032 22.3C16.4987 21.6667 16.232 21.3333 16.232 21.3C16.232 21.2667 16.4987 21 17.032 20.4Z" fill="#212121"/>
              <path d="M0.232 22.8C-0.301333 22.8 -0.568 22.5667 -0.568 22.1C-0.568 21.7 -0.301333 21.1333 0.232 20.4C0.698667 19.7333 1.26533 18.9 1.932 17.9C2.532 16.9 3.09867 15.8 3.632 14.6C4.09867 13.4 4.332 12.1333 4.332 10.8C4.332 9.46667 4.09867 8.2 3.632 7C3.09867 5.8 2.532 4.7 1.932 3.7C1.26533 2.7 0.698667 1.86667 0.232 1.2C-0.301333 0.533333 -0.568 0.2 -0.568 0.2C-0.568 0.2 -0.301333 0.466667 0.232 1.1C0.698667 1.73333 1.26533 2.53333 1.932 3.5C2.532 4.46667 3.09867 5.53333 3.632 6.7C4.09867 7.86667 4.332 9.06667 4.332 10.3C4.332 11.5333 4.09867 12.7333 3.632 13.9C3.09867 15.0667 2.532 16.1333 1.932 17.1C1.26533 18.0667 0.698667 18.8667 0.232 19.5C-0.301333 20.1333 -0.568 20.4667 -0.568 20.5C-0.568 20.5333 -0.301333 20.8 0.232 21.4C0.698667 22 1.26533 22.8333 1.932 23.9C2.532 24.9 3.09867 26 3.632 27.2C4.09867 28.4 4.332 29.6667 4.332 31C4.332 32.3333 4.09867 33.6 3.632 34.8C3.09867 36 2.532 37.1 1.932 38.1C1.26533 39.1 0.698667 39.9333 0.232 40.6C-0.301333 41.2667 -0.568 41.6 -0.568 41.6C-0.568 41.6 -0.301333 41.3333 0.232 40.7C0.698667 40.0667 1.26533 39.2667 1.932 38.3C2.532 37.3333 3.09867 36.2667 3.632 35.1C4.09867 33.9333 4.332 32.7333 4.332 31.5C4.332 30.2667 4.09867 29.0667 3.632 27.9C3.09867 26.7333 2.532 25.6667 1.932 24.7C1.26533 23.7333 0.698667 22.9333 0.232 22.3C-0.301333 21.6667 -0.568 21.3333 -0.568 21.3C-0.568 21.2667 -0.301333 21 0.232 20.4Z" fill="#212121"/>
            </svg>
          </div>
          <h2 className="testimonial-heading">TESTIMONIALS</h2>
          <div className="testimonial-slider">
            <button 
              className="testimonial-nav testimonial-nav-prev"
              onClick={handleTestimonialPrev}
              aria-label="Previous testimonial"
            >
              <svg width="41" height="16" viewBox="0 0 41 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0.292893 8.70711C-0.0976311 8.31659 -0.0976311 7.68342 0.292893 7.2929L6.65685 0.928935C7.04738 0.538411 7.68054 0.538411 8.07107 0.928935C8.46159 1.31946 8.46159 1.95262 8.07107 2.34315L2.41421 8L8.07107 13.6569C8.46159 14.0474 8.46159 14.6805 8.07107 15.0711C7.68054 15.4616 7.04738 15.4616 6.65685 15.0711L0.292893 8.70711ZM41 9H1V7H41V9Z" fill="#1C0A09"/>
              </svg>
            </button>
            <div className={`testimonial-content ${isTestimonialTransitioning ? 'transitioning' : ''}`}>
              <p className="testimonial-text">"{testimonials[testimonialIndex].text}"</p>
              <p className="testimonial-member">{testimonials[testimonialIndex].member}</p>
            </div>
            <button 
              className="testimonial-nav testimonial-nav-next"
              onClick={handleTestimonialNext}
              aria-label="Next testimonial"
            >
              <svg width="41" height="16" viewBox="0 0 41 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M40.7071 8.70711C41.0976 8.31659 41.0976 7.68342 40.7071 7.2929L34.3431 0.928935C33.9526 0.538411 33.3195 0.538411 32.9289 0.928935C32.5384 1.31946 32.5384 1.95262 32.9289 2.34315L38.5858 8L32.9289 13.6569C32.5384 14.0474 32.5384 14.6805 32.9289 15.0711C33.3195 15.4616 33.9526 15.4616 34.3431 15.0711L40.7071 8.70711ZM0 7H40V9H0V7Z" fill="#1C0A09"/>
              </svg>
            </button>
          </div>
          <div className="testimonial-dots">
            {testimonials.map((_, index) => (
              <button
                key={index}
                className={`testimonial-dot ${index === testimonialIndex ? 'active' : ''}`}
                onClick={() => handleTestimonialDot(index)}
                aria-label={`Go to testimonial ${index + 1}`}
              />
            ))}
          </div>
          <div className="testimonial-connect">
            <Link to="/register">Connect with Us</Link>
          </div>
        </div>
      </section>

      {/* Section 4: Call-to-Action */}
      <section className="home-section home-section-cta">
        <div className="container-max-content">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Get Started?</h2>
            <p className="cta-subtitle">
              Join Campus Connect today and start connecting with your university community
            </p>
            <div className="cta-buttons">
              <Link to="/register" className="btn btn-primary btn-large">
                Create Account
              </Link>
              <Link to="/login" className="btn btn-outline btn-large">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Home;
