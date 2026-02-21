
"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Camera, Timer, Zap, Trophy, ClipboardList, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useFirestore, useCollection, useMemoFirebase, useUser, updateDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";

function LeaderDashboardContent() {
  const db = useFirestore();
  const { user } = useUser();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "missions";
  
  const missionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "missions"), orderBy("createdAt", "desc"));
  }, [db, user]);

  const { data: missions, isLoading } = useCollection(missionsQuery);

  const [coins, setCoins] = useState(1250);
  const [levelProgress] = useState(65);

  const handleFinishMission = (missionId: string, title: string, reward: number) => {
    // Atualiza a missão no Firestore com o tempo de entrega
    updateDocumentNonBlocking(doc(db, "missions", missionId), {
      status: "Concluída",
      deliveredAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    toast({
      title: "Prova Enviada! ☁️",
      description: `Sua evidência para "${title}" foi salva no Firestore. O tempo de execução foi registrado.`,
    });
    setCoins(prev => prev + reward);
  };

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <Tabs value={currentTab} className="w-full">
        
        <TabsContent value="missions" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <ClipboardList className="w-6 h-6 text-primary" /> Operações Disponíveis
            </h2>
            <div className="flex items-center gap-4 bg-secondary/50 px-6 py-2 rounded-full ring-1 ring-primary/20">
              <Zap className="w-4 h-4 text-accent fill-accent" />
              <span className="text-white font-black">₵ {coins}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {missions?.map((mission) => (
                <Card key={mission.id} className="bg-card border-none hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden group">
                  <div className={`h-1 w-full ${mission.urgency?.includes("1h") ? "bg-red-500" : mission.urgency?.includes("3h") ? "bg-yellow-500" : "bg-green-500"}`} />
                  <CardHeader className="pb-2">
                    <div className="flex justify-between items-start">
                      <Badge variant="secondary" className="bg-secondary/80 text-white font-mono text-[10px]">ID: {mission.id.slice(0,5)}</Badge>
                      <div className="flex items-center gap-1 text-accent font-black">
                        <Zap className="w-4 h-4" /> ₵ {mission.reward}
                      </div>
                    </div>
                    <CardTitle className="text-xl font-headline text-white mt-4">{mission.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <p className="text-sm text-muted-foreground line-clamp-2">{mission.description}</p>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Timer className="w-4 h-4" /> Urgência: <span className="text-white font-bold">{mission.urgency}</span>
                      </div>
                      <Badge variant="outline" className="w-fit text-[10px] uppercase font-bold border-white/10">
                        {mission.status}
                      </Badge>
                    </div>

                    {mission.status !== "Concluída" && mission.status !== "Finalizada" ? (
                      <Button 
                        onClick={() => handleFinishMission(mission.id, mission.title, mission.reward)}
                        className="w-full bg-primary hover:bg-primary/90 text-white font-black py-6 rounded-xl transition-transform gap-2"
                      >
                        <Camera className="w-5 h-5" /> ENVIAR PROVA
                      </Button>
                    ) : (
                      <Button disabled className="w-full bg-secondary text-muted-foreground font-black py-6 rounded-xl gap-2">
                        MISSÃO ENTREGUE
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
              {missions?.length === 0 && (
                <div className="col-span-full text-center p-20 text-muted-foreground italic bg-secondary/10 rounded-3xl border border-dashed border-white/5">
                  Nenhuma missão estratégica publicada no momento.
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
            <Trophy className="w-6 h-6 text-accent" /> Ranking de Operadores
          </h2>
          <Card className="bg-card border-none overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="w-20 px-6 py-4">Posição</TableHead>
                  <TableHead>Operador</TableHead>
                  <TableHead>Nível</TableHead>
                  <TableHead className="text-right px-6 py-4">Moedas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-white/5 bg-primary/5">
                  <TableCell className="font-black text-lg px-6 text-primary">#1</TableCell>
                  <TableCell className="text-white font-bold">{user?.displayName || "Você"}</TableCell>
                  <TableCell className="text-muted-foreground">LVL 12</TableCell>
                  <TableCell className="text-right px-6 text-accent font-black">₵ {coins}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="operational" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-gradient-to-r from-primary/10 to-transparent p-8 rounded-3xl border border-primary/20">
            <div>
              <h1 className="text-4xl font-headline text-white mb-2">Meu Status <span className="text-primary">Cloud</span></h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full ring-1 ring-accent/30">
                  <Zap className="w-4 h-4 text-accent fill-accent" />
                  <span className="text-accent font-black">₵ {coins}</span>
                </div>
              </div>
            </div>
            <div className="w-full md:w-64 space-y-2">
              <Progress value={levelProgress} className="h-3" />
              <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                <span>Progresso Nível</span>
                <span className="text-primary">LVL 12</span>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function LeaderDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Sincronizando Modo Operacional...</div>}>
      <LeaderDashboardContent />
    </Suspense>
  );
}
