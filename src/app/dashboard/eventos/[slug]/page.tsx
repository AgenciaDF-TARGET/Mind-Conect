
'use client'

import { useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Loader } from 'lucide-react';

declare global {
  interface Window {
    JitsiMeetExternalAPI: any;
  }
}

export default function MeetingPage() {
  const jitsiContainerRef = useRef<HTMLDivElement>(null);
  const jitsiApiRef = useRef<any>(null);
  const params = useParams();
  const router = useRouter();
  const roomName = params.slug as string;

  useEffect(() => {
    if (typeof window === 'undefined' || !roomName) {
      return;
    }

    const loadJitsiScript = () => {
      return new Promise<void>((resolve) => {
        if (window.JitsiMeetExternalAPI) {
          return resolve();
        }
        const script = document.createElement('script');
        script.src = 'https://meet.jit.si/external_api.js';
        script.async = true;
        script.onload = () => resolve();
        document.body.appendChild(script);
      });
    };

    const startConference = async () => {
      await loadJitsiScript();

      // Cleanup previous instance if any
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
      
      if (jitsiContainerRef.current) {
        const domain = 'meet.jit.si';
        const options = {
          roomName: roomName,
          parentNode: jitsiContainerRef.current,
          width: '100%',
          height: '100%',
          configOverwrite: {
            prejoinPageEnabled: false,
            startWithVideoMuted: false,
            startWithAudioMuted: false,
            requireDisplayName: true,
          },
          interfaceConfigOverwrite: {
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
            SHOW_BRAND_WATERMARK: false,
            TOOLBAR_BUTTONS: [
              "microphone", "camera", "closedcaptions", "desktop", "fullscreen",
              "fodeviceselection", "hangup", "profile", "chat", "recording",
              "livestreaming", "etherpad", "sharedvideo", "settings", "raisehand",
              "videoquality", "filmstrip", "tileview", "videobackgroundblur",
              "stats", "shortcuts", "help"
            ],
          },
          userInfo: {
            displayName: 'Usuário Atual',
            email: 'usuario@exemplo.com'
          },
        };
        const api = new window.JitsiMeetExternalAPI(domain, options);
        jitsiApiRef.current = api;

        api.addEventListener('videoConferenceLeft', () => {
          router.push('/dashboard/eventos');
        });
      }
    };

    startConference();

    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [roomName, router]);

  if (!roomName) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <Loader className="h-8 w-8 animate-spin" />
        <p className="ml-2">Carregando sala...</p>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-black">
      <div ref={jitsiContainerRef} className="h-full w-full" />
    </div>
  );
}
