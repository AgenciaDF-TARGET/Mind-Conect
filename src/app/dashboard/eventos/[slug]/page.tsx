
'use client';

import { useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Calendar, Clock, VideoOff } from 'lucide-react';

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
                <VideoOff className="h-24 w-24 text-muted-foreground" />
                <div className="space-y-2">
                    <h2 className="text-2xl font-semibold">A funcionalidade de vídeo ao vivo foi desativada.</h2>
                    <p className="text-muted-foreground">
                        Este evento está agendado, mas a sala de vídeo não está mais disponível.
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
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
