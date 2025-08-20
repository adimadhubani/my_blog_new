'use client'



import React from 'react'
import { signOut, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { useAuth } from '@/context/AuthContext';

const Footer = () => {
    const currentUser=useAuth();


    const handleGoogleSignIn = async () => {
        try {
          await signInWithPopup(auth, provider);
          router.push('/dashboard');
          toast.success('Signed in with Google successfully');
        } catch (error) {
          toast.error(error.message);
        }
      };
  return (
    <div>
      {/* Call to Action */}
 {!currentUser && (
          <section className="text-center py-16 bg-muted/50 rounded-lg mb-16">
            <h3 className="text-2xl font-bold mb-4">Ready to Share Your Story?</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Join thousands of writers who are already sharing their thoughts and connecting with readers worldwide.
            </p>
            <Button size="lg" onClick={handleGoogleSignIn} className="gap-2">
              <User className="h-5 w-5" />
              Get Started with Google
            </Button>
          </section>
        )}
    </div>
  )
}

export default Footer
