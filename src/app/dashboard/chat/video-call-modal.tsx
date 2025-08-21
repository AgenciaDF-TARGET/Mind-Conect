
'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Camera, CameraOff, Mic, MicOff, Phone, UserPlus, VideoOff, Copy, Info, Users, MessageSquare, LayoutGrid, Hand, ScreenShare, MoreVertical, X } from 'lucide-react';
import { useUser } from '@/contexts/user-context';
import { db } from '@/lib/firebase';
import { collection, doc, onSnapshot, serverTimestamp, setDoc, deleteDoc } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

type Conversation = {
    id: string; // chatRoomId or event slug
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
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const { toast } = useToast();
    const [callId, setCallId] = useState(existingCallId);
    
    // For event rooms, we don't need the call creation/listening logic
    const isEventRoom = callee.otherUserId === 'event-room';
    
    // Effect to create a new call if one doesn't exist (i.e., this user is the caller)
    useEffect(() => {
        if (!user || existingCallId || isEventRoom) return; 
        
        const createCall = async () => {
            const newCallId = doc(collection(db, 'calls')).id;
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

    }, [user, callee, existingCallId, isEventRoom]);

    // Effect to listen for call status changes (e.g., rejected, ended)
    useEffect(() => {
        if (!callId || isEventRoom) return;

        const callDocRef = doc(db, 'calls', callId);
        const unsubscribe = onSnapshot(callDocRef, (doc) => {
            if (doc.exists()) {
                const data = doc.data();
                if (data.status === 'rejected' || data.status === 'ended') {
                    toast({
                        title: data.status === 'rejected' ? "Chamada Rejeitada" : "Chamada Encerrada",
                        description: `${callee.name} ${data.status === 'rejected' ? 'rejeitou a chamada.' : 'encerrou a chamada.'}`,
                    });
                    if(user?.uid === data.callerId) {
                       deleteDoc(callDocRef);
                    }
                    onClose();
                }
            } else {
                onClose();
            }
        });
        
        return () => unsubscribe();
    }, [callId, onClose, toast, callee.name, user?.uid, isEventRoom]);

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
    
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
            }
          } catch (error) {
            console.error('Error accessing camera:', error);
            toast({
              variant: 'destructive',
              title: 'Acesso à Câmera Negado',
              description: 'Por favor, habilite as permissões da câmera nas configurações do seu navegador.',
            });
            handleEndCall();
          }
        };
    
        getCameraPermission();

        return () => {
            if (localVideoRef.current && localVideoRef.current.srcObject) {
                const stream = localVideoRef.current.srcObject as MediaStream;
                stream.getTracks().forEach(track => track.stop());
            }
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [toast]);
    
    const handleEndCall = async () => {
        if (callId && !isEventRoom) {
            const callDocRef = doc(db, 'calls', callId);
            await deleteDoc(callDocRef);
        }
        onClose();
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

    const copyMeetingLink = () => {
        const link = `https://conectamente/eventos/${callee.id}`;
        navigator.clipboard.writeText(link);
        toast({ title: "Link copiado!", description: "O link da reunião foi copiado para a área de transferência." });
    }

    return (
        <div className="fixed inset-0 z-50 bg-gray-800 text-white flex flex-col">
            <main className="flex-1 flex items-center justify-center text-center p-4 relative bg-black/80">
                <video ref={localVideoRef} className="w-full h-full object-cover" autoPlay muted playsInline></video>
                
                <div className="absolute bottom-4 right-4 z-20 h-32 w-48 bg-gray-900 rounded-lg overflow-hidden border-2 border-white/20 flex flex-col items-center justify-center text-center">
                    <Avatar className="h-16 w-16 border-2 border-white/30">
                        <AvatarImage src={callee.avatarUrl} alt={callee.name} />
                        <AvatarFallback>{callee.name.substring(0,2)}</AvatarFallback>
                    </Avatar>
                     <p className="text-sm font-semibold mt-2">{callee.name}</p>
                     <p className="text-xs text-muted-foreground">Vídeo do convidado indisponível</p>
                </div>

                <Card className="absolute top-4 left-4 z-20 w-80 text-left">
                    <CardContent className="p-4 space-y-3">
                        <div className="flex justify-between items-start">
                            <h3 className="font-semibold text-lg">Sua reunião está pronta</h3>
                            <Button variant="ghost" size="icon" className="h-6 w-6"><X className="h-4 w-4"/></Button>
                        </div>
                        <Button className="w-full">
                            <UserPlus className="mr-2 h-4 w-4"/> Adicionar outras pessoas
                        </Button>
                        <p className="text-sm text-muted-foreground">Ou compartilhe este link da reunião com quem você quer que participe</p>
                        <div className="flex items-center gap-2">
                            <Input readOnly value={`meet.google.com/xyz-abc-def`} className="bg-muted text-sm" />
                             <Button variant="outline" size="icon" onClick={copyMeetingLink}><Copy className="h-4 w-4"/></Button>
                        </div>
                    </CardContent>
                </Card>

            </main>
            
            <footer className="relative z-10 p-4 bg-[#202124]">
                <div className="flex justify-between items-center">
                    <div className="text-sm font-medium">
                       <span>{callee.name}</span>
                    </div>

                    <div className="flex items-center gap-3">
                         <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30 text-white" onClick={handleToggleMute}>
                            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
                        </Button>
                         <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30 text-white" onClick={handleToggleCamera}>
                            {isCameraOff ? <CameraOff className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
                        </Button>
                         <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30 text-white">
                            <Hand className="h-6 w-6" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30 text-white">
                            <ScreenShare className="h-6 w-6" />
                        </Button>
                        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 bg-white/20 hover:bg-white/30 text-white">
                            <MoreVertical className="h-6 w-6" />
                        </Button>
                        <Button onClick={handleEndCall} size="icon" className="rounded-full h-12 w-12 bg-red-500 hover:bg-red-600 text-white">
                            <Phone className="h-6 w-6" />
                        </Button>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20"><Info /></Button>
                        <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20"><Users /></Button>
                        <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20"><MessageSquare /></Button>
                        <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20"><LayoutGrid /></Button>
                    </div>
                </div>
            </footer>
        </div>
    );
}
