
'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MessageSquare, MoreVertical, Paperclip, Phone, Send, Video, Mic, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { User as FirebaseUser } from 'firebase/auth';
import type { UserProfile } from '@/contexts/user-context';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import VideoCallModal from './video-call-modal';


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

interface ChatWindowProps {
    selectedConversation: Conversation | null;
    messages: Message[];
    user: FirebaseUser | null;
    profile: UserProfile | null;
    onBack: () => void;
}

export default function ChatWindow({ selectedConversation, messages, user, profile, onBack }: ChatWindowProps) {
    const [message, setMessage] = useState('');
    const [isCalling, setIsCalling] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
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

    if (!selectedConversation) {
        return (
            <div className="hidden md:flex flex-1 items-center justify-center">
                <div className="text-center text-muted-foreground">
                    <MessageSquare className="h-16 w-16 mx-auto mb-4" />
                    <p className="font-semibold">Selecione uma conversa</p>
                    <p>Escolha uma pessoa na lista para começar a conversar.</p>
                </div>
            </div>
        );
    }
    
    const formatLastSeen = (lastSeen: any) => {
        if (!lastSeen) return 'Offline';
        const date = lastSeen.toDate();
        if (isNaN(date.getTime())) return 'Offline';
        return `Visto ${formatDistanceToNow(date, { locale: ptBR, addSuffix: true })}`;
    }

    return (
        <>
        <div className="flex flex-col h-full w-full">
            <header className="flex items-center p-4 border-b shrink-0">
                <Button variant="ghost" size="icon" className="md:hidden mr-2" onClick={onBack}>
                    <ArrowLeft />
                </Button>
                <div className="flex items-center gap-4">
                     <div className="relative">
                        <Avatar className="h-10 w-10">
                            <AvatarImage src={selectedConversation.avatarUrl} alt={selectedConversation.name} data-ai-hint="person avatar" />
                            <AvatarFallback>{selectedConversation.fallback}</AvatarFallback>
                        </Avatar>
                        {selectedConversation.online && <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-background" />}
                    </div>
                    <div>
                        <h3 className="font-semibold">{selectedConversation.name}</h3>
                        <p className="text-sm text-muted-foreground">
                             {selectedConversation.online ? <span className="text-green-500 font-semibold">Online</span> : formatLastSeen(selectedConversation.lastSeen)}
                        </p>
                    </div>
                </div>
                <div className="ml-auto flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                        <Phone />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setIsCalling(true)}>
                        <Video />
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
                        {msg.createdAt?.toDate ? new Date(msg.createdAt.toDate()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : ''}
                      </p>
                    </div>
                  </div>
                ))}
                 <div ref={messagesEndRef} />
              </div>
            </main>

            <footer className="p-4 border-t bg-background shrink-0">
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
                <Button size="icon" type="submit" disabled={!message.trim()}>
                    {message.trim() ? <Send /> : <Mic />}
                </Button>
              </form>
            </footer>
        </div>
        {isCalling && selectedConversation && (
            <VideoCallModal 
                callee={selectedConversation}
                onClose={() => setIsCalling(false)} 
            />
        )}
        </>
    );
}
