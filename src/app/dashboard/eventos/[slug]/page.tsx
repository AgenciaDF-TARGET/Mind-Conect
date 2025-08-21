
'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Video } from 'lucide-react';
import VideoCallModal from '../../chat/video-call-modal';

export default function EventPage() {
  const params = useParams();
  const [isRoomOpen, setIsRoomOpen] = useState(false);
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const eventTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  // Mock callee for the VideoCallModal, as an event room doesn't have a single callee
  const eventRoomDetails = {
    id: slug, // Use slug as a unique ID for the room context
    otherUserId: 'event-room',
    name: eventTitle,
    avatarUrl: 'https://placehold.co/150x150.png',
  };

  return (
    <>
      <div className="space-y-6 py-6">
         <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold tracking-tight">{eventTitle}</h1>
          <Button asChild variant="outline">
              <Link href="/dashboard/eventos">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar para Eventos
              </Link>
          </Button>
         </div>
        <Card className="h-[calc(100vh-theme(spacing.48))] flex items-center justify-center">
          <CardContent className="text-center">
              <div className="flex flex-col items-center gap-6">
                  <Video className="h-24 w-24 text-primary" />
                  <div className="space-y-2">
                      <h2 className="text-2xl font-semibold">Sala do Evento Pronta</h2>
                      <p className="text-muted-foreground max-w-md">
                          Clique no botão abaixo para abrir a sala de videoconferência e iniciar seu evento.
                      </p>
                  </div>
                   <div className="flex items-center gap-6 text-muted-foreground">
                      <div className="flex items-center gap-2">
                          <Calendar className="h-5 w-5" />
                          <span>Data a ser confirmada</span>
                      </div>
                       <div className="flex items-center gap-2">
                          <Clock className="h-5 w-5" />
                          <span>Horário a ser confirmado</span>
                      </div>
                  </div>
                   <Button size="lg" className="mt-4" onClick={() => setIsRoomOpen(true)}>
                      <Video className="mr-2 h-5 w-5" />
                      Abrir Sala do Evento
                  </Button>
              </div>
          </CardContent>
        </Card>
      </div>

      {isRoomOpen && (
        <VideoCallModal 
            callee={eventRoomDetails}
            onClose={() => setIsRoomOpen(false)}
        />
      )}
    </>
  );
}
