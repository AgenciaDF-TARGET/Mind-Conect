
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
    // Function to initialize Jitsi
    const startJitsi = () => {
      // Ensure container is available and no existing API instance
      if (jitsiContainerRef.current && !jitsiApiRef.current) {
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
        
        const api = new window.JitsiMeetExternalAPI(domain, options)
        jitsiApiRef.current = api

        api.addEventListener('videoConferenceLeft', () => {
          onClose()
        })
      }
    }

    // Function to cleanup Jitsi instance
    const cleanupJitsi = () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose()
        jitsiApiRef.current = null
      }
    }

    if (isOpen && typeof window.JitsiMeetExternalAPI !== 'undefined') {
      startJitsi()
    }

    // Return a cleanup function
    return () => {
      cleanupJitsi()
    }
  }, [isOpen, roomName, userName, onClose])

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent className="max-w-4xl h-[90vh] p-0">
        <DialogHeader className="hidden">
           <DialogTitle>Sala de Evento: {roomName}</DialogTitle>
        </DialogHeader>
        <div ref={jitsiContainerRef} className="w-full h-full" />
      </DialogContent>
    </Dialog>
  )
}
