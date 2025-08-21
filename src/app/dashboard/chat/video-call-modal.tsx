
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, CameraOff, Expand, Mic, MicOff, Phone, UserPlus, Video, Volume2, Loader2, VideoOff } from 'lucide-react';
import { useUser } from '@/contexts/user-context';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

type Conversation = {
    id: string; // chatRoomId
    otherUserId: string;
    name: string;
    avatarUrl: string;
}

interface VideoCallModalProps {
    callee: Conversation;
    onClose: () => void;
    callId?: string; // If provided, this user is answering a call
}

export default function VideoCallModal({ callee, onClose, callId: existingCallId }: VideoCallModalProps) {
    const { user } = useUser();
    const localVideoRef = useRef<HTMLVideoElement>(null);
    const [hasCameraPermission, setHasCameraPermission] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const { toast } = useToast();
    const [callId, setCallId] = useState(existingCallId);
    const [callStatus, setCallStatus] = useState(existingCallId ? 'answered' : 'ringing');
    
    // Effect to create a new call if one doesn't exist (i.e., this user is the caller)
    useEffect(() => {
        if (!user || existingCallId) return; // Don't create if answering or no user
        
        const createCall = async () => {
            const newCallId = doc(collection(db, 'calls')).id; // Generate a unique ID
            const callDocRef = doc(db, 'calls', newCallId);
            await setDoc(callDocRef, {
                callerId: user.uid,
                callerName: user.displayName,
                callerAvatarUrl: user.photoURL,
                calleeId: callee.otherUserId,
                calleeName: callee.name,
                calleeAvatarUrl: callee.avatarUrl,
                status: 'ringing',
                createdAt: serverTimestamp(),
            });
            setCallId(newCallId);
        };

        createCall();

    }, [user, callee, existingCallId]);

    // Effect to listen for call status changes (e.g., rejected, ended)
    useEffect(() => {
        if (!callId) return;

        const callDocRef = doc(db, 'calls', callId);
        const unsubscribe = onSnapshot(callDocRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                setCallStatus(data.status);

                if (data.status === 'rejected' || data.status === 'ended') {
                    toast({
                        title: data.status === 'rejected' ? "Chamada Rejeitada" : "Chamada Encerrada",
                        description: `${callee.name} ${data.status === 'rejected' ? 'rejeitou a chamada.' : 'encerrou a chamada.'}`,
                    });
                    // Caller should clean up the doc after seeing the status
                    if(user?.uid === data.callerId) {
                       deleteDoc(callDocRef);
                    }
                    onClose();
                }
            } else {
                // Document was deleted (e.g., call ended or rejected), so close the modal
                onClose();
            }
        });
        
        return () => unsubscribe();
    }, [callId, onClose, toast, callee.name, user?.uid]);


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
    
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            setHasCameraPermission(false);
            toast({
              variant: 'destructive',
              title: 'Acesso à Câmera Negado',
              description: 'Por favor, habilite as permissões da câmera nas configurações do seu navegador.',
            });
            handleEndCall(); // Close modal if permission is denied
          }
        };
    
        getCameraPermission();

        // Cleanup function to stop camera tracks when component unmounts
        return () => {
            if (localVideoRef.current && localVideoRef.current.srcObject) {
                const stream = localVideoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [toast]); // Removed onClose from dependencies to prevent re-triggering
    
    const handleEndCall = async () => {
        if (callId) {
            const callDocRef = doc(db, 'calls', callId);
            await deleteDoc(callDocRef);
        }
        onClose(); // Close modal locally immediately
    };

    const handleToggleMute = () => {
        const newMutedState = !isMuted;
        setIsMuted(newMutedState);
        if (localVideoRef.current && localVideoRef.current.srcObject) {
            const stream = localVideoRef.current.srcObject as MediaStream;
            stream.getAudioTracks().forEach(track => track.enabled = !newMutedState);
        }
    };
    
    const handleToggleCamera = () => {
        const newCameraOffState = !isCameraOff;
        setIsCameraOff(newCameraOffState);
         if (localVideoRef.current && localVideoRef.current.srcObject) {
            const stream = localVideoRef.current.srcObject as MediaStream;
            stream.getVideoTracks().forEach(track => track.enabled = !newCameraOffState);
        }
    };

    const getStatusText = () => {
        switch (callStatus) {
            case 'ringing': return 'Chamando...';
            case 'answered': return 'Em chamada';
            case 'connecting': return 'Conectando...';
            default: return 'Chamando...';
        }
    }


    return (
        <div className="fixed inset-0 z-50 bg-gray-900 text-white flex flex-col">
            {/* Background Image of Callee */}
             <div className="absolute inset-0 w-full h-full bg-black">
                <Image 
                    src={callee.avatarUrl} 
                    alt={`Foto de ${callee.name}`} 
                    fill={true}
                    className="object-cover opacity-20 blur-lg scale-110" 
                    data-ai-hint="person photo"
                />
            </div>

             {/* Callee's avatar and info in the center */}
            <main className="flex-1 flex flex-col items-center justify-center text-center z-10 p-4">
                 <Avatar className="h-32 w-32 border-4 border-white/30 mb-4">
                    <AvatarImage src={callee.avatarUrl} alt={callee.name} />
                    <AvatarFallback>{callee.name.substring(0,2)}</AvatarFallback>
                </Avatar>
                <h2 className="text-4xl font-bold">{callee.name}</h2>
                <p className="text-lg text-gray-300 flex items-center justify-center gap-2 mt-2">
                    {callStatus === 'ringing' ? <Loader2 className="h-5 w-5 animate-spin" /> : <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse"></span>}
                    {getStatusText()}
                </p>
                <div className="mt-6 bg-black/30 backdrop-blur-sm p-3 rounded-lg flex items-center gap-2 text-sm text-yellow-300 border border-yellow-300/30">
                    <VideoOff className="h-5 w-5" />
                    <span>A transmissão de vídeo do outro participante não está disponível no momento.</span>
                </div>
            </main>

             {/* Local Video (Picture-in-Picture) */}
            <div className="absolute top-4 right-4 z-20">
                <video ref={localVideoRef} className="w-32 h-48 md:w-48 md:h-64 object-cover rounded-lg shadow-lg border-2 border-white/20 bg-black" autoPlay muted playsInline></video>
            </div>
            
            <footer className="relative z-10 mt-auto p-6">
                <div className="flex justify-center items-center gap-4 bg-gray-900/60 backdrop-blur-md rounded-full p-3 max-w-sm mx-auto">
                     <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white" onClick={handleToggleCamera}>
                        {isCameraOff ? <CameraOff className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white">
                        <Volume2 className="h-6 w-6" />
                    </Button>
                     <Button variant="ghost" size="icon" className="rounded-full h-14 w-14 bg-white/20 hover:bg-white/30 text-white" onClick={handleToggleMute}>
                        {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                    </Button>
                    <Button onClick={handleEndCall} size="icon" className="rounded-full h-14 w-14 bg-red-500 hover:bg-red-600 text-white">
                        <Phone className="h-6 w-6" />
                    </Button>
                </div>
            </footer>
        </div>
    );
}

    
