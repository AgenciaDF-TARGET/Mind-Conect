
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, CameraOff, Expand, Mic, MicOff, Phone, UserPlus, Video, Volume2 } from 'lucide-react';

type Conversation = {
    name: string;
    avatarUrl: string;
}

interface VideoCallModalProps {
    callee: Conversation;
    onClose: () => void;
}

export default function VideoCallModal({ callee, onClose }: VideoCallModalProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const { toast } = useToast();
    
    useEffect(() => {
        const getCameraPermission = async () => {
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            toast({
                variant: 'destructive',
                title: 'Erro de Câmera',
                description: 'Seu navegador não suporta acesso à câmera.',
            });
            return;
          }
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            setHasCameraPermission(true);
    
            if (videoRef.current) {
              videoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Acesso à Câmera Negado',
              description: 'Por favor, habilite as permissões da câmera nas configurações do seu navegador.',
            });
            onClose(); // Close modal if permission is denied
          }
        };
    
        getCameraPermission();

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                const stream = videoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
    }, [onClose, toast]);

    const handleToggleMute = () => {
        setIsMuted(!isMuted);
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getAudioTracks().forEach(track => track.enabled = isMuted);
        }
    };
    
    const handleToggleCamera = () => {
        setIsCameraOff(!isCameraOff);
         if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getVideoTracks().forEach(track => track.enabled = isCameraOff);
        }
    };


    return (
        <div className="fixed inset-0 z-50 bg-gray-800 text-white flex flex-col">
            <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" autoPlay muted={isMuted}></video>
            <div className="absolute inset-0 bg-black/40"></div>
            
            <header className="relative z-10 p-4 flex justify-between items-start">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/70 rounded-full h-10 w-10">
                        <Expand className="h-5 w-5" />
                    </Button>
                </div>
                <div className="text-center">
                    <h2 className="text-2xl font-bold">{callee.name}</h2>
                    <p className="text-sm text-gray-300">Chamando...</p>
                </div>
                <div className="flex flex-col gap-3">
                    <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/70 rounded-full h-10 w-10">
                        <UserPlus className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="bg-black/50 hover:bg-black/70 rounded-full h-10 w-10" onClick={handleToggleCamera}>
                        {isCameraOff ? <CameraOff className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
                    </Button>
                </div>
            </header>

            <footer className="relative z-10 mt-auto p-6">
                <div className="flex justify-center items-center gap-4 bg-gray-900/60 backdrop-blur-md rounded-full p-3 max-w-sm mx-auto">
                     <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white">
                        <Video className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white">
                        <Volume2 className="h-6 w-6" />
                    </Button>
                     <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white" onClick={handleToggleMute}>
                        {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                    </Button>
                    <Button onClick={onClose} size="icon" className="rounded-full h-14 w-14 bg-red-500 hover:bg-red-600 text-white">
                        <Phone className="h-6 w-6" />
                    </Button>
                </div>
            </footer>
        </div>
    );
}
