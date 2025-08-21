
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
        // Listen for calls for the current user that are ringing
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
    
     useEffect(() => {
        if (!user) return;
        // Listen for calls that this user has answered on another device
        const answeredQuery = query(collection(db, 'calls'), where('calleeId', '==', user.uid), where('status', '==', 'answered'));
        const unsubscribeAnswered = onSnapshot(answeredQuery, (snapshot) => {
            if (!snapshot.empty && !callInProgress) {
                 const callDoc = snapshot.docs[0];
                 const callData = { id: callDoc.id, ...callDoc.data() } as Call;
                 // If a call is answered, start the video call but don't show incoming modal
                 setCallInProgress(callData);
                 setIncomingCall(null);
            }
        });

        return () => unsubscribeAnswered();
    }, [user, callInProgress]);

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
        // Using deleteDoc instead of updateDoc to clean up rejected calls immediately
        await deleteDoc(callDocRef);
        setIncomingCall(null);
    };

    const handleEndCall = () => {
        if (!callInProgress) return;
        const callDocRef = doc(db, 'calls', callInProgress.id);
        // Clean up the call document after it has ended by deleting it
        deleteDoc(callDocRef); 
        setCallInProgress(null);
    };
    
    // If a call is in progress, show the main video call window
    if (callInProgress) {
        return (
            <VideoCallModal 
                callee={{ // From the callee's perspective, the caller is the "other user"
                    id: callInProgress.id,
                    otherUserId: callInProgress.callerId,
                    name: callInProgress.callerName,
                    avatarUrl: callInProgress.callerAvatarUrl,
                }}
                onClose={handleEndCall}
                callId={callInProgress.id} // Pass the callId to listen for status changes
            />
        )
    }

    // If there is an incoming call, show the modal to accept/reject
    if (incomingCall) {
        return (
            <IncomingCallModal 
                caller={incomingCall}
                onAccept={handleAccept}
                onReject={handleReject}
            />
        );
    }

    // Otherwise, render nothing
    return null;
}
