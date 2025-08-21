
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, Dispatch, SetStateAction } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot, updateDoc, serverTimestamp, getDoc } from 'firebase/firestore';
import { getDatabase, ref, onValue, goOffline, goOnline, onDisconnect, set } from "firebase/database";
import { app, db } from '@/lib/firebase';

// Define the structure of the user's profile data from Firestore
export interface UserProfile {
  title?: string;
  location?: string;
  about?: string;
  skills?: string[];
  connections?: string[];
  online?: boolean;
  lastSeen?: any;
}

interface UserContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  setUser: Dispatch<SetStateAction<FirebaseUser | null>>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const auth = getAuth(app);
  const rtdb = getDatabase(app);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setProfile(null);
        setLoading(false);
      }
    });
    return () => unsubscribeAuth();
  }, [auth]);

  useEffect(() => {
    if (!user) {
      return;
    }
    
    setLoading(true);
    const userStatusDatabaseRef = ref(rtdb, '/status/' + user.uid);
    const userStatusFirestoreRef = doc(db, '/users/' + user.uid);

    const isOfflineForFirestore = {
        online: false,
        lastSeen: serverTimestamp(),
    };

    const isOnlineForFirestore = {
        online: true,
        lastSeen: serverTimestamp(),
    };

    // Listen for connection state and update accordingly
    const connectedRef = ref(rtdb, '.info/connected');
    const unsubscribeConnected = onValue(connectedRef, (snap) => {
        if (snap.val() === false) {
            // Use updateDoc only after confirming the document exists
            getDoc(userStatusFirestoreRef).then(docSnap => {
                if (docSnap.exists()) {
                    updateDoc(userStatusFirestoreRef, isOfflineForFirestore);
                }
            });
            return;
        }

        onDisconnect().set(isOfflineForFirestore).then(() => {
            getDoc(userStatusFirestoreRef).then(docSnap => {
                if (docSnap.exists()) {
                    set(userStatusDatabaseRef, isOnlineForFirestore);
                    updateDoc(userStatusFirestoreRef, isOnlineForFirestore);
                }
            });
        });
    });

    const profileDocRef = doc(db, "users", user.uid);
    const unsubscribeProfile = onSnapshot(profileDocRef, (doc) => {
      if (doc.exists()) {
        setProfile(doc.data() as UserProfile);
      } else {
        setProfile({});
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching user profile:", error);
      setProfile(null);
      setLoading(false);
    });

    return () => {
      unsubscribeProfile();
      unsubscribeConnected();
      goOffline(rtdb); // Ensure user is marked offline on cleanup
    };
  }, [user, rtdb]);


  return (
    <UserContext.Provider value={{ user, profile, loading, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
