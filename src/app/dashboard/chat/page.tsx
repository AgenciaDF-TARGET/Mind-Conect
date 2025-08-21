
'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, Send, Paperclip, Mic, Phone, Video, MoreVertical, MessageSquare, Plus, Users, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { useUser } from '@/contexts/user-context';
import { db } from '@/lib/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  serverTimestamp,
  orderBy,
  onSnapshot,
  setDoc,
  documentId,
} from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';


type Conversation = {
    id: string; // chatRoomId
    name: string;
    avatarUrl: string;
    fallback: string;
    lastMessage: string;
    time: string;
    online: boolean; // This will be static for now
    otherUserId: string;
}

type Message = {
    id: string;
    text: string;
    senderId: string;
    createdAt: any;
}

export default function ChatPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, profile, loading } = useUser();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState('');
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const initialUserId = searchParams.get('userId');

  // Effect to load user's conversations
  useEffect(() => {
    if (loading || !user) return;

    setIsLoadingConversations(true);
    const chatRoomsRef = collection(db, 'chatRooms');
    const q = query(chatRoomsRef, where('participants', 'array-contains', user.uid));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const convos: Conversation[] = [];
      const userIds: string[] = [];

      querySnapshot.forEach(doc => {
          const data = doc.data();
          const otherUserId = data.participants.find((p: string) => p !== user.uid);
          if(otherUserId) userIds.push(otherUserId);
      });
      
      // Also add the initialUserId if it's not already there, to ensure we can create a new convo
      if (initialUserId && !userIds.includes(initialUserId)) {
          userIds.push(initialUserId);
      }

      if (userIds.length > 0) {
        const usersRef = collection(db, "users");
        
        // Firestore 'in' queries are limited to 30 elements. Chunking is needed for more.
        const userChunks = [];
        for (let i = 0; i < userIds.length; i += 30) {
            userChunks.push(userIds.slice(i, i + 30));
        }

        const usersData = new Map();
        for (const chunk of userChunks) {
            const usersQuery = query(usersRef, where(documentId(), 'in', chunk));
            const usersSnapshot = await getDocs(usersQuery);
            usersSnapshot.forEach(doc => usersData.set(doc.id, doc.data()));
        }

        querySnapshot.forEach(doc => {
            const data = doc.data();
            const otherUserId = data.participants.find((p: string) => p !== user.uid);
            const otherUserData = usersData.get(otherUserId);
            if (otherUserData) {
                convos.push({
                    id: doc.id,
                    otherUserId: otherUserId,
                    name: otherUserData.name,
                    avatarUrl: otherUserData.avatarUrl,
                    fallback: otherUserData.name.substring(0, 2),
                    lastMessage: data.lastMessage?.text || "Nenhuma mensagem ainda.",
                    time: data.lastMessage?.createdAt ? formatDistanceToNow(data.lastMessage.createdAt.toDate(), { locale: ptBR, addSuffix: true }) : '',
                    online: false, // Placeholder
                });
            }
        });
      }

      setConversations(convos);
      setIsLoadingConversations(false);
      
       // After conversations are loaded, check if we need to pre-select one
      if (initialUserId) {
        const existingConvo = convos.find(c => c.otherUserId === initialUserId);
        if (existingConvo) {
          setSelectedConversation(existingConvo);
        } else {
          handleCreateConversation(initialUserId);
        }
        // Clean up URL by removing the query parameter
        router.replace('/dashboard/chat', undefined);
      }
    });

    return () => unsubscribe();
  }, [user, loading, initialUserId, router]);

  // Effect to load messages for selected conversation
  useEffect(() => {
    if (!selectedConversation) {
      setMessages([]);
      return;
    };

    const messagesRef = collection(db, 'chatRooms', selectedConversation.id, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const msgs: Message[] = [];
      querySnapshot.forEach(doc => {
        msgs.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [selectedConversation]);
  
  // Effect to scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);


  const handleCreateConversation = async (otherUserId: string) => {
      if (!user) return;
      // Ensure we don't create a conversation with oneself
      if (user.uid === otherUserId) return;

      const chatRoomId = [user.uid, otherUserId].sort().join('_');
      const chatRoomRef = doc(db, 'chatRooms', chatRoomId);
      
      const docSnap = await getDoc(chatRoomRef);

      if (!docSnap.exists()) {
          await setDoc(chatRoomRef, {
              participants: [user.uid, otherUserId],
              createdAt: serverTimestamp(),
              lastMessage: { text: "Inicie a conversa!", createdAt: serverTimestamp() }
          });
      }
      
      const otherUserDoc = await getDoc(doc(db, "users", otherUserId));
      if(otherUserDoc.exists()) {
        const otherUserData = otherUserDoc.data();
         const newConvo: Conversation = {
            id: chatRoomId,
            otherUserId: otherUserId,
            name: otherUserData.name,
            avatarUrl: otherUserData.avatarUrl,
            fallback: otherUserData.name.substring(0, 2),
            lastMessage: "Inicie a conversa!",
            time: 'agora',
            online: false,
        };
        // Add to local state if not already there to avoid full reload
        if (!conversations.find(c => c.id === newConvo.id)) {
            setConversations(prev => [newConvo, ...prev]);
        }
        setSelectedConversation(newConvo);
      }
  };


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !selectedConversation || !user || !profile) return;

    const messagesRef = collection(db, 'chatRooms', selectedConversation.id, 'messages');
    const chatRoomRef = doc(db, 'chatRooms', selectedConversation.id);
    const notificationsRef = collection(db, 'notifications');

    const newMessage = {
        text: message,
        senderId: user.uid,
        createdAt: serverTimestamp(),
    };
    
    await addDoc(messagesRef, newMessage);
    await setDoc(chatRoomRef, { lastMessage: {text: message, createdAt: serverTimestamp()} }, { merge: true });

    // Create notification for the other user
    await addDoc(notificationsRef, {
      recipientId: selectedConversation.otherUserId,
      senderId: user.uid,
      senderName: user.displayName || 'Alguém',
      senderAvatarUrl: user.photoURL,
      type: 'message',
      entityId: selectedConversation.id, // chat room id
      message: `${user.displayName} te enviou uma mensagem.`,
      isRead: false,
      createdAt: serverTimestamp(),
    });

    setMessage('');
  }

  if (loading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="h-[calc(100vh-theme(spacing.24))] flex border rounded-lg bg-card mt-6">
      <Card className="w-1/3 flex flex-col rounded-r-none border-0 border-r">
        <CardHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
             <h2 className="text-xl font-bold">Mensagens</h2>
            <div className="flex items-center gap-2">
                <Button size="icon" variant="ghost">
                    <Users />
                </Button>
                <Button size="icon" variant="ghost">
                    <Plus />
                </Button>
            </div>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Buscar conversas..." className="pl-10 bg-muted" />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-y-auto">
          {isLoadingConversations ? (
            <div className="flex justify-center items-center h-full">
                <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : conversations.length > 0 ? conversations.map(convo => (
            <div 
              key={convo.id} 
              className={cn(
                "flex items-center gap-4 p-4 cursor-pointer hover:bg-muted",
                selectedConversation?.id === convo.id && 'bg-muted'
              )}
              onClick={() => setSelectedConversation(convo)}
            >
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={convo.avatarUrl} alt={convo.name} data-ai-hint="person avatar" />
                  <AvatarFallback>{convo.fallback}</AvatarFallback>
                </Avatar>
                {convo.online && <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-background" />}
              </div>
              <div className="flex-1 overflow-hidden">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold truncate">{convo.name}</h3>
                  <p className="text-xs text-muted-foreground">{convo.time}</p>
                </div>
                <p className="text-sm text-muted-foreground truncate">{convo.lastMessage}</p>
              </div>
            </div>
          )) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                <MessageSquare className="h-12 w-12 mb-4" />
                <p className="font-semibold">Nenhuma conversa encontrada</p>
                <p className="text-sm">Inicie uma nova conversa para vê-la aqui.</p>
            </div>
          )}
        </CardContent>
      </Card>
      
      <div className="w-2/3 flex flex-col rounded-l-none">
        {selectedConversation ? (
          <>
            <header className="flex items-center p-4 border-b">
                <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                        <AvatarImage src={selectedConversation.avatarUrl} alt={selectedConversation.name} data-ai-hint="person avatar" />
                        <AvatarFallback>{selectedConversation.fallback}</AvatarFallback>
                    </Avatar>
                    <div>
                        <h3 className="font-semibold">{selectedConversation.name}</h3>
                        <p className="text-sm text-muted-foreground">{selectedConversation.online ? 'Online' : 'Offline'}</p>
                    </div>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <Button variant="ghost" size="icon" asChild>
                      <Link href={`/dashboard/eventos/call-${selectedConversation.id}`}>
                        <Video />
                      </Link>
                    </Button>
                    <Button variant="ghost" size="icon">
                        <Phone />
                    </Button>
                    <Button variant="ghost" size="icon">
                        <MoreVertical />
                    </Button>
                </div>
            </header>

            <main className="flex-1 p-6 overflow-y-auto bg-muted/40">
              <div className="flex flex-col gap-4">
                {messages.map(msg => (
                  <div key={msg.id} className={cn("flex", msg.senderId === user?.uid ? 'justify-end' : 'justify-start')}>
                    <div className={cn(
                      "max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-2",
                      msg.senderId === user?.uid ? 'bg-primary text-primary-foreground' : 'bg-background'
                    )}>
                      <p>{msg.text}</p>
                      <p className="text-xs text-right mt-1 opacity-70">
                        {msg.createdAt ? new Date(msg.createdAt.toDate()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                  </div>
                ))}
                 <div ref={messagesEndRef} />
              </div>
            </main>

            <footer className="p-4 border-t bg-background">
              <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                <Button variant="ghost" size="icon" type="button">
                  <Paperclip />
                </Button>
                <Input 
                  placeholder="Digite uma mensagem..." 
                  className="flex-1 bg-muted"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
                <Button size="icon" type="submit">
                    {message.trim() ? <Send /> : <Mic />}
                </Button>
              </form>
            </footer>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="h-16 w-16 mx-auto mb-4" />
              <p className="font-semibold">Selecione uma conversa</p>
              <p>Escolha uma pessoa na lista para começar a conversar.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
