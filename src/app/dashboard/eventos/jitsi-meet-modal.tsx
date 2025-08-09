
"use client"

import { useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

declare global {
  interface Window {
    JitsiMeetExternalAPI: any
  }
}

type JitsiMeetModalProps = {
  roomName: string
  userName: string
  isOpen: boolean
  onClose: () => void
}

export function JitsiMeetModal({ roomName, userName, isOpen, onClose }: JitsiMeetModalProps) {
  const jitsiContainerRef = useRef<HTMLDivElement>(null)
  const jitsiApiRef = useRef<any>(null)

  useEffect(() => {
    // Ensure Jitsi API is loaded and modal is open
    if (isOpen && typeof window.JitsiMeetExternalAPI !== 'undefined') {
      const domain = "meet.jit.si"
      const options = {
        roomName: roomName,
        width: "100%",
        height: "100%",
        parentNode: jitsiContainerRef.current,
        userInfo: {
          displayName: userName,
        },
        configOverwrite: {
          prejoinPageEnabled: false,
          startWithVideoMuted: false, // Start with video on
          startWithAudioMuted: false, // Start with audio on
          requireDisplayName: true,
          constraints: {
            video: {
              height: {
                ideal: 720,
                max: 720,
                min: 240,
              },
            },
          },
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          TOOLBAR_BUTTONS: [
            "microphone", "camera", "closedcaptions", "desktop", "fullscreen",
            "fodeviceselection", "hangup", "profile", "chat", "recording",
            "livestreaming", "etherpad", "sharedvideo", "settings", "raisehand",
            "videoquality", "filmstrip", "tileview", "videobackgroundblur",
            "stats", "shortcuts", "help"
          ],
        },
      }
      
      // Dispose of previous instance if it exists
      if(jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }

      // Create new Jitsi instance only if container is available
      if (jitsiContainerRef.current) {
         jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options)

        jitsiApiRef.current.addEventListener('videoConferenceLeft', () => {
            onClose();
        });
      }
    }

    // Cleanup function to dispose of the Jitsi API instance when the component unmounts or modal closes
    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose()
        jitsiApiRef.current = null
      }
    }
  }, [isOpen, roomName, userName, onClose])

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] p-0">
        <DialogHeader className="hidden">
           <DialogTitle>Sala de Evento: {roomName}</DialogTitle>
        </DialogHeader>
        <div ref={jitsiContainerRef} className="w-full h-full" />
      </DialogContent>
    </Dialog>
  )
}
