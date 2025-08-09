
'use client'

import { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MoreVertical, Search, Send, Users, Video, Paperclip, Mic } from 'lucide-react'
import Link from 'next/link'
import slugify from 'slugify'

const contacts = [
  {
    id: 1,
    name: 'Ana Silva',
    avatar: 'https://placehold.co/100x100.png?text=AS',
    lastMessage: 'Ótimo, vamos marcar uma reunião!',
    time: '10:42',
    online: true,
  },
  {
    id: 2,
    name: 'Bruno Costa',
    avatar: 'https://placehold.co/100x100.png?text=BC',
    lastMessage: 'Pode me enviar o relatório?',
    time: '09:15',
    online: false,
  },
  {
    id: 3,
    name: 'Carla Dias',
    avatar: 'https://placehold.co/100x100.png?text=CD',
    lastMessage: 'O evento de networking foi excelente.',
    time: 'Ontem',
    online: true,
  },
  {
    id: 4,
    name: 'Daniel Alves',
    avatar: 'https://placehold.co/100x100.png?text=DA',
    lastMessage: 'Você: Claro, já estou preparando.',
    time: '2 dias atrás',
    online: false,
  },
]

const messagesData: { [key: number]: { sender: string; text: string; time: string }[] } = {
  1: [
    { sender: 'Ana Silva', text: 'Olá! Vi seu perfil e achei seu trabalho com IA muito interessante.', time: '10:30' },
    { sender: 'Você', text: 'Oi Ana, obrigado! Que bom que gostou. Seu trabalho com marketing de conteúdo também é fantástico.', time: '10:32' },
    { sender: 'Ana Silva', text: 'Acredito que poderíamos colaborar em um projeto. O que acha?', time: '10:40' },
    { sender: 'Ana Silva', text: 'Ótimo, vamos marcar uma reunião!', time: '10:42' },
  ],
  2: [
    { sender: 'Bruno Costa', text: 'Bom dia! Tudo certo para a apresentação de hoje?', time: '09:00' },
    { sender: 'Você', text: 'Bom dia, Bruno! Tudo pronto por aqui.', time: '09:05' },
    { sender: 'Bruno Costa', text: 'Pode me enviar o relatório?', time: '09:15' },
  ],
  3: [
    { sender: 'Carla Dias', text: 'O evento de networking foi excelente.', time: 'Ontem' },
  ],
  4: [
      { sender: 'Você', text: 'Claro, já estou preparando.', time: '2 dias atrás' },
  ]
}

