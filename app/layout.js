
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import './globals.css';
import { ToastContainer } from 'react-toastify';

import 'react-toastify/dist/ReactToastify.css';

export const metadata = {
  title: 'Blogging Website',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          {/* Navbar stays on top */}
          <Navbar />

          <ToastContainer position="bottom-right" />
        

          {/* Push content down so it doesn't overlap */}
          <main className="container mx-auto px-4 pt-20 ">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}

