import React, { useState } from 'react';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import './LikeButton.css';

function LikeButton({ 
  initialLiked = false, 
  initialCount = 0, 
  onLike, 
  onUnlike,
  vertical = false,
  size = 'medium'
}) {
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialCount);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isAnimating) return;

    setIsAnimating(true);

    try {
      if (isLiked) {
        setIsLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
        if (onUnlike) {
          await onUnlike();
        }
      } else {
        setIsLiked(true);
        setLikeCount(prev => prev + 1);
        if (onLike) {
          await onLike();
        }
      }
    } catch (error) {
      // Revert on error
      setIsLiked(!isLiked);
      setLikeCount(prev => isLiked ? prev + 1 : Math.max(0, prev - 1));
      console.error('Error toggling like:', error);
    } finally {
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  return (
    <button
      className={`like-button ${vertical ? 'like-button-vertical' : ''} ${isLiked ? 'liked' : ''} ${isAnimating ? 'animating' : ''} size-${size}`}
      onClick={handleClick}
      aria-label={isLiked ? 'Unlike' : 'Like'}
      aria-pressed={isLiked}
    >
      {isLiked ? (
        <FaHeart className="like-icon filled" />
      ) : (
        <FaRegHeart className="like-icon outline" />
      )}
      {likeCount > 0 && (
        <span className="like-count">{likeCount}</span>
      )}
    </button>
  );
}

export default LikeButton;

