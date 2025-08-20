'use client';
import React from 'react';
import { useRouter } from 'next/navigation';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from '@/firebase';
import { useAuth } from '@/context/AuthContext';
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const categories = [
  'Technology',
  'Travel',
  'Food',
  'Lifestyle',
  'Health',
  'Business',
  'Entertainment'
];

export default function EditBlog({ params }) {
  const router = useRouter();
  const { id } = React.use(params);
  const { currentUser } = useAuth();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState([]);

  useEffect(() => {
    const fetchBlog = async () => {
      if (id) {
        try {
          const blogRef = doc(db, 'blogs', id);
          const blogSnap = await getDoc(blogRef);
          
          if (blogSnap.exists()) {
            const blogData = blogSnap.data();
            
            if (currentUser?.uid !== blogData.userId) {
              toast.error('You can only edit your own blogs');
              router.push('/');
              return;
            }
            
            setTitle(blogData.title);
            setContent(blogData.content);
            setExcerpt(blogData.excerpt);
            setImageUrl(blogData.imageUrl || '');
            setSelectedCategories(blogData.categories || []);
            setLoading(false);
          } else {
            router.push('/');
          }
        } catch (error) {
          console.error('Error fetching blog:', error);
          toast.error('Failed to load blog');
          router.push('/');
        }
      }
    };
    
    fetchBlog();
  }, [id, router, currentUser]);

  const handleCategoryChange = (category) => {
    setSelectedCategories(prev =>
      prev.includes(category)
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (selectedCategories.length === 0) {
      toast.error('Please select at least one category');
      return;
    }

    setUpdating(true);

    try {
      let newImageUrl = imageUrl;
      
      if (image) {
        // Delete old image if exists
        if (imageUrl) {
          try {
            const oldImageRef = ref(storage, imageUrl);
            await deleteObject(oldImageRef);
          } catch (error) {
            console.error('Error deleting old image:', error);
          }
        }
        
        // Upload new image
        const storageRef = ref(storage, `blog-images/${Date.now()}-${image.name}`);
        await uploadBytes(storageRef, image);
        newImageUrl = await getDownloadURL(storageRef);
      }
      
      const blogRef = doc(db, 'blogs', id);
      await updateDoc(blogRef, {
        title,
        content,
        excerpt,
        categories: selectedCategories,
        imageUrl: newImageUrl,
        updatedAt: serverTimestamp()
      });
      
      toast.success('Blog updated successfully!');
      router.push(`/blogs/${id}`);
    } catch (error) {
      console.error('Error updating blog:', error);
      toast.error('Error updating blog');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6">Edit Blog Post</h1>
      
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-700 mb-2" htmlFor="title">Title*</label>
          <input
            type="text"
            id="title"
            className="w-full px-3 py-2 border rounded"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Categories*</label>
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                type="button"
                className={`px-3 py-1 rounded-full text-sm ${
                  selectedCategories.includes(category)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-800'
                }`}
                onClick={() => handleCategoryChange(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 mb-2" htmlFor="excerpt">Excerpt*</label>
          <textarea
            id="excerpt"
            className="w-full px-3 py-2 border rounded"
            rows={3}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            required
            maxLength={160}
            placeholder="Brief description of your post (max 160 characters)"
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-gray-700 mb-2" htmlFor="content">Content*</label>
          <textarea
            id="content"
            className="w-full px-3 py-2 border rounded"
            rows={10}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
        
        <div className="mb-6">
          <label className="block text-gray-700 mb-2">Featured Image</label>
          {imageUrl && (
            <div className="mb-3">
              <img 
                src={imageUrl} 
                alt="Current featured" 
                className="h-48 w-full object-cover rounded"
              />
              <button
                type="button"
                className="mt-2 text-sm text-red-600 hover:text-red-800"
                onClick={() => {
                  setImageUrl('');
                  setImage(null);
                }}
              >
                Remove Image
              </button>
            </div>
          )}
          <input
            type="file"
            accept="image/*"
            className="w-full px-3 py-2 border rounded"
            onChange={(e) => e.target.files && setImage(e.target.files[0])}
          />
          <p className="text-sm text-gray-500 mt-1">
            Recommended size: 1200x630 pixels
          </p>
        </div>
        
        <div className="flex justify-end gap-3">
          <button
            type="button"
            className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100"
            onClick={() => router.back()}
            disabled={updating}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-blue-300"
            disabled={updating}
          >
            {updating ? (
              <>
                <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                Updating...
              </>
            ) : (
              'Update Post'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}