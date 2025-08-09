
'use client'

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Video, CalendarPlus } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { isSameDay } from "date-fns";
import slugify from "slugify";
import { Button } from "@/components/ui/button";
import Link from "next/link";

const events = [
  {
    title: 'Workshop de Vendas B2B',
    date: new Date(), // Live event
    location: 'Online',
  },
  {
    title: 'Mentoria de Marketing Digital',
    date: new Date(new Date().setDate(new Date().getDate() + 5)),
    location: 'Online',
  },
  {
    title: 'Reunião de Networking Geral',
    date: new Date(new Date().setDate(new Date().getDate() - 2)),
    location: 'Online',
  },
  {
    title: 'Apresentação de Startups (Pitch)',
    date: new Date(new Date().setDate(new Date().getDate() + 10)),
    location: 'Online',
  },
  {
    title: 'Palestra sobre IA para Negócios',
    date: new Date(new Date().setDate(new Date().getDate() + 1)),
    location: 'Online',
  },
];

export default function EventosPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())

  const isEventOnline = (eventDate: Date) => {
      const today = new Date();
      return isSameDay(eventDate, today);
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
            {events.map((event, index) => {
              const online = isEventOnline(event.date);
              const roomName = slugify(event.title, { lower: true, strict: true });
              return (
                 <Card key={index} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4">
                  <div className="mb-4 sm:mb-0">
                    <h3 className="font-semibold">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {event.date.toLocaleDateString('pt-BR')} &middot; {event.location}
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
       <div>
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
                <Button className="w-full">
                    <CalendarPlus className="mr-2 h-4 w-4"/>
                    Criar Evento e Compartilhar
                </Button>
            </CardFooter>
         </Card>
       </div>
    </div>
  )
}
