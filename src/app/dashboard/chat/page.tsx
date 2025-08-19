
'use client'

import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, Send, Paperclip, Mic, Phone, Video, MoreVertical, Smile, Plus, Users, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const initialConversations: any[] = [];

type Conversation = {
    id: number;
    name: string;
    avatarUrl: string;
    fallback: string;
    lastMessage: string;
    time: string;
    online: boolean;
    messages: {
        id: string;
        text: string;
        sender: 'me' | 'other';
        time: string;
    }[];
}

export default function ChatPage() {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [message, setMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && selectedConversation) {
        const newMessage = {
            id: `m${Date.now()}`,
            text: message,
            sender: 'me' as const,
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };

        const updatedConversations = conversations.map(convo => 
            convo.id === selectedConversation.id 
            ? { ...convo, messages: [...convo.messages, newMessage], lastMessage: message, time: newMessage.time }
            : convo
        );
        
        setConversations(updatedConversations);
        const updatedSelected = updatedConversations.find(c => c.id === selectedConversation.id);
        setSelectedConversation(updatedSelected || null);
        setMessage('');
    }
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
          {conversations.length > 0 ? conversations.map(convo => (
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
                {selectedConversation.messages.map(msg => (
                  <div key={msg.id} className={cn("flex", msg.sender === 'me' ? 'justify-end' : 'justify-start')}>
                    <div className={cn(
                      "max-w-xs md:max-w-md lg:max-w-lg rounded-lg px-4 py-2",
                      msg.sender === 'me' ? 'bg-primary text-primary-foreground' : 'bg-background'
                    )}>
                      <p>{msg.text}</p>
                      <p className="text-xs text-right mt-1 opacity-70">{msg.time}</p>
                    </div>
                  </div>
                ))}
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
