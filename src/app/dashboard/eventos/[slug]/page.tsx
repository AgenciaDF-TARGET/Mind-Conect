
'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, Video } from 'lucide-react';

export default function EventPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const eventTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  return (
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
                        Clique no botão abaixo para abrir uma nova sala de videoconferência e iniciar seu evento.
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
                 <Button asChild size="lg" className="mt-4">
                    <a href="https://meet.new" target="_blank" rel="noopener noreferrer">
                        <Video className="mr-2 h-5 w-5" />
                        Abrir Sala no Google Meet
                    </a>
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
