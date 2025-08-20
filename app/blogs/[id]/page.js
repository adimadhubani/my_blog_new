'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove, deleteDoc, collection, query, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Calendar, Eye, ArrowLeft, Send, PenTool } from "lucide-react";
import NextLink from "next/link";
import Image from 'next/image';

export default function BlogPostPage() {
  const router = useRouter();
  const params = useParams();
  const { currentUser } = useAuth();
  const id = params.id;
  
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    const fetchBlog = async () => {
      if (id) {
        try {
          const blogRef = doc(db, 'blogs', id);
          const blogSnap = await getDoc(blogRef);
          
          if (blogSnap.exists()) {
            const blogData = { id: blogSnap.id, ...blogSnap.data() };
            setBlog(blogData);
            
            // Fetch comments
            const commentsRef = collection(db, 'blogs', id, 'comments');
            const q = query(commentsRef, orderBy('createdAt', 'asc'));
            const querySnapshot = await getDocs(q);
            
            const commentsData = [];
            querySnapshot.forEach((doc) => {
              commentsData.push({ id: doc.id, ...doc.data() });
            });
            
            setComments(commentsData);
          } else {
            router.push('/');
          }
        } catch (error) {
          console.error('Error fetching blog:', error);
          toast.error('Error loading blog post');
        } finally {
          setLoading(false);
        }
      }
    };
    
    fetchBlog();
  }, [id, router, currentUser]);

  const handleLike = async () => {
    if (!currentUser) {
      toast.error('Please login to like this blog');
      return;
    }
    
    try {
      const blogRef = doc(db, 'blogs', id);
      
      if (blog.likes.includes(currentUser.uid)) {
        // Remove like
        await updateDoc(blogRef, {
          likes: arrayRemove(currentUser.uid)
        });
        setBlog(prev => ({
          ...prev,
          likes: prev.likes.filter(uid => uid !== currentUser.uid)
        }));
      } else {
        // Add like
        await updateDoc(blogRef, {
          likes: arrayUnion(currentUser.uid)
        });
        setBlog(prev => ({
          ...prev,
          likes: [...prev.likes, currentUser.uid]
        }));
      }
    } catch (error) {
      console.error('Error updating likes:', error);
      toast.error('Error updating likes');
    }
  };

  const handleDeleteBlog = async () => {
    if (!currentUser || currentUser.uid !== blog.userId) {
      toast.error('You can only delete your own blogs');
      return;
    }
    
    if (confirm('Are you sure you want to delete this blog?')) {
      try {
        await deleteDoc(doc(db, 'blogs', id));
        toast.success('Blog deleted successfully');
        router.push('/dashboard');
      } catch (error) {
        console.error('Error deleting blog:', error);
        toast.error('Error deleting blog');
      }
    }
  };

  const handleAddComment = async () => {
    if (!currentUser) {
      toast.error('Please login to comment');
      return;
    }
    
    if (!newComment.trim()) return;

    try {
      const commentsRef = collection(db, 'blogs', id, 'comments');
      await addDoc(commentsRef, {
        text: newComment,
        userId: currentUser.uid,
        userEmail: currentUser.email,
        userName: currentUser.displayName || currentUser.email.split('@')[0],
        userAvatar: currentUser.photoURL || '/generic-user-avatar.png',
        createdAt: serverTimestamp(),
        likes: []
      });
      
      toast.success('Comment added successfully');
      setNewComment("");
      
      // Refresh comments
      const q = query(commentsRef, orderBy('createdAt', 'asc'));
      const querySnapshot = await getDocs(q);
      const commentsData = [];
      querySnapshot.forEach((doc) => {
        commentsData.push({ id: doc.id, ...doc.data() });
      });
      setComments(commentsData);
    } catch (error) {
      console.error('Error adding comment:', error);
      toast.error('Error adding comment');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    // If it's a Firestore timestamp
    if (typeof dateString.toDate === 'function') {
      return dateString.toDate().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    }
    
    // If it's a string
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatRelativeTime = (dateString) => {
    if (!dateString) return '';
    
    let date;
    // If it's a Firestore timestamp
    if (typeof dateString.toDate === 'function') {
      date = dateString.toDate();
    } else {
      // If it's a string
      date = new Date(dateString);
    }
    
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));

    if (diffInHours < 1) return "Just now";
    if (diffInHours < 24) return `${diffInHours}h ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return formatDate(date);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">Loading blog post...</div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">Blog post not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        {/* Back Button */}
        <NextLink href="/">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
        </NextLink>

        {/* Article Header */}
        <article className="space-y-8">
          <header className="space-y-6">
          <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Badge variant="secondary">{blog.category}</Badge>
        <span className="text-sm text-muted-foreground">{blog.readTime || '5 min read'}</span>
        
        {/* Like Button positioned top right */}
        <div className="ml-auto">
          <Button 
            variant={blog.likes?.includes(currentUser?.uid) ? "default" : "outline"} 
            size="sm" 
            onClick={handleLike} 
            className="gap-2"
          >
            <span className={`h-4 w-4 ${blog.likes?.includes(currentUser?.uid) ? "text-red-500" : ""}`}>♥</span>
            {blog.likes?.length || 0}
          </Button>
        </div>
      </div>
      
      <h1 className="text-4xl md:text-5xl font-bold leading-tight">{blog.title}</h1>
      <p className="text-xl text-muted-foreground">{blog.excerpt}</p>
    </div>

            {/* Author and Meta */}
            <div className="flex items-center gap-4 clear-both">
              <Avatar className="h-12 w-12">
                <AvatarImage src={blog.authorAvatar || "/generic-user-avatar.png"} />
                <AvatarFallback>
                  {blog.authorName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="text-center">
                <p className="font-semibold">{blog.authorName}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {formatDate(blog.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="h-4 w-4" />
                    {blog.views || 0} views
                  </span>
                </div>
              </div>
            </div>





            {/* Like Button */}
            {/* <div className="flex justify-center">
              <Button 
                variant={blog.likes?.includes(currentUser?.uid) ? "default" : "outline"} 
                size="sm" 
                onClick={handleLike} 
                className="gap-2"
              >
                <span className={`h-4 w-4 ${blog.likes?.includes(currentUser?.uid) ? "text-red-500" : ""}`}>♥</span>
                {blog.likes?.length || 0}
              </Button>
            </div> */}

            {/* Featured Image */}
            {blog.imageUrl && (
              <div className="aspect-video overflow-hidden rounded-lg relative">
                <Image
                  src={blog.imageUrl}
                  alt={blog.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            )}
          </header>

          {/* Article Content */}
          <div className="prose prose-lg max-w-none">
            <div className="whitespace-pre-wrap">{blog.content}</div>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-2 justify-center">
            {blog.tags?.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>

          {/* Blog Actions for Author */}
          {currentUser?.uid === blog.userId && (
            <div className="flex gap-4 justify-center">
              <NextLink href={`/blogs/edit/${blog.id}`}>
                <Button variant="outline" className="gap-2">
                  <PenTool className="h-4 w-4" />
                  Edit Blog
                </Button>
              </NextLink>
              <Button variant="destructive" onClick={handleDeleteBlog} className="gap-2">
                Delete Blog
              </Button>
            </div>
          )}

          <Separator />

          {/* Comments Section */}
          <section className="space-y-6">
            <h2 className="text-2xl font-bold text-center">Comments ({comments.length})</h2>

            {/* Add Comment */}
            <Card>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={currentUser?.photoURL || "/generic-user-avatar.png"} />
                    <AvatarFallback>
                      {currentUser ? (
                        currentUser.displayName 
                          ? currentUser.displayName.split(' ').map(n => n[0]).join('')
                          : currentUser.email.split('@')[0].substring(0, 2).toUpperCase()
                      ) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 space-y-4">
                    <Textarea
                      placeholder="Share your thoughts..."
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      rows={3}
                    />
                    <div className="flex justify-end">
                      <Button onClick={handleAddComment} className="gap-2" disabled={!currentUser}>
                        <Send className="h-4 w-4" />
                        Post Comment
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Comments List */}
            <div className="space-y-6">
              {comments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No comments yet. Be the first to comment!</p>
              ) : (
                comments.map((comment) => (
                  <Card key={comment.id}>
                    <CardContent className="p-6">
                      <div className="space-y-4">
                        {/* Comment Header */}
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={comment.userAvatar || "/generic-user-avatar.png"} />
                            <AvatarFallback>
                              {comment.userName
                                .split(" ")
                                .map((n) => n[0])
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-sm">{comment.userName}</p>
                            <p className="text-xs text-muted-foreground">{formatRelativeTime(comment.createdAt)}</p>
                          </div>
                        </div>

                        {/* Comment Content */}
                        <p className="text-sm">{comment.text}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}