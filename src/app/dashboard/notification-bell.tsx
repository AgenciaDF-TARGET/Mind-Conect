
'use client'

import React, { useEffect, useState, useRef } from 'react';
import {
  Bell,
  MessageCircle,
  ThumbsUp,
} from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useUser } from '@/contexts/user-context';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, orderBy, updateDoc, doc, getDocs, writeBatch } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import Link from 'next/link';
import { cn } from '@/lib/utils';

type Notification = {
  id: string;
  senderName: string;
  senderAvatarUrl: string;
  type: 'like' | 'comment' | 'message';
  message: string;
  isRead: boolean;
  createdAt: any;
  entityId: string;
};

// Base64 encoded WAV file for a simple notification sound. Longer version to prevent playback interruption errors.
const notificationSound = "data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU=";

export default function NotificationBell() {
  const { user, loading } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // We only want to create the audio element once on the client side
    if (typeof window !== 'undefined' && !audioRef.current) {
        audioRef.current = new Audio(notificationSound);
    }
  }, []);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let unread = false;
      const notifs: Notification[] = snapshot.docs.map(doc => {
          const data = doc.data() as Omit<Notification, 'id'>;
          if (!data.isRead) {
            unread = true;
          }
          return { id: doc.id, ...data };
      });
      
      // Sort notifications by date on the client-side
      notifs.sort((a, b) => {
        const dateA = a.createdAt?.toDate() || 0;
        const dateB = b.createdAt?.toDate() || 0;
        return dateA && dateB ? dateB.getTime() - dateA.getTime() : 0;
      });

      // Play sound only if we are transitioning from no unread to unread messages
      if (unread && !hasUnread && audioRef.current) {
         audioRef.current.play().catch(e => console.error("Error playing sound:", e));
      }
      
      setNotifications(notifs);
      setHasUnread(unread);
    });

    return () => unsubscribe();
  }, [user, hasUnread]);

  const handleOpenChange = async (open: boolean) => {
    if (open && hasUnread && user) {
        const q = query(collection(db, "notifications"), where("recipientId", "==", user.uid), where("isRead", "==", false));
        const querySnapshot = await getDocs(q);
        const batch = writeBatch(db);
        querySnapshot.forEach((doc) => {
            batch.update(doc.ref, { isRead: true });
        });
        await batch.commit();
        setHasUnread(false);
    }
  };
  
  const getNotificationIcon = (type: string) => {
    switch(type) {
        case 'like': return <ThumbsUp className="h-5 w-5 text-blue-500" />;
        case 'comment': return <MessageCircle className="h-5 w-5 text-green-500" />;
        case 'message': return <MessageCircle className="h-5 w-5 text-purple-500" />;
        default: return <Bell className="h-5 w-5 text-gray-500" />;
    }
  }

  const getNotificationLink = (notification: Notification) => {
    switch (notification.type) {
        case 'like':
        case 'comment':
            return `/dashboard/feed#${notification.entityId}`;
        case 'message':
            return `/dashboard/chat`;
        default:
            return '#';
    }
  }

  if (loading || !user) {
    return (
        <Button variant="ghost" size="icon" className="rounded-full hidden md:flex">
            <Bell className="h-5 w-5" />
            <span className="sr-only">Notificações</span>
        </Button>
    )
  }

  return (
    <DropdownMenu onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full hidden md:flex relative">
          <Bell className={cn("h-5 w-5", hasUnread && "animate-shake")} />
          {hasUnread && <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background" />}
          <span className="sr-only">Notificações</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>Notificações</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length > 0 ? (
          notifications.map((notif) => (
            <DropdownMenuItem key={notif.id} asChild>
              <Link href={getNotificationLink(notif)} className="flex items-start gap-3 p-2 cursor-pointer">
                <div className="flex-shrink-0">{getNotificationIcon(notif.type)}</div>
                <div className="flex-grow">
                  <p className="text-sm leading-tight">{notif.message}</p>
                  <p className="text-xs text-muted-foreground">
                    {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { locale: ptBR, addSuffix: true }) : ''}
                  </p>
                </div>
                {!notif.isRead && <div className="h-2 w-2 rounded-full bg-primary mt-1 flex-shrink-0" />}
              </Link>
            </DropdownMenuItem>
          ))
        ) : (
          <p className="p-4 text-sm text-center text-muted-foreground">
            Você não tem nenhuma notificação.
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
