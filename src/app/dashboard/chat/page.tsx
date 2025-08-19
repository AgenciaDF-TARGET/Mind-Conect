
'use client'

import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Search, Send, Paperclip, Mic, Phone, Video, MoreVertical, Smile, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import Link from 'next/link'

const initialConversations = [
  {
    id: 1,
    name: 'Fernanda Lima',
    avatarUrl: 'https://placehold.co/100x100.png',
    fallback: 'FL',
    lastMessage: 'Olá! Tudo bem?',
    time: '10:30',
    online: true,
    messages: [
        { id: 'm1', text: 'Oi, Fernanda! Tudo ótimo por aqui. E com você?', sender: 'me', time: '10:28' },
        { id: 'm2', text: 'Olá! Tudo bem?', sender: 'other', time: '10:30' },
    ],
  },
  {
    id: 2,
    name: 'Ricardo Alves',
    avatarUrl: 'https://placehold.co/100x100.png',
    fallback: 'RA',
    lastMessage: 'Te enviei o documento.',
    time: '09:15',
    online: false,
    messages: [
        { id: 'm3', text: 'Te enviei o documento.', sender: 'other', time: '09:15' },
    ],
  },
  {
    id: 3,
    name: 'Juliana Moreira',
    avatarUrl: 'https://placehold.co/100x100.png',
    fallback: 'JM',
    lastMessage: 'Vamos marcar a reunião.',
    time: 'Ontem',
    online: true,
    messages: [
        { id: 'm4', text: 'Vamos marcar a reunião.', sender: 'other', time: 'Ontem' },
    ],
  },
];


type Conversation = typeof initialConversations[0];

export default function ChatPage() {
  const [conversations, setConversations] = useState(initialConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(conversations[0]);
  const [message, setMessage] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && selectedConversation) {
        const newMessage = {
            id: `m${Date.now()}`,
            text: message,
            sender: 'me',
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
    <div className="h-[calc(100vh-theme(spacing.20))] flex">
      <Card className="w-1/3 flex flex-col rounded-r-none border-r-0">
        <CardHeader className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Avatar>
                  <AvatarImage src="https://placehold.co/100x100.png" alt="Seu Avatar" data-ai-hint="person avatar" />
                  <AvatarFallback>UA</AvatarFallback>
              </Avatar>
              <h2 className="text-xl font-bold">Chat</h2>
            </div>
            <Button size="icon" variant="ghost">
                <Plus />
            </Button>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input placeholder="Buscar conversas..." className="pl-10" />
          </div>
        </CardHeader>
        <CardContent className="p-0 flex-1 overflow-y-auto">
          {conversations.map(convo => (
            <div 
              key={convo.id} 
              className={cn(
                "flex items-center gap-4 p-4 cursor-pointer hover:bg-accent",
                selectedConversation?.id === convo.id && 'bg-accent'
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
          ))}
        </CardContent>
      </Card>
      
      <div className="w-2/3 flex flex-col bg-card rounded-l-none">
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

            <main className="flex-1 p-6 overflow-y-auto bg-muted/20">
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

            <footer className="p-4 border-t">
              <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                <Button variant="ghost" size="icon" type="button">
                  <Smile />
                </Button>
                <Button variant="ghost" size="icon" type="button">
                  <Paperclip />
                </Button>
                <Input 
                  placeholder="Digite uma mensagem..." 
                  className="flex-1"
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
            <div className="text-center">
              <p className="text-muted-foreground">Selecione uma conversa para começar</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
