
'use client';

import { useEffect, useState } from 'react';
import { useUser } from '@/contexts/user-context';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import IncomingCallModal from './incoming-call-modal';
import VideoCallModal from './video-call-modal';

type Call = {
    id: string;
    callerId: string;
    callerName: string;
    callerAvatarUrl: string;
    calleeId: string;
    status: 'ringing' | 'answered' | 'rejected' | 'ended';
};

export default function IncomingCallManager() {
    const { user } = useUser();
    const [incomingCall, setIncomingCall] = useState<Call | null>(null);
    const [callInProgress, setCallInProgress] = useState<Call | null>(null);

    useEffect(() => {
        if (!user) return;

        const callsRef = collection(db, 'calls');
        const q = query(callsRef, where('calleeId', '==', user.uid), where('status', '==', 'ringing'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            if (!snapshot.empty) {
                const callDoc = snapshot.docs[0];
                setIncomingCall({ id: callDoc.id, ...callDoc.data() } as Call);
            } else {
                setIncomingCall(null);
            }
        });

        return () => unsubscribe();
    }, [user]);

    const handleAccept = async () => {
        if (!incomingCall) return;
        const callDocRef = doc(db, 'calls', incomingCall.id);
        await updateDoc(callDocRef, { status: 'answered' });
        setCallInProgress(incomingCall);
        setIncomingCall(null);
    };

    const handleReject = async () => {
        if (!incomingCall) return;
        const callDocRef = doc(db, 'calls', incomingCall.id);
        await updateDoc(callDocRef, { status: 'rejected' });
        setIncomingCall(null);
    };

    const handleEndCall = () => {
        if (!callInProgress) return;
        const callDocRef = doc(db, 'calls', callInProgress.id);
        // Clean up the call document after it has ended
        deleteDoc(callDocRef); 
        setCallInProgress(null);
    };
    
    if (callInProgress) {
        return (
            <VideoCallModal 
                callee={{
                    id: '', // Not relevant here
                    otherUserId: callInProgress.callerId,
                    name: callInProgress.callerName,
                    avatarUrl: callInProgress.callerAvatarUrl,
                }}
                onClose={handleEndCall}
                callId={callInProgress.id}
            />
        )
    }

    if (incomingCall) {
        return (
            <IncomingCallModal 
                caller={incomingCall}
                onAccept={handleAccept}
                onReject={handleReject}
            />
        );
    }

    return null;
}
