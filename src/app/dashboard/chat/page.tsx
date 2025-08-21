
'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, MessageSquare, Loader2, ArrowLeft, Edit } from 'lucide-react'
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
  serverTimestamp,
  orderBy,
  onSnapshot,
  setDoc,
  documentId,
} from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import ChatWindow from './chat-window';


type Conversation = {
    id: string; // chatRoomId
    name: string;
    avatarUrl: string;
    fallback: string;
    lastMessage: string;
    time: string;
    online: boolean; 
    otherUserId: string;
    lastSeen?: any;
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
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  
  const initialUserId = searchParams.get('userId');

  // Effect to load user's conversations
  useEffect(() => {
    if (loading || !user) return;

    setIsLoadingConversations(true);
    const chatRoomsRef = collection(db, 'chatRooms');
    const q = query(chatRoomsRef, where('participants', 'array-contains', user.uid));

    const unsubscribe = onSnapshot(q, async (querySnapshot) => {
      const convosData: Omit<Conversation, 'name' | 'avatarUrl' | 'fallback' | 'online' | 'lastSeen'>[] = [];
      const userIds = new Set<string>();

      querySnapshot.forEach(doc => {
          const data = doc.data();
          const otherUserId = data.participants.find((p: string) => p !== user.uid);
          if(otherUserId) {
            userIds.add(otherUserId);
            convosData.push({
                id: doc.id,
                otherUserId: otherUserId,
                lastMessage: data.lastMessage?.text || "Nenhuma mensagem ainda.",
                time: data.lastMessage?.createdAt ? formatDistanceToNow(data.lastMessage.createdAt.toDate(), { locale: ptBR, addSuffix: true }) : '',
            });
          }
      });
      
      if (initialUserId) {
          userIds.add(initialUserId);
      }
      
      if(userIds.size === 0) {
        setConversations([]);
        setIsLoadingConversations(false);
        return;
      }

      // Listen to user data changes (for online status)
      const usersRef = collection(db, "users");
      const usersQuery = query(usersRef, where(documentId(), 'in', Array.from(userIds)));

      const unsubscribeUsers = onSnapshot(usersQuery, (usersSnapshot) => {
        const usersData = new Map();
        usersSnapshot.forEach(doc => usersData.set(doc.id, doc.data()));

        const updatedConvos = convosData.map(convo => {
             const otherUserData = usersData.get(convo.otherUserId);
             if (otherUserData) {
                 return {
                     ...convo,
                     name: otherUserData.name,
                     avatarUrl: otherUserData.avatarUrl,
                     fallback: otherUserData.name.substring(0, 2),
                     online: otherUserData.online || false, 
                     lastSeen: otherUserData.lastSeen,
                 };
             }
             return null;
        }).filter(Boolean) as Conversation[];

        setConversations(updatedConvos);
        setIsLoadingConversations(false);

        // After conversations are loaded, check if we need to pre-select one
        if (initialUserId) {
            const existingConvo = updatedConvos.find(c => c.otherUserId === initialUserId);
            if (existingConvo) {
            setSelectedConversation(existingConvo);
            } else {
            handleCreateConversation(initialUserId);
            }
            // Clean up URL by removing the query parameter
            router.replace('/dashboard/chat', undefined);
        }
      });

      return () => unsubscribeUsers(); // Cleanup user listener
    });

    return () => unsubscribe(); // Cleanup chatrooms listener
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
            online: otherUserData.online || false,
            lastSeen: otherUserData.lastSeen,
        };
        // Add to local state if not already there to avoid full reload
        if (!conversations.find(c => c.id === newConvo.id)) {
            setConversations(prev => [newConvo, ...prev]);
        }
        setSelectedConversation(newConvo);
      }
  };


  if (loading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  return (
    <div className="md:flex h-[calc(100vh-theme(spacing.24))] md:border md:rounded-lg bg-card mt-0 md:mt-6 overflow-hidden">
      {/* Mobile: Full screen chat window overlay */}
      {selectedConversation && (
         <div className="md:hidden fixed inset-0 z-50 bg-background">
            <ChatWindow 
                selectedConversation={selectedConversation}
                messages={messages}
                user={user}
                profile={profile}
                onBack={() => setSelectedConversation(null)}
            />
         </div>
      )}

      {/* Conversation List */}
      <div className={cn(
        "w-full md:w-1/3 flex flex-col rounded-none md:rounded-r-none border-0 md:border-r h-full",
        selectedConversation && "hidden md:flex"
      )}>
        <CardHeader className="p-4 border-b shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="md:hidden" asChild>
                    <Link href="/dashboard/feed"><ArrowLeft /></Link>
                </Button>
                <h2 className="text-xl font-bold">Mensagens</h2>
            </div>
            <Button size="icon" variant="ghost">
                <Edit />
            </Button>
          </div>
          <p className='text-sm font-semibold pt-2'>Caixa de entrada</p>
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
      </div>
      
      {/* Desktop Chat Window */}
      <div className="hidden md:flex md:w-2/3 flex-col rounded-l-none">
        <ChatWindow 
            selectedConversation={selectedConversation}
            messages={messages}
            user={user}
            profile={profile}
            onBack={() => setSelectedConversation(null)}
        />
      </div>
    </div>
  )
}