export default function ChatPage() {
  const [selectedContactId, setSelectedContactId] = useState<number>(contacts[0].id)
  const [messages, setMessages] = useState(messagesData)
  const [newMessage, setNewMessage] = useState('')

  const selectedContact = contacts.find(c => c.id === selectedContactId)

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (newMessage.trim() === '' || !selectedContactId) return

    const newMsg = {
      sender: 'Você',
      text: newMessage,
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }

    const updatedMessages = {
      ...messages,
      [selectedContactId]: [...(messages[selectedContactId] || []), newMsg],
    }

    setMessages(updatedMessages)
    setNewMessage('')
  }
  
  const getJitsiRoomName = () => {
      if (!selectedContact) return '';
      // Create a consistent room name by sorting IDs and joining them
      const roomName = `chat-${[1, selectedContact.id].sort().join('-')}`;
      return slugify(roomName, { lower: true, strict: true });
  }

  return (
    <Card className="h-[calc(100vh-theme(spacing.20))] flex overflow-hidden">
      {/* Left Pane: Contacts List */}
      <div className="w-1/3 border-r bg-muted/20 flex flex-col">
        <div className="p-4 border-b">
            <div className='flex justify-between items-center mb-4'>
                <h2 className="text-xl font-bold">Conversas</h2>
                <Button variant="ghost" size="icon">
                    <Users className="h-5 w-5" />
                    <span className="sr-only">Criar novo grupo</span>
                </Button>
            </div>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Pesquisar ou começar uma nova conversa" className="pl-10" />
            </div>
        </div>
        <ScrollArea className="flex-1">
          {contacts.map(contact => (
            <div
              key={contact.id}
              className={`flex items-center p-4 cursor-pointer hover:bg-accent ${selectedContactId === contact.id ? 'bg-secondary' : ''}`}
              onClick={() => setSelectedContactId(contact.id)}
            >
              <Avatar className="h-12 w-12">
                <AvatarImage src={contact.avatar} alt={contact.name} data-ai-hint="person avatar" />
                <AvatarFallback>{contact.name.substring(0, 2)}</AvatarFallback>
                {contact.online && <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></div>}
              </Avatar>
              <div className="ml-4 flex-1">
                <p className="font-semibold">{contact.name}</p>
                <p className="text-sm text-muted-foreground truncate">{contact.lastMessage}</p>
              </div>
              <p className="text-xs text-muted-foreground">{contact.time}</p>
            </div>
          ))}
        </ScrollArea>
      </div>

      {/* Right Pane: Chat Window */}
      <div className="w-2/3 flex flex-col">
        {selectedContact ? (
          <>
            <div className="flex items-center p-3 border-b">
              <Avatar className="h-10 w-10">
                <AvatarImage src={selectedContact.avatar} alt={selectedContact.name} data-ai-hint="person avatar" />
                <AvatarFallback>{selectedContact.name.substring(0, 2)}</AvatarFallback>
              </Avatar>
              <div className="ml-4">
                <p className="font-semibold">{selectedContact.name}</p>
                <p className="text-sm text-muted-foreground">{selectedContact.online ? 'Online' : 'Offline'}</p>
              </div>
              <div className="ml-auto flex items-center gap-2">
                 <Button variant="ghost" size="icon" asChild>
                   <Link href={`/dashboard/eventos/${getJitsiRoomName()}`} target="_blank">
                      <Video className="h-5 w-5" />
                      <span className="sr-only">Iniciar chamada de vídeo</span>
                   </Link>
                </Button>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <ScrollArea className="flex-1 bg-background/50 p-6">
              <div className="flex flex-col gap-4">
                {(messages[selectedContact.id] || []).map((msg, index) => (
                  <div
                    key={index}
                    className={`flex items-end gap-2 ${msg.sender === 'Você' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender !== 'Você' && <Avatar className="h-8 w-8"><AvatarImage src={selectedContact.avatar} data-ai-hint="person avatar"/></Avatar>}
                    <div
                      className={`max-w-xs md:max-w-md lg:max-w-lg rounded-xl px-4 py-2 ${
                        msg.sender === 'Você' ? 'bg-primary text-primary-foreground' : 'bg-secondary'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p className={`text-xs mt-1 ${msg.sender === 'Você' ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>{msg.time}</p>
                    </div>
                     {msg.sender === 'Você' && <Avatar className="h-8 w-8"><AvatarImage src="https://placehold.co/100x100.png?text=UA" data-ai-hint="person avatar"/></Avatar>}
                  </div>
                ))}
              </div>
            </ScrollArea>

            <div className="p-4 border-t bg-background">
              <form className="flex items-center gap-2" onSubmit={handleSendMessage}>
                <Button variant="ghost" size="icon" type='button'>
                  <Paperclip className="h-5 w-5" />
                  <span className="sr-only">Anexar arquivo</span>
                </Button>
                <Input
                  autoComplete="off"
                  placeholder="Digite uma mensagem..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="flex-1"
                />
                 {newMessage.trim() ? (
                    <Button type="submit" size="icon">
                        <Send className="h-5 w-5" />
                    </Button>
                ) : (
                    <Button type="button" size="icon">
                        <Mic className="h-5 w-5" />
                    </Button>
                )}
              </form>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-muted-foreground">Selecione uma conversa para começar a conversar</p>
          </div>
        )}
      </div>
    </Card>
  )
}

  