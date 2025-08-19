
'use client'

import { useEffect, useState } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowRight, Video, Plus, Share2 } from "lucide-react";
import Link from "next/link";
import slugify from 'slugify';
import CreateEventModal from './create-event-modal';
import Image from 'next/image';

const initialEventsData = [
  {
    id: 1,
    title: "Webinar: O Futuro da Tecnologia",
    date: new Date(2025, 7, 9, 10, 30, 0),
    location: "Online",
    imageUrl: "https://placehold.co/600x400.png",
    attendees: [
      { name: "Ana", avatarUrl: "https://placehold.co/100x100.png" },
      { name: "Carlos", avatarUrl: "https://placehold.co/100x100.png" },
      { name: "Beatriz", avatarUrl: "https://placehold.co/100x100.png" },
    ],
    isLive: true,
  },
  {
    id: 2,
    title: "Networking para Empreendedores",
    date: new Date(2025, 7, 15, 18, 0, 0),
    location: "Online",
    imageUrl: "https://placehold.co/600x400.png",
    attendees: [],
    isLive: false,
  },
  {
    id: 3,
    title: "Workshop de Design Thinking",
    date: new Date(2025, 8, 2, 14, 0, 0),
    location: "Online",
    imageUrl: "https://placehold.co/600x400.png",
    attendees: [
       { name: "Daniel", avatarUrl: "https://placehold.co/100x100.png" },
    ],
    isLive: false,
  },
];

type Event = typeof initialEventsData[0];

const generateSlug = (title: string) => {
  return slugify(title, { lower: true, strict: true });
}

export default function EventosPage() {
  const [date, setDate] = useState<Date | undefined>(new Date(2025, 7, 9));
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredEvent, setHoveredEvent] = useState<Event | null>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    setEvents(initialEventsData);
  }, []);

  const handleCreateEvent = (newEvent: Omit<Event, 'id' | 'attendees' | 'isLive'>) => {
    const eventToAdd: Event = {
      ...newEvent,
      id: Date.now(),
      attendees: [],
      isLive: false,
    };
    setEvents(prevEvents => [eventToAdd, ...prevEvents].sort((a,b) => a.date.getTime() - b.date.getTime()));
  };

  const liveEvent = events.find(e => e.isLive);
  const upcomingEvents = events.filter(e => !e.isLive);

  const handleDayMouseEnter = (day: Date, modifiers: any, e: React.MouseEvent) => {
    const eventOnDay = events.find(event => event.date.toDateString() === day.toDateString());
    if (eventOnDay) {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      setPopoverPosition({ top: rect.top + window.scrollY, left: rect.left + window.scrollX + rect.width + 10 });
      setHoveredEvent(eventOnDay);
    }
  };

  const handleDayMouseLeave = () => {
    setHoveredEvent(null);
  };
  
  return (
    <div className="grid gap-8 md:grid-cols-[1fr_350px] py-6">
      <div>
        {liveEvent && (
          <Card className="mb-8 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground shadow-xl">
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Evento ao vivo agora!</CardTitle>
                <Badge variant="destructive" className="animate-pulse">AO VIVO</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <h3 className="text-2xl font-bold mb-2">{liveEvent.title}</h3>
              <p className="mb-4">Junte-se a dezenas de outros profissionais neste evento imperdível.</p>
              <Button asChild variant="secondary" className="font-bold">
                <Link href={`/dashboard/eventos/${generateSlug(liveEvent.title)}`}>
                  <Video className="mr-2" />
                  Entrar na sala
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Próximos Eventos</h2>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="mr-2" />
            Criar Evento
          </Button>
        </div>

        <div className="space-y-4">
          {upcomingEvents.map((event) => (
            <Card key={event.id}>
              <CardContent className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="text-center w-16">
                    <p className="text-sm text-muted-foreground">{event.date.toLocaleString('pt-BR', { month: 'short' }).toUpperCase()}</p>
                    <p className="text-2xl font-bold">{event.date.getDate()}</p>
                  </div>
                  <div>
                    <h3 className="font-semibold">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {event.date.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} às {event.date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} &middot; {event.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex -space-x-2">
                    {event.attendees.slice(0, 3).map(attendee => (
                        <Avatar key={attendee.name} className="h-8 w-8 border-2 border-background">
                            <AvatarImage src={attendee.avatarUrl} data-ai-hint="person avatar" />
                            <AvatarFallback>{attendee.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                    ))}
                    {event.attendees.length > 3 && (
                        <Avatar className="h-8 w-8 border-2 border-background">
                            <AvatarFallback>+{event.attendees.length - 3}</AvatarFallback>
                        </Avatar>
                    )}
                  </div>
                  <Button variant="ghost" size="icon" asChild>
                     <Link href={`/dashboard/eventos/${generateSlug(event.title)}`}>
                        <ArrowRight />
                     </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <aside className="space-y-6">
        <Card>
          <CardContent className="p-0">
             <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="w-full"
                ISOWeek
                disabled={(d) => d < new Date("1900-01-01")}
                onDayMouseEnter={handleDayMouseEnter}
                onDayMouseLeave={handleDayMouseLeave}
                modifiers={{
                  hasEvent: events.map(event => event.date),
                }}
                modifiersStyles={{
                  hasEvent: {
                    fontWeight: 'bold',
                    textDecoration: 'underline',
                  },
                }}
              />
          </CardContent>
          <CardFooter className="p-4">
              <Button className="w-full" onClick={() => setIsModalOpen(true)}>
                <Share2 className="mr-2" />
                Criar e Compartilhar Evento
             </Button>
          </CardFooter>
        </Card>
      </aside>

      {hoveredEvent && (
        <div 
          className="absolute z-10" 
          style={{ top: `${popoverPosition.top}px`, left: `${popoverPosition.left}px` }}
        >
          <Card className="w-64 shadow-lg">
            <Image src={hoveredEvent.imageUrl} alt={hoveredEvent.title} width={300} height={150} className="rounded-t-lg object-cover w-full h-32" />
            <CardHeader>
              <CardTitle className="text-base">{hoveredEvent.title}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      <CreateEventModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreateEvent={handleCreateEvent}
      />
    </div>
  );
}
