
'use client'

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, CalendarPlus } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";
import { isToday, isSameDay } from "date-fns";
import slugify from "slugify";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CreateEventModal } from "./create-event-modal";
import Image from "next/image";

const getInitialEvents = () => [
  {
    title: 'Workshop de Vendas B2B',
    date: new Date(), // Live event
    location: 'Online',
    image: 'https://placehold.co/600x400.png',
  },
  {
    title: 'Mentoria de Marketing Digital',
    date: new Date(new Date().setDate(new Date().getDate() + 5)),
    location: 'Online',
    image: 'https://placehold.co/600x400.png',
  },
  {
    title: 'Reunião de Networking Geral',
    date: new Date(new Date().setDate(new Date().getDate() - 2)),
    location: 'Online',
    image: 'https://placehold.co/600x400.png',
  },
  {
    title: 'Apresentação de Startups (Pitch)',
    date: new Date(new Date().setDate(new Date().getDate() + 10)),
    location: 'Online',
    image: 'https://placehold.co/600x400.png',
  },
  {
    title: 'Palestra sobre IA para Negócios',
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    location: 'Online',
    image: 'https://placehold.co/600x400.png',
  },
];

type Event = {
    title: string;
    date: Date;
    location: string;
    image?: string;
}

export default function EventosPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClient, setIsClient] = useState(false)
  const [hoveredEvent, setHoveredEvent] = useState<Event | null>(null);

  useEffect(() => {
    setEvents(getInitialEvents());
    setIsClient(true)
  }, [])

  const handleCreateEvent = (newEvent: Omit<Event, 'image'> & { image?: string }) => {
    setEvents(prevEvents => [...prevEvents, { ...newEvent, image: newEvent.image || 'https://placehold.co/600x400.png' }].sort((a,b) => a.date.getTime() - b.date.getTime()));
  };

  const handleDayMouseEnter = (day: Date) => {
    const eventOnDay = events.find(event => isSameDay(event.date, day));
    if (eventOnDay) {
        setHoveredEvent(eventOnDay);
    }
  };

  const handleDayMouseLeave = () => {
    setHoveredEvent(null);
  };

  const isEventOnline = (eventDate: Date) => {
      return isToday(eventDate);
  }

  return (
    <div className="grid gap-8 md:grid-cols-3">
      <div className="md:col-span-2">
         <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Próximos Eventos ao Vivo</CardTitle>
            <CardDescription>
              Participe de reuniões, workshops e mentorias para impulsionar seu networking e aprendizado.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isClient && events.map((event, index) => {
              const online = isEventOnline(event.date);
              const roomName = slugify(event.title, { lower: true, strict: true });
              return (
                 <Card key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                  <div className="mb-4 sm:mb-0">
                    <h3 className="font-semibold">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {event.date.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })} &middot; {event.location}
                    </p>
                  </div>
                   <Button asChild disabled={!online} size="sm">
                     <Link href={online ? `/dashboard/eventos/${roomName}` : '#'}>
                        <Video className={`mr-2 h-4 w-4 ${online ? 'text-green-400' : 'text-red-400'}`} />
                        <span>{online ? 'Entrar na Sala' : 'Offline'}</span>
                     </Link>
                   </Button>
                </Card>
              )
            })}
          </CardContent>
        </Card>
      </div>
       <div className="relative">
         <Card className="sticky top-20">
            <CardHeader>
                <CardTitle>Calendário</CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex justify-center">
                 <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md"
                    disabled={(date) => date < new Date(new Date().setDate(new Date().getDate() - 1))}
                    onDayMouseEnter={handleDayMouseEnter}
                    onDayMouseLeave={handleDayMouseLeave}
                    modifiers={{
                        event: events.map(e => e.date)
                    }}
                    modifiersStyles={{
                        event: {
                            color: 'hsl(var(--primary-foreground))',
                            backgroundColor: 'hsl(var(--primary))'
                        }
                    }}
                />
            </CardContent>
             <CardFooter className="pt-6">
                <Button className="w-full" onClick={() => setIsModalOpen(true)}>
                    <CalendarPlus className="mr-2 h-4 w-4"/>
                    Criar Evento e Compartilhar
                </Button>
            </CardFooter>
         </Card>
         {hoveredEvent && (
            <Card className="absolute z-10 w-64 -left-72 top-0 shadow-2xl animate-in fade-in-50">
                {hoveredEvent.image && (
                     <Image 
                        src={hoveredEvent.image} 
                        alt={hoveredEvent.title}
                        width={256}
                        height={128}
                        className="w-full h-32 object-cover rounded-t-lg"
                        data-ai-hint="conference presentation"
                    />
                )}
                <CardHeader>
                    <CardTitle className="text-base">{hoveredEvent.title}</CardTitle>
                    <CardDescription className="text-xs">
                        {hoveredEvent.date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                    </CardDescription>
                </CardHeader>
            </Card>
         )}
       </div>
       <CreateEventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onEventCreate={handleCreateEvent}
       />
    </div>
  )
}
