
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Trash2, UserX, Users } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useUser } from '@/contexts/user-context';
import { Loader2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { collection, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Blocked';
  avatarUrl: string;
  fallback: string;
}

const ADMIN_EMAIL = 'admin@conectamente.com';

export default function UserManagementPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (!loading) {
      if (user?.email === ADMIN_EMAIL) {
        setIsAuthorized(true);
      } else {
        router.replace('/dashboard/unauthorized');
      }
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (isAuthorized) {
        const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
            const usersData: ManagedUser[] = snapshot.docs.map(doc => ({
                id: doc.id,
                name: doc.data().name || 'N/A',
                email: doc.data().email,
                status: doc.data().status || 'Active',
                avatarUrl: doc.data().avatarUrl || `https://placehold.co/100x100.png`,
                fallback: doc.data().name ? doc.data().name.substring(0, 2) : 'N/A',
            }));
            setUsers(usersData);
        });
        return () => unsubscribe();
    }
  }, [isAuthorized]);

  const toggleUserStatus = async (userId: string) => {
    const userToUpdate = users.find(u => u.id === userId);
    if (!userToUpdate) return;
    
    const newStatus = userToUpdate.status === 'Active' ? 'Blocked' : 'Active';
    const userDocRef = doc(db, "users", userId);
    
    try {
        await updateDoc(userDocRef, { status: newStatus });
        toast({
            title: `Usuário ${newStatus === 'Active' ? 'Desbloqueado' : 'Bloqueado'}`,
            description: `O status de ${userToUpdate.name} foi alterado para ${newStatus}.`,
        });
    } catch (error) {
        console.error("Error updating user status:", error);
        toast({ title: "Erro", description: "Não foi possível atualizar o status do usuário.", variant: "destructive" });
    }
  };

  const deleteUser = async (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;
    
    try {
        await deleteDoc(doc(db, "users", userId));
        // Note: This does not delete the user from Firebase Auth, only Firestore.
        // A Cloud Function would be needed for full user deletion.
        toast({
            title: "Usuário Excluído",
            description: `${userToDelete.name} foi removido da plataforma.`,
            variant: "destructive"
        });
    } catch (error) {
         console.error("Error deleting user:", error);
        toast({ title: "Erro", description: "Não foi possível excluir o usuário.", variant: "destructive" });
    }
  };

  if (loading || !isAuthorized) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-theme(spacing.24))]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="py-6">
      <Card>
        <CardHeader>
          <CardTitle>Gerenciamento de Usuários</CardTitle>
          <CardDescription>Visualize, bloqueie e exclua usuários da plataforma.</CardDescription>
        </CardHeader>
        <CardContent>
         {users.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuário</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>
                  <span className="sr-only">Ações</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u) => (
                <TableRow key={u.id}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Avatar>
                        <AvatarImage src={u.avatarUrl} alt={u.name} data-ai-hint="person avatar" />
                        <AvatarFallback>{u.fallback}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{u.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.status === 'Active' ? 'secondary' : 'destructive'}>
                      {u.status === 'Active' ? 'Ativo' : 'Bloqueado'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => toggleUserStatus(u.id)}>
                          <UserX className="mr-2 h-4 w-4" />
                          {u.status === 'Active' ? 'Bloquear' : 'Desbloquear'}
                        </DropdownMenuItem>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                             <DropdownMenuItem onSelect={(e) => e.preventDefault()} disabled={u.email === ADMIN_EMAIL}>
                               <Trash2 className="mr-2 h-4 w-4 text-destructive" />
                               <span className="text-destructive">Excluir</span>
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. Isso excluirá permanentemente a conta de <strong>{u.name}</strong> e removerá seus dados de nossos servidores.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction onClick={() => deleteUser(u.id)} className="bg-destructive hover:bg-destructive/90">
                                Sim, excluir usuário
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
                <Users className="h-12 w-12 mx-auto mb-4" />
                <p>Nenhum usuário encontrado.</p>
                <p className="text-sm">Novos usuários aparecerão aqui quando se cadastrarem.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
