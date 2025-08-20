'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { toast } from 'react-toastify';

import {
  Home,
  LayoutDashboard,
  PenTool,
  Save,
  Eye,
  Upload,
  Bold,
  Italic,
  List,
  ListOrdered,
  Quote,
  Code,
  ImageIcon,
  Users,
  LogOut,
  X,
  Plus,
  Settings,
} from "lucide-react";

import NextLink from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import 'react-toastify/dist/ReactToastify.css';

const availableCategories = [
  'Technology',
  'Travel',
  'Food',
  'Lifestyle',
  'Health',
  'Business',
  'Entertainment'
];

export default function CreateBlog() {
  const { currentUser } = useAuth();
  const router = useRouter();

  // Blog states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  const [featuredImage, setFeaturedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [activeTab, setActiveTab] = useState("write");
  const [loading, setLoading] = useState(false);

  // Cloudinary signature
  const generateSignature = async (timestamp) => {
    const response = await fetch('/api/cloudinary-sign', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ timestamp }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get signature');
    }
    return await response.json();
  };

  // Upload image to Cloudinary
  const uploadImage = async (file) => {
    const timestamp = Math.round(Date.now() / 1000);
    const { signature } = await generateSignature(timestamp);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', process.env.NEXT_PUBLIC_CLOUDINARY_API_KEY);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Upload failed: ${error}`);
    }

    const data = await response.json();
    return data.secure_url;
  };

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()]);
      setNewTag("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const insertFormatting = (format) => {
    const textarea = document.getElementById("content-editor") ;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);

    let formattedText = "";
    switch (format) {
      case "bold": formattedText = `**${selectedText || "bold text"}**`; break;
      case "italic": formattedText = `*${selectedText || "italic text"}*`; break;
      case "quote": formattedText = `> ${selectedText || "quote"}`; break;
      case "code": formattedText = `\`${selectedText || "code"}\``; break;
      case "link": formattedText = `[${selectedText || "link text"}](url)`; break;
      case "image": formattedText = `![alt text](image-url)`; break;
      case "list": formattedText = `- ${selectedText || "list item"}`; break;
      case "ordered-list": formattedText = `1. ${selectedText || "list item"}`; break;
      default: formattedText = selectedText;
    }

    const newContent = content.substring(0, start) + formattedText + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let imageUrl = "";
      if (featuredImage) {
        try {
          imageUrl = await uploadImage(featuredImage);
          toast.success("Image uploaded successfully!");
        } catch (uploadError) {
          console.error("Image upload error:", uploadError);
          toast.error(`Image upload failed: ${uploadError.message}`);
          return;
        }
      }

      if (!category) {
        toast.error("Please select a category");
        return;
      }

      const blogData = {
        title,
        content,
        excerpt,
        imageUrl,
        category,
        tags,
        userId: currentUser?.uid,
        authorName: currentUser?.displayName || currentUser?.email?.split("@")[0],
        createdAt: serverTimestamp(),
        likes: [],
        dislikes: [],
      };

      const docRef = await addDoc(collection(db, "blogs"), blogData);
      toast.success("Blog created successfully!");
      router.push(`/blogs/${docRef.id}`);
    } catch (error) {
      console.error("Error creating blog:", error);
      toast.error(`Error creating blog: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col bg-background">
      {/* Navigation Header */}
     
  
      {/* Main editor container */}
      <main className="flex-1 flex flex-col px-6 py-6">
        <h1 className="text-3xl font-bold mb-2 text-center">Create New Post</h1>
        <p className="text-muted-foreground mb-6 text-center">Share your thoughts with the world</p>
  
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col lg:flex-row gap-8">
          {/* Editor Section */}
          <div className="flex-1 space-y-6">
            <Input
              placeholder="Title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg font-semibold w-full"
            />
  
            <Textarea
              placeholder="Excerpt..."
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              rows={3}
              className="w-full"
            />
  
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
              <TabsList>
                <TabsTrigger value="write">Write</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
              </TabsList>
  
              <TabsContent value="write" className="flex-1 flex flex-col">
                {/* Formatting toolbar */}
                <div className="flex flex-wrap gap-1 p-2 border rounded-lg bg-muted/50">
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("bold")}><Bold className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("italic")}><Italic className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("quote")}><Quote className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("code")}><Code className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("image")}><ImageIcon className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("list")}><List className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => insertFormatting("ordered-list")}><ListOrdered className="h-4 w-4" /></Button>
                </div>
  
                {/* Full height text editor */}
                <Textarea
                  id="content-editor"
                  placeholder="Write in markdown..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 w-full resize-none"
                />
              </TabsContent>
  
              <TabsContent value="preview" className="flex-1">
                <Card className="h-full">
                  <CardContent className="p-6 overflow-y-auto h-full">
                    <h1 className="text-2xl font-bold">{title}</h1>
                    <p className="mb-4">{excerpt}</p>
                    <pre className="whitespace-pre-wrap">{content}</pre>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
  
          {/* Sidebar Section */}
          <div className="w-full lg:w-80 flex-shrink-0 space-y-6">
            {/* Publish */}
            <Card>
              <CardHeader><CardTitle>Publish</CardTitle></CardHeader>
              <CardContent>
                <Button type="submit" disabled={loading} className="w-full">
                  {loading ? "Creating..." : "Publish"}
                </Button>
              </CardContent>
            </Card>
  
            {/* Category */}
            <Card>
              <CardHeader><CardTitle>Category</CardTitle></CardHeader>
              <CardContent>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger><SelectValue placeholder="Pick a category" /></SelectTrigger>
                  <SelectContent>
                    {availableCategories.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
  
            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
                <CardDescription>Add tags</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder="Add tag" />
                  <Button type="button" onClick={addTag}><Plus /></Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-2">
                  {tags.map(tag => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                      <X className="ml-1 h-3 w-3 cursor-pointer" onClick={() => removeTag(tag)} />
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
  
            {/* Featured Image */}
            <Card>
              <CardHeader><CardTitle>Featured Image</CardTitle></CardHeader>
              <CardContent>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      setFeaturedImage(e.target.files[0]);
                      setPreviewImage(URL.createObjectURL(e.target.files[0]));
                    }
                  }}
                />
                {previewImage && (
                  <img src={previewImage} alt="preview" className="mt-2 w-full rounded" />
                )}
              </CardContent>
            </Card>
          </div>
        </form>
      </main>
    </div>
  );
  
}
