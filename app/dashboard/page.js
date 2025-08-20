'use client';

import { useEffect, useState } from 'react';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '@/context/AuthContext';
import BlogCard from '@/components/BlogCard';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

async function fetchUserBlogs(userId) {
  const blogsRef = collection(db, 'blogs');
  const q = query(blogsRef, where('userId', '==', userId));
  const querySnapshot = await getDocs(q);

  const blogsData = [];
  querySnapshot.forEach((doc) => {
    blogsData.push({ id: doc.id, ...doc.data() });
  });

  return blogsData;
}

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [userBlogs, setUserBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      setLoading(true);
      fetchUserBlogs(currentUser.uid)
        .then(data => {
          setUserBlogs(data);
          setLoading(false);
        })
        .catch(error => {
          console.error('Error fetching user blogs:', error);
          setLoading(false);
        });
    }
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h1 className="text-3xl font-bold mb-4">Please log in to access your dashboard</h1>
        <Link href="/login">
          <Button>Go to Login</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {currentUser.displayName || "User"} 👋</h1>
          <p className="text-muted-foreground">
            Here’s an overview of your blogging activity.
          </p>
        </div>
        <Link href="/blogs/create">
          <Button>Create New Blog</Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Total Blogs</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{userBlogs.length}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Latest Blog</CardTitle>
          </CardHeader>
          <CardContent>
            {userBlogs.length > 0 ? (
              <p className="truncate">{userBlogs[userBlogs.length - 1].title}</p>
            ) : (
              <p>No blogs yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Account Email</CardTitle>
          </CardHeader>
          <CardContent>
            <p>{currentUser.email}</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Blogs */}
      <h2 className="text-2xl font-semibold mb-4">Your Blogs</h2>
      {loading ? (
        <p>Loading your blogs...</p>
      ) : userBlogs.length === 0 ? (
        <p>
          You haven't created any blogs yet.{' '}
          <Link href="/blogs/create" className="text-blue-600 hover:underline">
            Create one now!
          </Link>
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userBlogs.map((blog) => (
            <BlogCard key={blog.id} blog={blog} />
          ))}
        </div>
      )}
    </div>
  );
}
