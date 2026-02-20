
"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Target, Activity, Clock, Trophy, ClipboardList, Star } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

const metrics = [
  { name: "Líderes Ativos", value: "24", icon: Users },
  { name: "Missões em Curso", value: "52", icon: Activity },
  { name: "Meta Trimestral", value: "78%", icon: Target },
  { name: "Média Resposta", value: "4h 20m", icon: Clock },
];

const leadersMock = [
  { id: 1, name: "Roberto Junior", missions: 12, performance: 94 },
  { id: 2, name: "Elena Gilbert", missions: 8, performance: 88 },
  { id: 3, name: "Damon Salvatore", missions: 15, performance: 92 },
  { id: 4, name: "Stefan Salvatore", missions: 6, performance: 75 },
];

const coordinatorMissions = [
  { id: "M-102", title: "Expansão Zona Norte", leader: "Roberto Junior", status: "Aguardando Avaliação", reward: 500 },
  { id: "M-105", title: "Recrutamento S02", leader: "Elena Gilbert", status: "Concluída", reward: 250, rating: 5 },
];

function CoordinatorDashboardContent() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "bi";
  const [ratings, setRatings] = useState<Record<string, number>>({});

  const handleRate = (missionId: string, rating: number) => {
    setRatings(prev => ({ ...prev, [missionId]: rating }));
    toast({
      title: "Missão Avaliada",
      description: `Você atribuiu ${rating} estrelas para a entrega desta missão.`,
    });
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-white/5 pb-8">
        <h1 className="text-3xl font-headline text-white tracking-tight">Painel <span className="text-primary">Tático</span></h1>
        <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Gestão de Equipe e Performance</p>
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((metric) => (
              <Card key={metric.name} className="bg-card border-none shadow-sm group hover:scale-[1.02] transition-transform">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
                  <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-widest">{metric.name}</CardTitle>
                  <metric.icon className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-black text-white">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6">
            <Card className="bg-card border-none">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Desempenho da Equipe</CardTitle>
                <CardDescription>Média de eficiência por líder ativo.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {leadersMock.map((leader) => (
                  <div key={leader.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold ring-1 ring-white/10">
                          {leader.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <span className="text-sm text-white font-medium">{leader.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">{leader.missions} missões</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <Progress value={leader.performance} className="h-2 flex-1" />
                      <span className="text-xs font-bold text-accent">{leader.performance}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="team" className="space-y-6 m-0 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" /> Gestão de Equipe
            </h2>
          </div>
          <Card className="bg-card border-none p-6">
            <div className="space-y-6">
              {leadersMock.map((leader) => (
                <div key={leader.id} className="flex items-center justify-between p-4 bg-secondary/30 rounded-xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {leader.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <h4 className="text-white font-bold">{leader.name}</h4>
                      <p className="text-xs text-muted-foreground uppercase tracking-widest">{leader.missions} Missões Concluídas</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-xs font-bold text-muted-foreground uppercase">Performance</div>
                      <div className="text-accent font-black">{leader.performance}%</div>
                    </div>
                    <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5">Ver Detalhes</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="missions" className="space-y-6 m-0 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-primary" /> Avaliação de Entregas
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {coordinatorMissions.map(m => (
              <Card key={m.id} className="bg-card border-none hover:ring-1 hover:ring-primary/30 transition-all">
                <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="border-primary/50 text-primary font-mono text-[10px]">{m.id}</Badge>
                      <span className="text-lg font-bold text-white">{m.title}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Líder responsável: <span className="text-white font-medium">{m.leader}</span></p>
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleRate(m.id, star)}
                          className="hover:scale-125 transition-transform"
                        >
                          <Star 
                            className={`w-6 h-6 ${
                              (ratings[m.id] || m.rating || 0) >= star 
                              ? "text-accent fill-accent" 
                              : "text-muted-foreground/30"
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                    <span className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Avaliar Entrega</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <div className="space-y-4">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-accent" /> Ranking de Coordenadores
            </h2>
            <Card className="bg-card border-none overflow-hidden">
              <div className="p-4 space-y-3">
                {[
                  { pos: 1, name: "Ana Beatriz", score: 4500 },
                  { pos: 2, name: "Você", score: 4200, current: true },
                  { pos: 3, name: "Carlos Eduardo", score: 3800 },
                ].map((l) => (
                  <div key={l.pos} className={`flex items-center justify-between p-4 rounded-xl ${l.current ? 'bg-primary/10 border border-primary/20' : 'bg-secondary/20 border border-white/5'}`}>
                    <div className="flex items-center gap-4">
                      <span className={`text-xl font-black ${l.current ? 'text-primary' : 'text-white/20'}`}>#{l.pos}</span>
                      <span className="text-white font-bold">{l.name}</span>
                    </div>
                    <span className="text-accent font-black">{l.score} pts</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-headline text-muted-foreground uppercase tracking-widest text-xs font-black">Performance da Minha Equipe (Líderes)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leadersMock.sort((a, b) => b.performance - a.performance).map((l, idx) => (
                <div key={l.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/10 border border-white/5">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black text-white/40">#{idx + 1}</span>
                    <span className="text-white font-medium text-sm">{l.name}</span>
                  </div>
                  <Badge className="bg-green-500/20 text-green-500 border-green-500/30">{l.performance}%</Badge>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function CoordinatorDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Acessando Nível Tático...</div>}>
      <CoordinatorDashboardContent />
    </Suspense>
  );
}
