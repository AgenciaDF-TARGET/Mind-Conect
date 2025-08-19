
'use client';

import { useEffect, useRef } from 'react';
import { Card, CardContent } from '@/components/ui/card';

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function EventPage({ params }: { params: { slug: string } }) {
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);

  const eventTitle = params.slug.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  useEffect(() => {
    const domain = 'meet.jit.si';
    const options = {
      roomName: params.slug,
      width: '100%',
      height: '100%',
      parentNode: jitsiContainerRef.current,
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
      jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
    } else {
      const script = document.createElement('script');
      script.src = `https://${domain}/external_api.js`;
      script.async = true;
      script.onload = () => {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options);
      };
      document.body.appendChild(script);
    }

    return () => {
      jitsiApiRef.current?.dispose();
    };
  }, [params.slug]);

  return (
    <div className="space-y-6">
       <h1 className="text-3xl font-bold tracking-tight">{eventTitle}</h1>
      <Card className="h-[calc(100vh-theme(spacing.48))]">
        <CardContent className="p-0 h-full">
            <div ref={jitsiContainerRef} className="h-full w-full rounded-lg overflow-hidden" />
        </CardContent>
      </Card>
    </div>
  );
}
