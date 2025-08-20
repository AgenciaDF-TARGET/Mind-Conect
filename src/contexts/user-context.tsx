
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode, Dispatch, SetStateAction } from 'react';
import { getAuth, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { app, db } from '@/lib/firebase';

// Define the structure of the user's profile data from Firestore
export interface UserProfile {
  title?: string;
  location?: string;
  about?: string;
  skills?: string[];
  connections?: string[];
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

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // If no user, we can stop loading and clear profile
      if (!currentUser) {
        setProfile(null);
        setLoading(false);
      }
    });
    // Cleanup auth listener on component unmount
    return () => unsubscribeAuth();
  }, [auth]);

  useEffect(() => {
    // If there is no user, do nothing. The auth effect will handle loading state.
    if (!user) {
      return;
    }

    // Set loading to true whenever the user object changes
    setLoading(true);
    const profileDocRef = doc(db, "users", user.uid);
    const unsubscribeProfile = onSnapshot(profileDocRef, (doc) => {
      if (doc.exists()) {
        setProfile(doc.data() as UserProfile);
      } else {
        setProfile({}); // User exists but has no profile document yet
      }
      setLoading(false); // Stop loading ONLY after profile is fetched
    }, (error) => {
      console.error("Error fetching user profile:", error);
      setProfile(null); // Clear profile on error
      setLoading(false);
    });

    // Cleanup profile listener on user change or component unmount
    return () => unsubscribeProfile();
  }, [user]);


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
