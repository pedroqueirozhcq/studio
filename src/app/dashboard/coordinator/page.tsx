
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Target, Activity, Clock, ChevronRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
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

export default function CoordinatorDashboard() {
  const handleAction = (label: string) => {
    toast({
      title: label,
      description: `Iniciando processo de ${label.toLowerCase()}...`,
    });
  };

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-headline text-white">Dashboard Coordenador</h1>
        <p className="text-muted-foreground">Monitoramento de líderes e desempenho de missões.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.name} className="bg-card border-none shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
              <CardTitle className="text-sm font-medium text-muted-foreground">{metric.name}</CardTitle>
              <metric.icon className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{metric.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 bg-card border-none">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Ranking de Líderes</CardTitle>
            <CardDescription>Performance baseada em missões concluídas.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {leaders.map((leader) => (
              <div key={leader.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold">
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

            <div className="pt-4">
              <h4 className="text-sm font-semibold text-muted-foreground mb-3">MISSÕES RECENTES</h4>
              <div className="space-y-3">
                {recentMissions.map(m => (
                  <div key={m.id} className="p-3 rounded-lg bg-background/50 flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-white">{m.title}</div>
                      <div className="text-xs text-muted-foreground">{m.id} • {m.deadline}</div>
                    </div>
                    <Badge variant="outline" className="border-accent text-accent text-[10px]">
                      {m.priority}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
