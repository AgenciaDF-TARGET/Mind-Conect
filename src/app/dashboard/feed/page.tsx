
'use client'

import { useState, useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import { ThumbsUp, MessageCircle, Share2, ImageIcon, Users, Smile, MapPin, GitCommit, MoreHorizontal, X, Video, Loader2, Trash2, Newspaper, Send } from "lucide-react";
import Image from "next/image";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUser } from "@/contexts/user-context";
import { useToast } from "@/hooks/use-toast";
import { db, storage } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, arrayUnion, arrayRemove, Timestamp } from "firebase/firestore";
import { ref, uploadString, getDownloadURL, deleteObject } from 'firebase/storage';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from "@/lib/utils";
import imageCompression from 'browser-image-compression';
import Link from "next/link";

interface Comment {
    id: string;
    author: {
        uid: string;
        name: string;
        avatarUrl: string;
    };
    text: string;
    createdAt: Timestamp;
}

interface Post {
  id: string;
  author: {
    uid: string;
    name: string;
    avatarUrl: string;
    fallback: string;
  };
  createdAt: any;
  content: string;
  imageUrl?: string;
  imagePath?: string;
  likes: string[];
  comments: Comment[];
}

interface PendingPost {
  id: string;
  content: string;
  imagePreviewUrl: string | null;
}

