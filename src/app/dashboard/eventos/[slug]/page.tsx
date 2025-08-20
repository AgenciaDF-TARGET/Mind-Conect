
'use client';

import { useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function EventPage() {
  const params = useParams();
  const slug = typeof params.slug === 'string' ? params.slug : '';
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  const eventTitle = slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  useEffect(() => {
    if (!slug) return;

    const domain = 'meet.jit.si';
    const options = {
      roomName: slug,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
      userInfo: {
          displayName: 'Usuário Atual',
          email: 'usuario@exemplo.com'
      },
      interfaceConfigOverwrite: {
        SHOW_JITSI_WATERMARK: false,
        SHOW_WATERMARK_FOR_GUESTS: false,
        DEFAULT_BACKGROUND: '#1a1a1a',
      },
      configOverwrite: {
        startWithAudioMuted: true,
        startWithVideoMuted: true,
        prejoinPageEnabled: false,
      },
    };

    if (window.JitsiMeetExternalAPI) {
      if (!jitsiApiRef.current) {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
      }
    } else {
      const script = document.createElement('script');
      script.src = `https://${domain}/external_api.js`;
      script.async = true;
      script.onload = () => {
        if (!jitsiApiRef.current) {
            jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
        }
      };
      document.body.appendChild(script);
    }

    return () => {
      jitsiApiRef.current?.dispose();
      jitsiApiRef.current = null;
    };
  }, [slug]);

  return (
    <div className="space-y-6 py-6">
       <h1 className="text-3xl font-bold tracking-tight">{eventTitle}</h1>
      <Card className="h-[calc(100vh-theme(spacing.48))]">
        <CardContent className="p-0 h-full">
            <div ref={jitsiContainerRef} className="h-full w-full rounded-lg overflow-hidden" />
        </CardContent>
      </Card>
    </div>
  );
}
