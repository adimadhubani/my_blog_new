'use client'
import Link from 'next/link';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function BlogCard({ blog }) {
  const { currentUser } = useAuth();

  return (
    <Card key={blog.id} className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-video overflow-hidden">
      <img
  src={blog.imageUrl || "/placeholder.svg"}
  alt={blog.title}
  className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-300"
/>

      </div>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between mb-2">
          <Badge variant="secondary">{blog.categories}</Badge>
          {/* <span className="text-sm text-muted-foreground">
          {blog.createdAt
  ? formatDistanceToNow(new Date(Date.parse(blog.createdAt)), { addSuffix: true })
  : "Unknown date"}
</span> */}
        </div>
        
          <CardTitle className="line-clamp-2 hover:text-primary cursor-pointer">
            {blog.title}
          </CardTitle>
        
        <CardDescription className="line-clamp-3">{blog.excerpt}</CardDescription>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={blog.authorAvatar || "/placeholder.svg"} />
              <AvatarFallback>
                {blog.authorName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">{blog.authorName}</span>
          </div>
          {/* <span className="text-sm text-muted-foreground">new Date{blog.updatedAt}</span> */}
        </div>
        <div className="flex items-center gap-4 mt-3 pt-3 border-t">
        <Button
  variant="ghost"
  size="sm"
  className="gap-1 text-muted-foreground hover:text-primary"
>
  <Heart className="h-4 w-4" />
  {blog.likes?.length || 0}
</Button>

<Button
  variant="ghost"
  size="sm"
  className="gap-1 text-muted-foreground hover:text-primary"
>
  <MessageCircle className="h-4 w-4" />
  {blog.comments?.length || 0}
</Button>
        </div>
      </CardContent>
    </Card>
  );
}