const ADMIN_EMAIL = 'davi@dftarget.com.br';

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPostContent, setNewPostContent] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const { user, profile, loading } = useUser();
  const { toast } = useToast();
  const [pendingPosts, setPendingPosts] = useState<PendingPost[]>([]);
  
  const [activeCommentSection, setActiveCommentSection] = useState<string | null>(null);
  const [commentTexts, setCommentTexts] = useState<{[key: string]: string}>({});
  const [isCommenting, setIsCommenting] = useState(false);
  const commentInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    if (loading || !user) return;
    
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData: Post[] = [];
      querySnapshot.forEach((doc) => {
        postsData.push({ id: doc.id, ...doc.data() } as Post);
      });
      setPosts(postsData);
    });

    return () => unsubscribe();
  }, [loading, user]);

  const handlePost = async () => {
    if ((!newPostContent.trim() && !previewImage) || !user) return;

    const currentContent = newPostContent;
    const currentPreviewImage = previewImage;
    const pendingPostId = `pending_${Date.now()}`;
    
    // Optimistic UI update
    setPendingPosts(prev => [...prev, { id: pendingPostId, content: currentContent, imagePreviewUrl: currentPreviewImage }]);
    
    // Reset form and close modal
    setIsModalOpen(false);
    setNewPostContent("");
    setPreviewImage(null);

    try {
        let imageUrl = '';
        let imagePath = '';

        if (currentPreviewImage) {
            const filePath = `posts/${user.uid}/${Date.now()}`;
            const storageRef = ref(storage, filePath);
            const uploadResult = await uploadString(storageRef, currentPreviewImage, 'data_url');
            imageUrl = await getDownloadURL(uploadResult.ref);
            imagePath = filePath;
        }

        await addDoc(collection(db, "posts"), {
          author: {
            uid: user.uid,
            name: user.displayName || "Usuário Anônimo",
            avatarUrl: user.photoURL || "https://placehold.co/100x100.png",
            fallback: user.displayName ? user.displayName.substring(0, 2).toUpperCase() : "UA",
          },
          createdAt: serverTimestamp(),
          content: currentContent,
          imageUrl,
          imagePath,
          likes: [],
          comments: [],
        });
    } catch (error) {
        console.error("Error creating post:", error);
        toast({ title: "Erro", description: "Não foi possível criar a postagem. Por favor, verifique suas regras de segurança do Firebase Storage.", variant: "destructive" });
        // Clean up optimistic UI on failure
        setPendingPosts(prev => prev.filter(p => p.id !== pendingPostId));
    } finally {
        // Clean up optimistic UI on success
        setPendingPosts(prev => prev.filter(p => p.id !== pendingPostId));
    }
  };

  const handleLikePost = async (postId: string) => {
    if (!user) return;
    const postRef = doc(db, "posts", postId);
    const post = posts.find(p => p.id === postId);
    if (!post) return;

    const hasLiked = post.likes.includes(user.uid);

    if (hasLiked) {
        await updateDoc(postRef, {
            likes: arrayRemove(user.uid)
        });
    } else {
        await updateDoc(postRef, {
            likes: arrayUnion(user.uid)
        });

        // Send notification only if it's not the author liking their own post
        if (post.author.uid !== user.uid) {
            await addDoc(collection(db, 'notifications'), {
                recipientId: post.author.uid,
                senderId: user.uid,
                senderName: user.displayName || 'Alguém',
                senderAvatarUrl: user.photoURL,
                type: 'like',
                entityId: post.id,
                message: `${user.displayName} curtiu sua postagem.`,
                isRead: false,
                createdAt: serverTimestamp(),
            });
        }
    }
  };
  
  const handleAddComment = async (postId: string) => {
    const commentText = commentTexts[postId];
    if (!commentText || !commentText.trim() || !user || !user.displayName || !user.photoURL) return;
    
    setIsCommenting(true);
    const postRef = doc(db, "posts", postId);
    const post = posts.find(p => p.id === postId);
    if(!post) return;

    
    const newComment = {
        id: new Date().toISOString() + user.uid, // Simple unique ID
        author: {
            uid: user.uid,
            name: user.displayName,
            avatarUrl: user.photoURL,
        },
        text: commentText,
        createdAt: Timestamp.now(),
    };

    try {
        await updateDoc(postRef, {
            comments: arrayUnion(newComment)
        });
        setCommentTexts(prev => ({ ...prev, [postId]: '' }));

        // Send notification to post author
        if (post.author.uid !== user.uid) {
             await addDoc(collection(db, 'notifications'), {
                recipientId: post.author.uid,
                senderId: user.uid,
                senderName: user.displayName,
                senderAvatarUrl: user.photoURL,
                type: 'comment',
                entityId: post.id,
                message: `${user.displayName} comentou na sua postagem.`,
                isRead: false,
                createdAt: serverTimestamp(),
            });
        }

    } catch (error) {
        console.error("Error adding comment:", error);
        toast({ title: "Erro", description: "Não foi possível adicionar o comentário.", variant: "destructive"});
    } finally {
        setIsCommenting(false);
    }
  };

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if the file is an image
    if (!file.type.startsWith('image/')) {
        toast({
            title: "Arquivo Inválido",
            description: "Por favor, selecione um arquivo de imagem válido.",
            variant: "destructive",
        });
        setPreviewImage(null);
        return;
    }

    const options = {
      maxSizeMB: 0.5,
      maxWidthOrHeight: 1280,
      useWebWorker: true,
    };

    try {
      const compressedFile = await imageCompression(file, options);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewImage(reader.result as string);
      };
      reader.readAsDataURL(compressedFile);

    } catch (error) {
      console.error('Error compressing image:', error);
      toast({
        title: "Erro de Imagem",
        description: "Não foi possível processar a imagem. Tente uma imagem diferente.",
        variant: "destructive",
      });
      setPreviewImage(null);
    }
  };

  const removePreviewImage = () => {
    setPreviewImage(null);
    const fileInput = document.getElementById('image-upload') as HTMLInputElement;
    if(fileInput) fileInput.value = "";
  }

  const handleDeletePost = async (post: Post) => {
    try {
        if (post.imagePath) {
            const imageRef = ref(storage, post.imagePath);
            await deleteObject(imageRef);
        }
        await deleteDoc(doc(db, "posts", post.id));
        toast({
            title: "Postagem Excluída",
            description: "A postagem foi removida do feed.",
        });
    } catch(error) {
        console.error("Error deleting post:", error);
        toast({ title: "Erro", description: "Não foi possível excluir a postagem.", variant: "destructive" });
    }
  };
  
  const toggleCommentSection = (postId: string) => {
    if (activeCommentSection === postId) {
      setActiveCommentSection(null);
    } else {
      setActiveCommentSection(postId);
      setTimeout(() => commentInputRef.current?.focus(), 0);
    }
  };

  const userAvatarFallback = user?.displayName ? user.displayName.substring(0, 2).toUpperCase() : "UA";

  if (loading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  const isAdmin = user?.email === ADMIN_EMAIL;

  return (
    <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] lg:grid-cols-[280px_1fr_280px] gap-8 py-6">
      
      <aside className="hidden md:flex flex-col gap-6">
        {user ? (
            <Card>
              <CardContent className="p-4 text-center">
                  <Link href="/dashboard/profile/usuario-atual">
                      <Avatar className="h-20 w-20 mx-auto mb-4 hover:opacity-90 transition-opacity">
                          <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} alt="Seu Avatar" data-ai-hint="person avatar" />
                          <AvatarFallback>{userAvatarFallback}</AvatarFallback>
                      </Avatar>
                      <h2 className="font-semibold hover:underline">{user?.displayName || "Usuário"}</h2>
                  </Link>
                  <p className="text-sm text-muted-foreground">{profile?.title || 'Novo Usuário'}</p>
              </CardContent>
              <CardFooter className="flex flex-col gap-2 p-4 border-t">
                  <div className="w-full flex justify-between text-sm">
                      <span>Conexões</span>
                      <span className="font-semibold text-primary">{profile?.connections?.length || 0}</span>
                  </div>
                  <div className="w-full flex justify-between text-sm">
                      <span>Visitas ao perfil</span>
                      <span className="font-semibold text-primary">0</span>
                  </div>
              </CardFooter>
            </Card>
        ): (
            <Card>
                <CardContent className="p-4 text-center">
                    <Avatar className="h-20 w-20 mx-auto mb-4 bg-muted" />
                    <div className="h-4 bg-muted rounded w-3/4 mx-auto mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mx-auto"></div>
                </CardContent>
            </Card>
        )}
         <Card>
          <CardHeader>
            <CardTitle className="text-base">Recentes</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 text-muted-foreground">
            <p># Vagas</p>
            <p># Design</p>
            <p># Tecnologia</p>
          </CardContent>
        </Card>
      </aside>

      <main className="flex flex-col gap-6">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <Avatar>
                <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} alt="Seu Avatar" data-ai-hint="person avatar" />
                <AvatarFallback>{userAvatarFallback}</AvatarFallback>
              </Avatar>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="w-full text-left bg-muted hover:bg-muted/80 text-muted-foreground rounded-full px-4 py-3 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={!user}
              >
                Começar publicação
              </button>
            </div>
            <hr className="my-4" />
            <div className="flex justify-around">
              <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(true)} disabled={!user}>
                  <ImageIcon className="mr-2 text-green-500" />
                  <span>Foto</span>
              </Button>
              <Button variant="ghost" className="flex-1" onClick={() => setIsModalOpen(true)} disabled={!user}>
                  <Video className="mr-2 text-blue-500" />
                  <span>Vídeo</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
          <DialogContent className="sm:max-w-[525px]">
            <DialogHeader>
              <DialogTitle className="text-center text-xl font-bold">Criar post</DialogTitle>
               <DialogClose asChild>
                <button className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
                    <X className="h-5 w-5 bg-muted rounded-full p-1" />
                    <span className="sr-only">Fechar</span>
                </button>
              </DialogClose>
            </DialogHeader>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={user?.photoURL || "https://placehold.co/100x100.png"} alt="Seu Avatar" data-ai-hint="person avatar" />
                  <AvatarFallback>{userAvatarFallback}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{user?.displayName || "Usuário"}</p>
                </div>
              </div>
              
              <Textarea 
                placeholder="No que você está pensando?" 
                className="flex-1 min-h-[100px] border-none focus-visible:ring-0 text-base" 
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
              />

              {previewImage && (
                <div className="relative border rounded-lg p-2">
                  <button onClick={removePreviewImage} className="absolute top-2 right-2 bg-background/50 text-foreground rounded-full p-1 z-10 hover:bg-background/75 transition-colors">
                      <X className="h-4 w-4" />
                  </button>
                  <Image src={previewImage} alt="Pré-visualização" width={500} height={300} className="rounded-md object-contain max-h-60 w-full" />
                </div>
              )}

              <div className="flex justify-between items-center border rounded-md p-2">
                <span>Adicionar ao post</span>
                <div className="flex gap-2">
                  <Label htmlFor="image-upload" className="cursor-pointer">
                    <ImageIcon className="h-6 w-6 text-green-500 hover:text-green-600" />
                  </Label>
                  <Input id="image-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                  <Users className="h-6 w-6 text-blue-500" />
                  <Smile className="h-6 w-6 text-yellow-500" />
                  <MapPin className="h-6 w-6 text-red-500" />
                  <GitCommit className="h-6 w-6 text-orange-500" />
                  <MoreHorizontal className="h-6 w-6 text-gray-500" />
                </div>
              </div>

              <Button onClick={handlePost} size="lg" className="w-full font-bold" disabled={!user || (!newPostContent.trim() && !previewImage)}>
                Postar
              </Button>
            </div>
          </DialogContent>
        </Dialog>
        
        <div className="space-y-6">
          {pendingPosts.map(pPost => (
            <Card key={pPost.id}>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <Avatar>
                          <AvatarImage src={user?.photoURL || ""} alt={user?.displayName || ""} data-ai-hint="person avatar"/>
                          <AvatarFallback>{userAvatarFallback}</AvatarFallback>
                        </Avatar>
                        <div>
                            <p className="font-semibold">{user?.displayName}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Loader2 className="h-3 w-3 animate-spin" />
                                <span>Publicando...</span>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="whitespace-pre-wrap">{pPost.content}</p>
                    {pPost.imagePreviewUrl && (
                        <div className="rounded-lg overflow-hidden border">
                            <Image
                                src={pPost.imagePreviewUrl}
                                alt="Conteúdo da postagem"
                                width={600}
                                height={400}
                                className="w-full h-auto object-cover opacity-50"
                            />
                        </div>
                    )}
                </CardContent>
            </Card>
          ))}

          {posts.length > 0 ? posts.map((post) => (
            <Card key={post.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                   <Link href={`/dashboard/profile/${post.author.uid}`} className="flex items-center gap-4 group">
                      <Avatar>
                        <AvatarImage src={post.author.avatarUrl} alt={post.author.name} data-ai-hint="person avatar" />
                        <AvatarFallback>{post.author.fallback}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold group-hover:underline">{post.author.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {post.createdAt ? formatDistanceToNow(post.createdAt.toDate(), { addSuffix: true, locale: ptBR }) : 'agora mesmo'}
                        </p>
                      </div>
                  </Link>
                   {(isAdmin || user?.uid === post.author.uid) && (
                    <AlertDialog>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                    <MoreHorizontal className="h-4 w-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem className="text-destructive">
                                        <Trash2 className="mr-2 h-4 w-4" />
                                        Excluir Post
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                            </DropdownMenuContent>
                        </DropdownMenu>
                         <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. A postagem de <strong>{post.author.name}</strong> será excluída permanentemente.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeletePost(post)} className="bg-destructive hover:bg-destructive/90">
                                Sim, excluir postagem
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                    </AlertDialog>
                   )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="whitespace-pre-wrap">{post.content}</p>
                {post.imageUrl && (
                  <div className="rounded-lg overflow-hidden border">
                    <Image
                      src={post.imageUrl}
                      alt="Conteúdo da postagem"
                      width={600}
                      height={400}
                      className="w-full h-auto object-cover"
                    />
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex flex-col items-start gap-4 border-t pt-4">
                  <div className="flex justify-between items-center w-full">
                      <div className="flex gap-4">
                          <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={() => handleLikePost(post.id)}>
                              <ThumbsUp className={cn(user && post.likes.includes(user.uid) && 'text-primary fill-primary')} />
                              <span>{post.likes.length} Curtir</span>
                          </Button>
                          <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={() => toggleCommentSection(post.id)}>
                              <MessageCircle />
                              <span>{post.comments.length} Comentar</span>
                          </Button>
                      </div>
                      <Button variant="ghost" size="sm" className="flex items-center gap-2">
                          <Share2 />
                          <span>Compartilhar</span>
                      </Button>
                  </div>
                  {activeCommentSection === post.id && (
                    <div className="w-full space-y-4 pt-4 border-t">
                      {/* Add Comment Form */}
                      <div className="flex items-start gap-4">
                          <Avatar className="h-8 w-8">
                              <AvatarImage src={user?.photoURL || ""} alt={user?.displayName || ""} data-ai-hint="person avatar"/>
                              <AvatarFallback>{userAvatarFallback}</AvatarFallback>
                          </Avatar>
                          <form onSubmit={(e) => { e.preventDefault(); handleAddComment(post.id); }} className="flex-1 flex gap-2">
                              <Input
                                  ref={commentInputRef}
                                  placeholder="Adicione um comentário..."
                                  className="h-9"
                                  value={commentTexts[post.id] || ''}
                                  onChange={(e) => setCommentTexts(prev => ({ ...prev, [post.id]: e.target.value }))}
                                  disabled={isCommenting}
                              />
                              <Button type="submit" size="icon" className="h-9 w-9" disabled={!commentTexts[post.id]?.trim() || isCommenting}>
                                  {isCommenting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                              </Button>
                          </form>
                      </div>
                      {/* Comments List */}
                      <div className="space-y-3">
                          {post.comments.sort((a,b) => b.createdAt.toDate().getTime() - a.createdAt.toDate().getTime()).map(comment => (
                              <div key={comment.id} className="flex items-start gap-3">
                                  <Avatar className="h-8 w-8">
                                      <AvatarImage src={comment.author.avatarUrl} alt={comment.author.name} data-ai-hint="person avatar" />
                                      <AvatarFallback>{comment.author.name.substring(0,2)}</AvatarFallback>
                                  </Avatar>
                                  <div className="bg-muted rounded-lg px-3 py-2 text-sm flex-1">
                                      <div className="flex justify-between items-center">
                                        <Link href={`/dashboard/profile/${comment.author.uid}`} className="font-semibold hover:underline">
                                          {comment.author.name}
                                        </Link>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDistanceToNow(comment.createdAt.toDate(), { locale: ptBR, addSuffix: true })}
                                        </p>
                                      </div>
                                      <p className="mt-1">{comment.text}</p>
                                  </div>
                              </div>
                          ))}
                      </div>
                    </div>
                  )}
              </CardFooter>
            </Card>
          )) : (
             pendingPosts.length === 0 && (
                <Card className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                    <Newspaper className="h-12 w-12 mb-4" />
                    <h3 className="text-lg font-semibold">O feed está vazio</h3>
                    <p>Crie uma nova publicação para iniciar a conversa.</p>
                </Card>
             )
          )}
        </div>
      </main>

      <aside className="hidden lg:flex flex-col gap-6">
        <Card>
           <CardHeader>
            <CardTitle className="text-base">Notícias</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-4">
            <div>
              <p className="font-semibold">Avanços em IA</p>
              <p className="text-xs text-muted-foreground">Tecnologia - há 2h</p>
            </div>
             <div>
              <p className="font-semibold">Mercado de trabalho remoto</p>
              <p className="text-xs text-muted-foreground">Carreira - há 5h</p>
            </div>
             <div>
              <p className="font-semibold">Novas tendências de design</p>
              <p className="text-xs text-muted-foreground">Design - há 1d</p>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

    

    