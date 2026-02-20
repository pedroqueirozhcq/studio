
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, ExternalLink, Calendar, MapPin, AlertCircle } from "lucide-react";

const missions = [
  {
    id: "MIS-001",
    title: "Distribuição de Kits Alimentares",
    location: "Bairro Esperança",
    deadline: "Amanhã, 09:00",
    status: "Em Progresso",
    statusColor: "bg-accent",
    priority: "Alta"
  },
  {
    id: "MIS-002",
    title: "Vistoria Técnica Quadra 42",
    location: "Centro Comercial",
    deadline: "Quarta, 14:00",
    status: "Pendente",
    statusColor: "bg-muted",
    priority: "Média"
  },
  {
    id: "MIS-003",
    title: "Reunião de Alinhamento Local",
    location: "Câmara Municipal",
    deadline: "Hoje, 18:30",
    status: "Atrasado",
    statusColor: "bg-primary",
    priority: "Crítica"
  }
];

export default function LeaderDashboard() {
  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="text-3xl font-headline text-white">Minhas Missões</h1>
        <p className="text-muted-foreground">Gerencie suas tarefas de campo e prazos.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {missions.map((mission) => (
          <Card key={mission.id} className="bg-card border-none hover:ring-1 hover:ring-primary/50 transition-all group">
            <CardHeader className="flex flex-row items-start justify-between pb-2">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge className={`${mission.statusColor} text-background font-bold border-none`}>
                    {mission.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-mono">{mission.id}</span>
                </div>
                <CardTitle className="text-lg font-headline text-white mt-2 leading-tight">
                  {mission.title}
                </CardTitle>
              </div>
              <div className={`w-2 h-2 rounded-full ${mission.statusColor} animate-pulse shadow-[0_0_10px_rgba(255,69,0,0.5)]`} />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="w-4 h-4 text-primary" />
                  {mission.location}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 text-accent" />
                  {mission.deadline}
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="w-4 h-4 text-primary" />
                  Prioridade: <span className="text-white font-medium">{mission.priority}</span>
                </div>
              </div>

              <Button className="w-full bg-secondary group-hover:bg-primary group-hover:text-white transition-colors gap-2">
                Abrir Missão
                <ExternalLink className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        ))}

        <Card className="bg-card border-dashed border-2 border-border flex flex-col items-center justify-center p-8 text-center cursor-pointer hover:bg-secondary/20 transition-colors">
          <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
            <ClipboardList className="w-6 h-6 text-muted-foreground" />
          </div>
          <h3 className="font-headline text-muted-foreground">Nenhuma outra missão</h3>
          <p className="text-xs text-muted-foreground mt-2">Novas missões serão notificadas aqui.</p>
        </Card>
      </div>
    </div>
  );
}
