'use client'
import { useAuth } from '../context/AuthContext';

export default function Comment({ comment }) {
  const { currentUser } = useAuth();

  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <div className="flex justify-between items-start mb-2">
        <div>
          <span className="font-semibold">{comment.userName}</span>
          <span className="text-gray-500 text-sm ml-2">
            {new Date(comment.createdAt?.toDate()).toLocaleString()}
          </span>
        </div>
        {currentUser?.uid === comment.userId && (
          <button className="text-red-500 text-sm">Delete</button>
        )}
      </div>
      <p>{comment.text}</p>
    </div>
  );
}