import React, { useState, useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { getPlaceholderImage } from '../utils/imageUtils';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import './ImageCarousel.css';

function ImageCarousel({ images = [], heroContent = null, showControls = true }) {
  const [isHovered, setIsHovered] = useState(false);
  const swiperRef = useRef(null);

  // Default images if none provided - use Harvard Club style placeholders
  const defaultImages = [
    getPlaceholderImage('carousel', 1),
    getPlaceholderImage('carousel', 2),
    getPlaceholderImage('carousel', 3),
    getPlaceholderImage('carousel', 4),
    getPlaceholderImage('carousel', 5),
  ];

  const carouselImages = images.length > 0 ? images : defaultImages;

  const handlePrev = () => {
    if (swiperRef.current) {
      swiperRef.current.slidePrev();
    }
  };

  const handleNext = () => {
    if (swiperRef.current) {
      swiperRef.current.slideNext();
    }
  };

  return (
    <div 
      className="image-carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Swiper
        modules={[Navigation, Pagination, Autoplay, EffectFade]}
        spaceBetween={0}
        slidesPerView={1}
        loop={true}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        effect="fade"
        fadeEffect={{
          crossFade: true,
        }}
        speed={500}
        pagination={{
          clickable: true,
          bulletClass: 'swiper-pagination-bullet-custom',
          bulletActiveClass: 'swiper-pagination-bullet-active-custom',
        }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        className="carousel-swiper"
      >
        {carouselImages.map((image, index) => (
          <SwiperSlide key={index} className="carousel-slide">
            <div className="carousel-image-container">
              <img 
                src={image} 
                alt={`Carousel slide ${index + 1}`}
                className="carousel-image"
                loading={index === 0 ? 'eager' : 'lazy'}
              />
              {/* Gradient Overlay */}
              <div className="carousel-gradient-overlay"></div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Hero Content Overlay */}
      {heroContent && (
        <div className="carousel-hero-content">
          {heroContent.title && (
            <h1 className="carousel-hero-title">{heroContent.title}</h1>
          )}
          {heroContent.subtitle && (
            <p className="carousel-hero-subtitle">{heroContent.subtitle}</p>
          )}
          {heroContent.buttonText && (
            <button 
              className="carousel-hero-button btn btn-primary btn-large"
              onClick={heroContent.onButtonClick}
            >
              {heroContent.buttonText}
            </button>
          )}
        </div>
      )}

      {/* Navigation Arrows */}
      {showControls && (
        <>
          <button
            className={`carousel-arrow carousel-arrow-left ${isHovered ? 'visible' : ''}`}
            onClick={handlePrev}
            aria-label="Previous slide"
          >
            <FaChevronLeft />
          </button>
          <button
            className={`carousel-arrow carousel-arrow-right ${isHovered ? 'visible' : ''}`}
            onClick={handleNext}
            aria-label="Next slide"
          >
            <FaChevronRight />
          </button>
        </>
      )}
    </div>
  );
}

export default ImageCarousel;

