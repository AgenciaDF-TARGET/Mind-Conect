import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "lucide-react";

export default function EventosPage() {
  return (
    <div className="flex flex-1 items-center justify-center">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit">
            <Calendar className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="mt-4 text-2xl font-bold">Espaço de Conexões ao Vivo</CardTitle>
          <CardDescription>
            Em breve, você poderá participar de reuniões, workshops e mentorias ao vivo para impulsionar seu networking e aprendizado.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Aguarde o lançamento desta funcionalidade.</p>
        </CardContent>
      </Card>
    </div>
  )
}
