import React, { useState } from 'react';
import { FaComment, FaReply } from 'react-icons/fa';
import LikeButton from './LikeButton';
import './CommentSection.css';

function CommentSection({ 
  comments = [], 
  onAddComment, 
  onReply, 
  onLikeComment,
  onDeleteComment,
  currentUserId,
  isAdmin = false,
  maxNestingLevel = 3
}) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      if (onAddComment) {
        await onAddComment(newComment);
        setNewComment('');
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  const handleSubmitReply = async (e, parentId) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    try {
      if (onReply) {
        await onReply(parentId, replyText);
        setReplyText('');
        setReplyingTo(null);
      }
    } catch (error) {
      console.error('Error replying to comment:', error);
    }
  };

  const renderComment = (comment, nestingLevel = 0) => {
    const canReply = nestingLevel < maxNestingLevel;
    const canDelete = currentUserId === comment.userId || isAdmin;

    return (
      <div key={comment.id} className={`comment-item comment-nesting-${nestingLevel}`}>
        <div className="comment-header">
          <img 
            src={comment.userAvatar || `https://ui-avatars.com/api/?name=${comment.userName}&size=32&background=A51C30&color=fff`}
            alt={comment.userName}
            className="comment-avatar"
          />
          <div className="comment-info">
            <span className="comment-author">{comment.userName}</span>
            <span className="comment-date">{comment.date}</span>
          </div>
        </div>
        <div className="comment-content">
          <p>{comment.content}</p>
        </div>
        <div className="comment-actions">
          <LikeButton
            initialLiked={comment.isLiked}
            initialCount={comment.likeCount || 0}
            onLike={() => onLikeComment && onLikeComment(comment.id)}
            onUnlike={() => onLikeComment && onLikeComment(comment.id)}
            size="small"
          />
          {canReply && (
            <button
              className="comment-reply-button"
              onClick={() => setReplyingTo(comment.id)}
            >
              <FaReply /> Reply
            </button>
          )}
          {canDelete && (
            <button
              className="comment-delete-button"
              onClick={() => onDeleteComment && onDeleteComment(comment.id)}
            >
              Delete
            </button>
          )}
        </div>
        {replyingTo === comment.id && (
          <form 
            className="comment-reply-form"
            onSubmit={(e) => handleSubmitReply(e, comment.id)}
          >
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="comment-reply-input"
              rows="2"
            />
            <div className="comment-reply-actions">
              <button type="submit" className="btn btn-primary btn-small">
                Post Reply
              </button>
              <button 
                type="button" 
                className="btn btn-secondary btn-small"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyText('');
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        {comment.replies && comment.replies.length > 0 && (
          <div className="comment-replies">
            {comment.replies.map(reply => renderComment(reply, nestingLevel + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="comment-section">
      <button
        className="comment-toggle-button"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <FaComment />
        <span>{comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}</span>
      </button>

      {isExpanded && (
        <div className="comment-content-area">
          <form className="comment-form" onSubmit={handleSubmitComment}>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="comment-input"
              rows="3"
            />
            <button type="submit" className="btn btn-primary btn-small">
              Post Comment
            </button>
          </form>

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="comment-empty">No comments yet. Be the first to comment!</p>
            ) : (
              comments.map(comment => renderComment(comment))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CommentSection;

