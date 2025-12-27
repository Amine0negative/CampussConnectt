import React, { useState, useEffect } from 'react';
import './SplashScreen.css';
import logo from '../assets/logo.png';

function SplashScreen({ onComplete }) {
  const [isVisible, setIsVisible] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // Fade in (1s) → hold (3s) → fade out (1s) = 5s total
    const timer1 = setTimeout(() => {
      setIsAnimating(true); // Start fade out
    }, 4000); // After 4 seconds (1s fade in + 3s hold)

    const timer2 = setTimeout(() => {
      setIsVisible(false);
      // Notify parent component that splash is complete
      if (onComplete) {
        onComplete();
      }
    }, 5000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [onComplete]);

  const handleSkip = () => {
    setIsAnimating(true);
    setTimeout(() => {
      setIsVisible(false);
      if (onComplete) {
        onComplete();
      }
    }, 1000);
  };

  if (!isVisible) {
    return null;
  }

  return (
    <div 
      className={`splash-screen ${isAnimating ? 'fade-out' : 'fade-in'}`}
      onClick={handleSkip}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleSkip();
        }
      }}
      aria-label="Splash screen - Click to skip"
    >
      <div className="splash-content">
        <img src={logo} alt="Campus Connect Logo" className="splash-logo" />
        <p className="splash-skip">Click anywhere to skip</p>
      </div>
    </div>
  );
}

export default SplashScreen;

