
'use client';

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface UserDetails {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  fallback: string;
  role: 'admin' | 'moderator' | 'user';
  status: 'Active' | 'Blocked';
  telefone?: string;
  cnpj?: string;
  seguimento?: string;
  endereco?: string;
  redesSociais?: string;
  faturamento?: string;
  funcionarios?: string;
}

interface UserDetailsModalProps {
  user: UserDetails | null;
  isOpen: boolean;
  onClose: () => void;
}

const DetailItem = ({ label, value }: { label: string; value?: string }) => {
    if (!value) return null;
    return (
        <div>
            <p className="text-sm font-semibold text-muted-foreground">{label}</p>
            <p>{value}</p>
        </div>
    );
};

export default function UserDetailsModal({ user, isOpen, onClose }: UserDetailsModalProps) {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-4">
            <Avatar className="h-16 w-16">
              <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
              <AvatarFallback>{user.fallback}</AvatarFallback>
            </Avatar>
            <div>
              <DialogTitle className="text-2xl">{user.name}</DialogTitle>
              <DialogDescription>{user.email}</DialogDescription>
              <div className="flex gap-2 mt-1">
                <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
                <Badge variant={user.status === 'Active' ? 'secondary' : 'destructive'}>{user.status}</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>
        
        <Separator />

        <div className="py-4 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-2">
            <DetailItem label="Telefone" value={user.telefone} />
            <DetailItem label="CNPJ" value={user.cnpj} />
            <DetailItem label="Seguimento" value={user.seguimento} />
            <DetailItem label="Endereço" value={user.endereco} />
            <DetailItem label="Redes Sociais" value={user.redesSociais} />
            <DetailItem label="Faturamento Anual" value={user.faturamento} />
            <DetailItem label="Nº de Funcionários" value={user.funcionarios} />
        </div>
      </DialogContent>
    </Dialog>
  );
}
