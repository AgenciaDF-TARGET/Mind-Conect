
'use client';

import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Check, MessageSquare, Phone, X } from 'lucide-react';

type Call = {
    callerName: string;
    callerAvatarUrl: string;
};

interface IncomingCallModalProps {
    caller: Call;
    onAccept: () => void;
    onReject: () => void;
}

export default function IncomingCallModal({ caller, onAccept, onReject }: IncomingCallModalProps) {
    return (
        <div className="fixed inset-0 z-50 bg-gray-800 text-white flex flex-col items-center justify-between p-8">
            <div className="absolute inset-0">
                <Image 
                    src={caller.callerAvatarUrl} 
                    alt={`Foto de ${caller.callerName}`} 
                    fill={true}
                    className="object-cover blur-md scale-110" 
                    data-ai-hint="person photo"
                />
                <div className="absolute inset-0 bg-black/60"></div>
            </div>

            <header className="relative z-10 text-center mt-12">
                <Avatar className="h-28 w-28 mx-auto border-4 border-white/50">
                    <AvatarImage src={caller.callerAvatarUrl} alt={caller.callerName} />
                    <AvatarFallback>{caller.callerName.substring(0,2)}</AvatarFallback>
                </Avatar>
                <h1 className="text-4xl font-bold mt-4">{caller.callerName}</h1>
                <p className="text-lg text-gray-300">Chamada de vídeo recebida...</p>
            </header>

            <footer className="relative z-10 w-full max-w-xs space-y-6">
                 <div className="flex justify-between">
                    <div className="flex flex-col items-center gap-2">
                        <Button variant="ghost" size="icon" className="rounded-full h-16 w-16 bg-white/20 hover:bg-white/30 text-white">
                            <MessageSquare className="h-7 w-7" />
                        </Button>
                        <span className="text-sm">Mensagem</span>
                    </div>
                 </div>
                <div className="flex justify-between">
                     <div className="flex flex-col items-center gap-2">
                        <Button onClick={onReject} size="icon" className="rounded-full h-16 w-16 bg-red-500 hover:bg-red-600 text-white">
                            <X className="h-8 w-8" />
                        </Button>
                        <span className="text-sm">Recusar</span>
                    </div>
                     <div className="flex flex-col items-center gap-2">
                        <Button onClick={onAccept} size="icon" className="rounded-full h-16 w-16 bg-green-500 hover:bg-green-600 text-white">
                            <Check className="h-8 w-8" />
                        </Button>
                        <span className="text-sm">Aceitar</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}
