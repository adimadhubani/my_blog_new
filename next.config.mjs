/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: ['res.cloudinary.com'],
        // If you're using newer versions of Next.js, you might need this format instead:
        remotePatterns: [
          {
            protocol: 'https',
            hostname: 'res.cloudinary.com',
            pathname: '/dhj5uvzmb/image/upload/**',
          },
         
        ],
      },
};

export default nextConfig;
