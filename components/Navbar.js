'use client'
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '@/firebase';
import { toast } from 'react-toastify';
import { useState } from 'react';

export default function Navbar() {
  const { currentUser } = useAuth();
  const router = useRouter();
  const provider = new GoogleAuthProvider();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, provider);
      router.push('/dashboard');
      toast.success('Signed in with Google successfully');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/');
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error(error.message);
    }
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-white text-black p-4 shadow-lg z-50 border-b  backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link 
          href="/" 
          className="flex items-center text-2xl font-bold hover:scale-105 transition-transform duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
          </svg>
          BlogSpace
        </Link>

        {/* Hamburger for mobile */}
        <button 
          className="md:hidden block text-black focus:outline-none"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

        {/* Links (desktop) */}
        <div className="hidden md:flex space-x-6 items-center">
          <Link href="/" className="px-3 py-2 rounded-md hover:scale-105 transition-colors">Home</Link>
          {currentUser ? (
            <>
              <Link href="/dashboard" className="px-3 py-2 rounded-md hover:scale-105 transition-colors">Dashboard</Link>
              <Link href="/blogs/create" className="px-3 py-2 rounded-md hover:scale-105 transition-colors">Create Blog</Link>
              <div className="flex items-center space-x-3">
                {currentUser.photoURL && (
                  <img src={currentUser.photoURL} alt="User profile" className="w-8 h-8 rounded-full border-2 border-white" />
                )}
                <button onClick={handleLogout} className="bg-black text-white px-4 py-2 rounded-full text-sm font-medium hover:bg-gray-800">
                  Logout
                </button>
              </div>
            </>
          ) : (
            <button onClick={handleGoogleSignIn} className="bg-white text-blue-600 px-4 py-2 rounded-full hover:bg-gray-100 shadow-md">
              Continue with Google
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden mt-4 space-y-3 bg-white px-4 py-3 shadow-lg rounded-lg">
          <Link href="/" className="block px-3 py-2 rounded-md hover:bg-gray-100">Home</Link>
          {currentUser ? (
            <>
              <Link href="/dashboard" className="block px-3 py-2 rounded-md hover:bg-gray-100">Dashboard</Link>
              <Link href="/blogs/create" className="block px-3 py-2 rounded-md hover:bg-gray-100">Create Blog</Link>
              <button onClick={handleLogout} className="w-full text-left px-3 py-2 rounded-md bg-black text-white hover:bg-gray-800">
                Logout
              </button>
            </>
          ) : (
            <button onClick={handleGoogleSignIn} className="w-full text-left px-3 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700">
              Continue with Google
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
