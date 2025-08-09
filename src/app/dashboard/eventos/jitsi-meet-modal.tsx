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
    if (isOpen && typeof window.JitsiMeetExternalAPI !== "undefined" && jitsiContainerRef.current) {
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
          startWithAudioMuted: false,
          startWithVideoMuted: false, // Iniciar com vídeo ligado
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
      jitsiApiRef.current = new window.JitsiMeetExternalAPI(domain, options)

      // Solicitar permissões ao carregar
      jitsiApiRef.current.executeCommand('toggleVideo');
      jitsiApiRef.current.executeCommand('toggleAudio');


      jitsiApiRef.current.addEventListener('videoConferenceLeft', () => {
        onClose();
      });

    }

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
