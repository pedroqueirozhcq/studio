
"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Camera, Timer, Zap, Trophy, TrendingUp, MapPin, Target, ClipboardList } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent } from "@/components/ui/tabs";

function LeaderDashboardContent() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "missions";
  const [coins, setCoins] = useState(1250);
  const [levelProgress, setLevelProgress] = useState(65);

  const handleFinishMission = (title: string, reward: number) => {
    toast({
      title: "Missão Concluída! 🎉",
      description: `Você ganhou ₵ ${reward} moedas. Prova enviada com sucesso!`,
    });
    setCoins(prev => prev + reward);
    setLevelProgress(prev => Math.min(100, prev + 5));
  };

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <Tabs value={currentTab} className="w-full">
        
        {/* ABA DE MISSÕES */}
        <TabsContent value="missions" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <ClipboardList className="w-6 h-6 text-primary" /> Missões Ativas
            </h2>
            <div className="flex items-center gap-4 bg-secondary/50 px-6 py-2 rounded-full ring-1 ring-primary/20">
              <Zap className="w-4 h-4 text-accent fill-accent" />
              <span className="text-white font-black">₵ {coins}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { id: "1", title: "Vistoria Técnica Quadra 42", reward: 250, urgencia: "🔴 48h", loc: "Centro" },
              { id: "2", title: "Kits Alimentares Setor Sul", reward: 500, urgencia: "🟡 120h", loc: "Sul" },
              { id: "3", title: "Relatório de Impacto", reward: 150, urgencia: "🟢 168h", loc: "Sede" },
            ].map((mission) => (
              <Card key={mission.id} className="bg-card border-none hover:ring-2 hover:ring-primary/50 transition-all overflow-hidden group">
                <div className={`h-1 w-full ${mission.urgencia.includes("🔴") ? "bg-red-500" : mission.urgencia.includes("🟡") ? "bg-yellow-500" : "bg-green-500"}`} />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary" className="bg-secondary/80 text-white font-mono">{mission.id}</Badge>
                    <div className="flex items-center gap-1 text-accent font-black">
                      <Zap className="w-4 h-4" /> ₵ {mission.reward}
                    </div>
                  </div>
                  <CardTitle className="text-xl font-headline text-white mt-4">{mission.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Timer className="w-4 h-4" /> Prazo: <span className="text-white">{mission.urgencia}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="w-4 h-4" /> Local: <span className="text-white">{mission.loc}</span>
                    </div>
                  </div>

                  <Button 
                    onClick={() => handleFinishMission(mission.title, mission.reward)}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-black py-6 rounded-xl group-hover:scale-[1.02] transition-transform gap-2"
                  >
                    <Camera className="w-5 h-5" />
                    ENVIAR PROVA
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ABA DE RANKING GERAL */}
        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
            <Trophy className="w-6 h-6 text-accent" /> Ranking Geral de Operadores
          </h2>
          <Card className="bg-card border-none overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="w-20 px-6 py-4">Posição</TableHead>
                  <TableHead className="py-4">Operador</TableHead>
                  <TableHead className="py-4">Nível</TableHead>
                  <TableHead className="py-4">Impacto</TableHead>
                  <TableHead className="text-right px-6 py-4">Moedas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[
                  { pos: 1, name: "Lucas Ferreira", level: 15, impact: "99%", coins: 15400 },
                  { pos: 2, name: "Mariana Silva", level: 14, impact: "97%", coins: 13200 },
                  { pos: 3, name: "Você", level: 12, impact: "94%", coins: 1250, current: true },
                  { pos: 4, name: "Gabriel Souza", level: 11, impact: "89%", coins: 9800 },
                ].map((r) => (
                  <TableRow key={r.pos} className={`border-white/5 hover:bg-white/5 transition-colors ${r.current ? 'bg-primary/5' : ''}`}>
                    <TableCell className={`font-black text-lg px-6 ${r.pos === 1 ? 'text-accent' : r.pos === 2 ? 'text-gray-300' : 'text-primary'}`}>#{r.pos}</TableCell>
                    <TableCell className="text-white font-bold">{r.name}</TableCell>
                    <TableCell className="text-muted-foreground">LVL {r.level}</TableCell>
                    <TableCell className="text-green-500 font-bold">{r.impact}</TableCell>
                    <TableCell className="text-right px-6 text-accent font-black">₵ {r.coins}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* ABA MODO OPERACIONAL */}
        <TabsContent value="operational" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-gradient-to-r from-primary/10 to-transparent p-8 rounded-3xl border border-primary/20">
            <div>
              <h1 className="text-4xl font-headline text-white mb-2">Meu Status <span className="text-primary">Atual</span></h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full ring-1 ring-accent/30">
                  <Zap className="w-4 h-4 text-accent fill-accent" />
                  <span className="text-accent font-black">₵ {coins}</span>
                </div>
                <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full">
                  <Trophy className="w-4 h-4 text-primary" />
                  <span className="text-white text-sm font-bold">Nível 12</span>
                </div>
              </div>
            </div>
            <div className="w-full md:w-64 space-y-2">
              <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>Progresso Nível</span>
                <span className="text-primary">Faltam ₵ 350 para subir</span>
              </div>
              <Progress value={levelProgress} className="h-3" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card border-none p-6">
              <CardTitle className="text-sm font-black text-muted-foreground uppercase tracking-widest mb-4">Estatísticas Operacionais</CardTitle>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white text-sm">Missões Totais</span>
                  <span className="text-primary font-black">45</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white text-sm">Taxa de Sucesso</span>
                  <span className="text-green-500 font-black">98.2%</span>
                </div>
                <div className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-white text-sm">Tempo Médio de Resposta</span>
                  <span className="text-accent font-black">2.5h</span>
                </div>
              </div>
            </Card>
            <Card className="bg-card border-none p-6 flex flex-col justify-center items-center text-center space-y-4">
              <TrendingUp className="w-12 h-12 text-primary" />
              <div>
                <h3 className="text-xl font-bold text-white">Próximo Marco</h3>
                <p className="text-sm text-muted-foreground">Complete mais 5 missões críticas para desbloquear a insígnia de 'Veterano'.</p>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function LeaderDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Acessando Modo Operacional...</div>}>
      <LeaderDashboardContent />
    </Suspense>
  );
}
