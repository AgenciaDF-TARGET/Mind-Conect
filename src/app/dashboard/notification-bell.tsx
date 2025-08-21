
'use client'

import React, { useEffect, useState } from 'react';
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

export default function NotificationBell() {
  const { user, loading } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [hasUnread, setHasUnread] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'notifications'),
      where('recipientId', '==', user.uid)
      // orderBy('createdAt', 'desc') // This requires a composite index. We will sort on the client instead.
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs: Notification[] = [];
      let unread = false;
      snapshot.forEach((doc) => {
        const data = doc.data() as Omit<Notification, 'id'>;
        if (!data.isRead) {
          unread = true;
        }
        notifs.push({ id: doc.id, ...data });
      });

      // Sort notifications by date on the client-side
      notifs.sort((a, b) => {
        const dateA = a.createdAt?.toDate() || 0;
        const dateB = b.createdAt?.toDate() || 0;
        if (dateA && dateB) {
            return dateB.getTime() - dateA.getTime();
        }
        return 0;
      });

      setNotifications(notifs);
      setHasUnread(unread);
    });

    return () => unsubscribe();
  }, [user]);

  const handleOpenChange = async (open: boolean) => {
    if (open && hasUnread && user) {
        // Mark all as read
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
            return `/dashboard/feed#${notification.entityId}`; // Not a real link, just for example
        case 'message':
            return `/dashboard/chat`; // Link to chat page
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
          <Bell className="h-5 w-5" />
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
