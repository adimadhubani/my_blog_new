'use client'
import { useState } from 'react';

export default function CommentForm({ onSubmit, loading }) {
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (comment.trim()) {
      onSubmit(comment);
      setComment('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <textarea
        className="w-full px-3 py-2 border rounded"
        rows="3"
        placeholder="Write your comment..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        disabled={loading}
      />
      <button
        type="submit"
        className="mt-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:bg-blue-300"
        disabled={loading || !comment.trim()}
      >
        {loading ? 'Posting...' : 'Post Comment'}
      </button>
    </form>
  );
}