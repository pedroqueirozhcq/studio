
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Target, Activity, Clock, ChevronRight, Trophy, ClipboardList } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { toast } from "@/hooks/use-toast";

const metrics = [
  { name: "Líderes Ativos", value: "24", icon: Users },
  { name: "Missões em Curso", value: "52", icon: Activity },
  { name: "Meta Trimestral", value: "78%", icon: Target },
  { name: "Média Resposta", value: "4h 20m", icon: Clock },
];

const leaders = [
  { id: 1, name: "Roberto Junior", missions: 12, performance: 94 },
  { id: 2, name: "Elena Gilbert", missions: 8, performance: 88 },
  { id: 3, name: "Damon Salvatore", missions: 15, performance: 92 },
  { id: 4, name: "Stefan Salvatore", missions: 6, performance: 75 },
];

const recentMissions = [
  { id: "M-102", title: "Expansão Zona Norte", priority: "Alta", deadline: "22/05" },
  { id: "M-105", title: "Recrutamento S02", priority: "Média", deadline: "25/05" },
];

function CoordinatorDashboardContent() {
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "bi";

  const handleAction = (label: string) => {
    toast({
      title: label,
      description: `Iniciando processo de ${label.toLowerCase()}...`,
    });
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-white/5 pb-8">
        <h1 className="text-3xl font-headline text-white tracking-tight">Painel <span className="text-primary">Tático</span></h1>
        <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Gestão de Líderes e Performance</p>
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

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2 bg-card border-none">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Desempenho da Equipe</CardTitle>
                <CardDescription>Média de eficiência por líder ativo.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {leaders.map((leader) => (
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

            <Card className="bg-card border-none">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Ações Rápidas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={() => handleAction("Nova Missão")}
                  className="w-full justify-between h-14 bg-secondary hover:bg-secondary/80 text-white font-medium px-4"
                >
                  Nova Missão
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Button>
                <Button 
                  onClick={() => handleAction("Relatório Semanal")}
                  className="w-full justify-between h-14 bg-secondary hover:bg-secondary/80 text-white font-medium px-4"
                >
                  Relatório Semanal
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Button>
                <Button 
                  onClick={() => handleAction("Reunião de Equipe")}
                  className="w-full justify-between h-14 bg-secondary hover:bg-secondary/80 text-white font-medium px-4"
                >
                  Reunião de Equipe
                  <ChevronRight className="w-4 h-4 text-primary" />
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="team" className="space-y-6 m-0 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" /> Gestão de Equipe
            </h2>
            <Button onClick={() => handleAction("Recrutar Líder")} className="bg-primary hover:bg-primary/90 text-white">
              Recrutar Novo Líder
            </Button>
          </div>
          <Card className="bg-card border-none p-6">
            <div className="space-y-6">
              {leaders.map((leader) => (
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
                    <Button variant="outline" size="sm" className="border-white/10 hover:bg-white/5">Gerenciar</Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="missions" className="space-y-6 m-0 outline-none">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <ClipboardList className="w-6 h-6 text-primary" /> Missões da Equipe
            </h2>
            <Button onClick={() => handleAction("Lançar Missão")} className="bg-primary hover:bg-primary/90 text-white">
              Lançar para Todos
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentMissions.map(m => (
              <Card key={m.id} className="bg-card border-none hover:ring-1 hover:ring-primary/30 transition-all">
                <CardContent className="p-4 flex justify-between items-center">
                  <div>
                    <div className="text-sm font-bold text-white">{m.title}</div>
                    <div className="text-xs text-muted-foreground uppercase tracking-tighter mt-1">{m.id} • Entrega em {m.deadline}</div>
                  </div>
                  <Badge variant="outline" className={
                    m.priority === "Alta" ? "border-red-500/50 text-red-500" : "border-accent/50 text-accent"
                  }>
                    {m.priority}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-6 m-0 outline-none">
          <h2 className="text-2xl font-headline text-white flex items-center gap-2">
            <Trophy className="w-6 h-6 text-accent" /> Ranking Interno
          </h2>
          <Card className="bg-card border-none overflow-hidden">
            <div className="p-8 space-y-4">
              {leaders.sort((a, b) => b.performance - a.performance).map((l, idx) => (
                <div key={l.id} className="flex items-center justify-between p-4 rounded-xl bg-secondary/20 border border-white/5">
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-black text-white/20 w-8">#{idx + 1}</span>
                    <span className="text-white font-bold">{l.name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-accent font-black">{l.performance} pts</span>
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          </Card>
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
