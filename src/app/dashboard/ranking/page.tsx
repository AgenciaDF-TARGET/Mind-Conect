
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Crown, Trophy } from "lucide-react";
import Link from "next/link";
import slugify from "slugify";

const rankingData: any[] = [];

const generateSlug = (name: string) => {
    return slugify(name, { lower: true, strict: true });
}

export default function RankingPage() {
  const currentUser = rankingData.find(u => u.isCurrentUser);

  return (
    <div className="space-y-6 py-6">
      <h1 className="text-3xl font-bold tracking-tight">Ranking de Engajamento</h1>

      {currentUser && (
        <Card className="bg-primary/10 border-primary">
          <CardHeader>
            <CardTitle>Sua Posição</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-3xl font-bold w-12 text-center">{currentUser.rank}º</div>
              <Avatar className="h-12 w-12">
                <AvatarImage src={currentUser.avatarUrl} alt={currentUser.name} data-ai-hint="person avatar" />
                <AvatarFallback>{currentUser.fallback}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{currentUser.name}</p>
                <p className="text-sm text-muted-foreground">{currentUser.title}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{currentUser.points.toLocaleString()} pts</p>
              <p className="text-sm text-muted-foreground">Continue assim!</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Top Membros</CardTitle>
        </CardHeader>
        <CardContent>
          {rankingData.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Posição</TableHead>
                  <TableHead>Membro</TableHead>
                  <TableHead className="text-right">Pontos</TableHead>
                  <TableHead className="w-32"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankingData.map((user) => (
                  <TableRow key={user.rank} className={user.isCurrentUser ? "bg-muted hover:bg-muted" : ""}>
                    <TableCell className="font-bold text-lg text-center">
                      {user.rank === 1 && <Crown className="h-6 w-6 text-yellow-500 mx-auto" />}
                      {user.rank === 2 && <Trophy className="h-6 w-6 text-gray-400 mx-auto" />}
                      {user.rank === 3 && <Trophy className="h-6 w-6 text-orange-400 mx-auto" />}
                      {user.rank > 3 && user.rank}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person avatar" />
                          <AvatarFallback>{user.fallback}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-semibold">{user.name}</p>
                          <p className="text-sm text-muted-foreground">{user.title}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-bold text-primary">{user.points.toLocaleString()}</TableCell>
                    <TableCell>
                       <Button variant="outline" asChild size="sm">
                          <Link href={`/dashboard/profile/${generateSlug(user.name)}`}>
                              Ver Perfil
                          </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
                <Trophy className="h-12 w-12 mx-auto mb-4" />
                <p>O ranking ainda está vazio.</p>
                <p className="text-sm">Comece a interagir na plataforma para ganhar pontos!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
