
'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs, query, where, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useUser } from '@/contexts/user-context';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Mail } from 'lucide-react';

interface User {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
}

interface InviteUsersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function InviteUsersModal({ isOpen, onClose }: InviteUsersModalProps) {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen) {
      const fetchUsers = async () => {
        setIsLoading(true);
        try {
          const usersRef = collection(db, 'users');
          // Query to exclude the current user from the list
          const q = currentUser ? query(usersRef, where(documentId(), '!=', currentUser.uid)) : usersRef;
          const querySnapshot = await getDocs(q);
          const usersList = querySnapshot.docs.map(doc => ({
            id: doc.id,
            name: doc.data().name,
            title: doc.data().title,
            avatarUrl: doc.data().avatarUrl,
          }));
          setUsers(usersList);
        } catch (error) {
          console.error("Error fetching users:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchUsers();
    }
  }, [isOpen, currentUser]);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInvite = (userId: string) => {
    // Placeholder for invite logic (e.g., send a notification)
    console.log(`Inviting user with ID: ${userId}`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Convidar Pessoas</DialogTitle>
          <DialogDescription>
            Selecione as pessoas que você deseja convidar para esta reunião.
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4">
          <Input
            placeholder="Pesquisar por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <ScrollArea className="mt-4 h-72">
          {isLoading ? (
            <div className="flex justify-center items-center h-full">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4 pr-4">
              {filteredUsers.map(user => (
                <div key={user.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
                      <AvatarFallback>{user.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.title}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleInvite(user.id)}>
                    <Mail className="mr-2 h-4 w-4" />
                    Convidar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
