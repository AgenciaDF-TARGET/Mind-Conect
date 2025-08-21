
'use client'

import { Bell } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useUser } from "@/contexts/user-context";
import { db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, getDocs, writeBatch } from 'firebase/firestore';
import React, { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import Link from "next/link";
import { ThumbsUp, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";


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

interface MobileNotificationSheetProps {
    item: {
        key: string;
        icon: React.ElementType;
        label: string;
    }
}

export default function MobileNotificationSheet({ item }: MobileNotificationSheetProps) {
    const { user } = useUser();
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [hasUnread, setHasUnread] = useState(false);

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
        
        notifs.sort((a, b) => (b.createdAt?.toDate() || 0) - (a.createdAt?.toDate() || 0));
        setNotifications(notifs);
        setHasUnread(unread);
        });

        return () => unsubscribe();
    }, [user]);
    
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

    return (
        <Sheet onOpenChange={handleOpenChange}>
            <SheetTrigger asChild>
                <button
                    className="relative flex flex-col items-center justify-center gap-1 w-full h-full text-muted-foreground transition-colors hover:text-foreground"
                >
                    <item.icon className={cn("h-6 w-6", hasUnread && "text-primary")} />
                     {hasUnread && <span className="absolute top-3 right-1/2 translate-x-3 block h-2.5 w-2.5 rounded-full bg-destructive ring-2 ring-background" />}
                    <span className="text-xs font-medium text-center">{item.label}</span>
                </button>
            </SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh]">
                <SheetHeader>
                    <SheetTitle>Notificações</SheetTitle>
                </SheetHeader>
                <div className="py-4 space-y-2 overflow-y-auto h-full">
                    {notifications.length > 0 ? (
                        notifications.map((notif) => (
                            <Link key={notif.id} href={getNotificationLink(notif)} className="block p-2 rounded-lg hover:bg-muted">
                                <div className="flex items-start gap-3">
                                    <div className="flex-shrink-0 mt-1">{getNotificationIcon(notif.type)}</div>
                                    <div className="flex-grow">
                                        <p className="text-sm leading-tight">{notif.message}</p>
                                        <p className="text-xs text-muted-foreground">
                                            {notif.createdAt ? formatDistanceToNow(notif.createdAt.toDate(), { locale: ptBR, addSuffix: true }) : ''}
                                        </p>
                                    </div>
                                    {!notif.isRead && <div className="h-2 w-2 rounded-full bg-primary mt-2 flex-shrink-0" />}
                                </div>
                            </Link>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-center">
                            <Bell className="h-12 w-12 mb-4" />
                            <p className="font-semibold">Nenhuma notificação por aqui</p>
                            <p className="text-sm">Suas notificações aparecerão aqui.</p>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
