
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UnauthorizedPage() {
  const router = useRouter();

  return (
    <div className="flex items-center justify-center h-[calc(100vh-theme(spacing.24))]">
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <div className="mx-auto bg-destructive/10 rounded-full p-4 w-fit">
            <ShieldAlert className="h-12 w-12 text-destructive" />
          </div>
          <CardTitle className="mt-4 text-2xl">Acesso Negado</CardTitle>
          <CardDescription>
            Você não tem permissão para acessar esta página.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            A área que você está tentando acessar é restrita para administradores.
          </p>
          <div className="flex gap-4 justify-center">
             <Button onClick={() => router.back()}>Voltar</Button>
            <Button variant="outline" asChild>
                <Link href="/dashboard/feed">Ir para o Feed</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
