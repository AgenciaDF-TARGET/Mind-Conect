
'use client'

import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, MessageCircle, Share2, Send, ImageIcon, VideoIcon } from "lucide-react";
import Image from "next/image";

const initialPosts = [
  {
    id: 1,
    author: {
      name: "Ana Silva",
      avatarUrl: "https://placehold.co/100x100.png",
      fallback: "AS",
    },
    time: "2 horas atrás",
    content: "Acabei de participar de um webinar incrível sobre o futuro da inteligência artificial. Tantas novas ideias e oportunidades surgindo! Alguém mais assistiu?",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "technology webinar",
    likes: 120,
    comments: 15,
  },
  {
    id: 2,
    author: {
      name: "Carlos Mendes",
      avatarUrl: "https://placehold.co/100x100.png",
      fallback: "CM",
    },
    time: "5 horas atrás",
    content: "Estamos contratando! Procurando por um desenvolvedor front-end talentoso para se juntar à nossa equipe. Se você é apaixonado por React e design, entre em contato! #vaga #frontend #react",
    imageUrl: null,
    imageHint: null,
    likes: 89,
    comments: 22,
  },
  {
    id: 3,
    author: {
      name: "Beatriz Costa",
      avatarUrl: "https://placehold.co/100x100.png",
      fallback: "BC",
    },
    time: "1 dia atrás",
    content: "Que evento de networking fantástico na semana passada! Conheci tantas pessoas inspiradoras e fiz conexões valiosas. Mal posso esperar pelo próximo.",
    imageUrl: "https://placehold.co/600x400.png",
    imageHint: "business networking",
    likes: 234,
    comments: 41,
  },
];

export default function FeedPage() {
  const [posts, setPosts] = useState(initialPosts);
  const [newPostContent, setNewPostContent] = useState("");

  const handlePost = () => {
    if (newPostContent.trim() === "") return;

    const newPost = {
      id: Date.now(),
      author: {
        name: "Usuário",
        avatarUrl: "https://placehold.co/100x100.png",
        fallback: "EU",
      },
      time: "agora mesmo",
      content: newPostContent,
      imageUrl: null,
      imageHint: null,
      likes: 0,
      comments: 0,
    };

    setPosts([newPost, ...posts]);
    setNewPostContent("");
  };

  return (
    <div className="max-w-3xl mx-auto grid gap-8">
      <h1 className="text-3xl font-bold tracking-tight">Feed de Atividades</h1>
      
      <Card>
        <CardHeader>
          <div className="flex items-start gap-4">
            <Avatar>
              <AvatarImage src="https://placehold.co/100x100.png" alt="Seu Avatar" data-ai-hint="person avatar" />
              <AvatarFallback>EU</AvatarFallback>
            </Avatar>
            <Textarea 
              placeholder="Compartilhe uma novidade, foto ou vídeo..." 
              className="flex-1 min-h-[60px]" 
              value={newPostContent}
              onChange={(e) => setNewPostContent(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardFooter className="flex justify-between items-center">
          <div className="flex gap-2">
            <Button variant="ghost" size="icon">
              <ImageIcon className="h-5 w-5" />
              <span className="sr-only">Adicionar Foto</span>
            </Button>
            <Button variant="ghost" size="icon">
              <VideoIcon className="h-5 w-5" />
              <span className="sr-only">Adicionar Vídeo</span>
            </Button>
          </div>
          <Button onClick={handlePost}>
            <Send className="mr-2 h-4 w-4" />
            Postar
          </Button>
        </CardFooter>
      </Card>

      <div className="space-y-6">
        {posts.map((post) => (
          <Card key={post.id}>
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar>
                  <AvatarImage src={post.author.avatarUrl} alt={post.author.name} data-ai-hint="person avatar" />
                  <AvatarFallback>{post.author.fallback}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{post.author.name}</p>
                  <p className="text-xs text-muted-foreground">{post.time}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>{post.content}</p>
              {post.imageUrl && (
                <div className="rounded-lg overflow-hidden border">
                  <Image
                    src={post.imageUrl}
                    alt="Conteúdo da postagem"
                    width={600}
                    height={400}
                    className="w-full h-auto object-cover"
                    data-ai-hint={post.imageHint || ''}
                  />
                </div>
              )}
            </CardContent>
            <CardFooter className="flex justify-between items-center border-t pt-4">
                <div className="flex gap-4">
                    <Button variant="ghost" size="sm" className="flex items-center gap-2">
                        <ThumbsUp />
                        <span>{post.likes} Curtir</span>
                    </Button>
                    <Button variant="ghost" size="sm" className="flex items-center gap-2">
                        <MessageCircle />
                        <span>{post.comments} Comentar</span>
                    </Button>
                </div>
                <Button variant="ghost" size="sm" className="flex items-center gap-2">
                    <Share2 />
                    <span>Compartilhar</span>
                </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
