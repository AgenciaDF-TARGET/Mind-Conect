import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MessageSquare } from "lucide-react";

export default function ChatPage() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
            <MessageSquare className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold">Chat Interno em Breve</CardTitle>
          <CardDescription>
            Estamos trabalhando para trazer um sistema de chat completo para você se comunicar com outros membros diretamente na plataforma.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Fique de olho para novidades!</p>
        </CardContent>
      </Card>
    </div>
  )
}
