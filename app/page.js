'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/firebase';
import BlogCard from '@/components/BlogCard';
import { useAuth } from '@/context/AuthContext';
import {  Filter } from "lucide-react"
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/firebase';
import { User } from 'lucide-react';
import { toast } from 'react-toastify';
import { PenTool } from 'lucide-react';

// Define your categories
const categories = [
  'Technology',
  'Travel',
  'Food',
  'Lifestyle',
  'Health',
  'Business',
  'Entertainment'
];

export default function Home() {
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCategories, setShowCategories] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const { currentUser } = useAuth();
  const router = useRouter();
  const provider = new GoogleAuthProvider();


  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
      toast.success('Signed in with Google successfully');
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const blogsRef = collection(db, 'blogs');
        const q = query(blogsRef, orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        
        const blogsData = [];
        querySnapshot.forEach((doc) => {
          blogsData.push({ id: doc.id, ...doc.data() });
        });
        
        setBlogs(blogsData);
        setFilteredBlogs(blogsData);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching blogs:', error);
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  // Filter blogs based on selected categories
  useEffect(() => {
    if (selectedCategories.length === 0) {
      setFilteredBlogs(blogs);
    } else {
      const filtered = blogs.filter(blog => 
        blog.categories && selectedCategories.some(cat => blog.categories.includes(cat))
      );
      setFilteredBlogs(filtered);
    }
  }, [selectedCategories, blogs]);

  const toggleCategory = (category) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 ">
      {/* Main content */}
      <main className="flex-1">
      {/* Hero Section */}
      <section className="text-center py-12 mb-12">
          <h2 className="text-4xl md:text-6xl font-bold mb-4">
            Discover Amazing
            <span className="text-primary"> Stories</span>
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join our community of writers and readers. Share your thoughts, discover new perspectives, and engage with
            content that matters.
          </p>

          {auth && (
            <Link  href="/blogs/create">
            <Button size="lg"  className="gap-2">
              <PenTool className="h-5 w-5" />
              Start Writing Today
            </Button>
            </Link>
          )}
          
        </section>

         {/* Search and Filters */}
         <section className="mb-8 ">
          
            <div className="flex items-center gap-2 ">
              <Filter onClick={clearFilters} className="h-10 w-8 text-muted-foreground" />
            
              <div className="flex gap-2 flex-wrap">
                {categories.map((category) => (
                  <Button
                    key={category}
                    variant={selectedCategories.includes(category) ? "default" : "outline"}

                    size="sm"
                    onClick={() => toggleCategory(category)}
                    
                  >
                    {category}
                  </Button>
                ))}
              </div>
            </div>
          
        </section>
        
        {loading ? (
          <div className="flex justify-center items-center min-h-[300px]">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : filteredBlogs.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">
              {selectedCategories.length > 0 
                ? 'No blogs found in selected categories. Try different filters.'
                : 'No blogs found. Be the first to create one!'}
            </p>
            {selectedCategories.length > 0 && (
              <button 
                onClick={clearFilters}
                className="mt-4 text-blue-600 hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        ) : (
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

{filteredBlogs.map((blog) => (
  <Link href={`/blogs/${blog.id}`} key={blog.id} className="block">
    <BlogCard blog={blog} />
  </Link>
))}
          </div>
        )}

 
 {/* {!currentUser && ( */}
        {auth?
          <section className="text-center py-16 bg-muted/80 rounded-lg mb-16 mt-12">
            <h3 className="text-2xl font-bold mb-4">Ready to Share Your Story?</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Join thousands of writers who are already sharing their thoughts and connecting with readers worldwide.
            </p>
            <Button size="lg" onClick={handleGoogleSignIn} className="gap-2">
              <User className="h-5 w-5" />
              Get Started with Google
            </Button>
          </section>
        
   :""}

    {/* Footer */}
      <footer className="border-t bg-muted/50 w-full">
        <div className="w-full max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2024 BlogSpace. Built with Next.js and modern web technologies.</p>
          </div>
        </div>
      </footer>

      </main>

      {/* Categories sidebar - shown on desktop, toggleable on mobile */}
      {/* <aside className={`md:block ${showCategories ? 'block' : 'hidden'} w-full md:w-64`}>
        <div className="bg-white p-6 rounded-lg shadow-md sticky top-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">Categories</h2>
            <button 
              onClick={() => setShowCategories(false)}
              className="md:hidden text-gray-500 hover:text-gray-700"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => toggleCategory(category)}
                className={`w-full text-left px-3 py-2 rounded-lg ${
                  selectedCategories.includes(category)
                    ? 'bg-blue-100 text-blue-800'
                    : 'hover:bg-gray-100'
                }`}
              >
                {category}
                {selectedCategories.includes(category) && (
                  <span className="ml-2 text-blue-600">✓</span>
                )}
              </button>
            ))}
          </div>
          
          {selectedCategories.length > 0 && (
            <button
              onClick={clearFilters}
              className="mt-4 w-full bg-gray-200 hover:bg-gray-300 px-3 py-2 rounded-lg"
            >
              Clear Filters
            </button>
          )}
        </div>
      </aside> */}



        



      
    </div>


    
       
  );
}