
'use client'

import { useEffect, useState } from 'react';
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowRight, Video, Plus, CalendarPlus, Loader2 } from "lucide-react";
import Link from "next/link";
import slugify from 'slugify';
import CreateEventModal, { type EventFormValues } from './create-event-modal';
import Image from 'next/image';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, onSnapshot, query, orderBy, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useUser } from '@/contexts/user-context';
import { useToast } from '@/hooks/use-toast';

type Event = {
    id: string;
    title: string;
    date: Date;
    location: string;
    imageUrl: string;
    attendees: { name: string; avatarUrl: string; }[];
    isLive: boolean;
};

const generateSlug = (title: string) => {
  return slugify(title, { lower: true, strict: true });
}

export default function EventosPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [events, setEvents] = useState<Event[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredEvent, setHoveredEvent] = useState<Event | null>(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const { user, loading } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    if (loading || !user) return;
    const q = query(collection(db, "events"), orderBy("date", "asc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const eventsData: Event[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        eventsData.push({ 
            id: doc.id, 
            ...data,
            date: data.date.toDate(),
        } as Event);
      });
      setEvents(eventsData);
    });
    return () => unsubscribe();
  }, [loading, user]);

  const handleCreateEvent = async (data: EventFormValues) => {
    if (!user) {
        toast({ title: "Erro de Autenticação", description: "Você precisa estar logado para criar um evento.", variant: "destructive" });
        return;
    }
    try {
        let imageUrl = "https://placehold.co/600x400.png";
        if (data.image) {
            const imageFile = data.image as File;
            const filePath = `events/${user.uid}/${Date.now()}_${imageFile.name}`;
            const storageRef = ref(storage, filePath);
            
            await uploadBytes(storageRef, imageFile);
            imageUrl = await getDownloadURL(storageRef);
        }
        
        await addDoc(collection(db, 'events'), {
            title: data.title,
            date: data.date,
            location: data.location,
            imageUrl,
            createdAt: serverTimestamp(),
            attendees: [],
            isLive: false,
        });

    } catch (error: any) {
        console.error("Error creating event: ", error);
        toast({ title: "Erro ao Criar Evento", description: `Ocorreu um erro: ${error.message}`, variant: "destructive" });
    }
  };

  if (loading) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  const liveEvent = events.find(e => e.isLive);
  const upcomingEvents = events.filter(e => !e.isLive && e.date.getTime() >= new Date().setHours(0,0,0,0));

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
          {upcomingEvents.length > 0 ? upcomingEvents.map((event) => (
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
          )) : (
            <Card className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
                <CalendarPlus className="h-12 w-12 mb-4" />
                <h3 className="text-lg font-semibold">Nenhum evento agendado</h3>
                <p>Crie um novo evento para começar.</p>
            </Card>
          )}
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
                <Plus className="mr-2" />
                Criar Novo Evento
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
