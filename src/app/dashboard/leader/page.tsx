
"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, Timer, Zap, Trophy, TrendingUp, MapPin, Target } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function LeaderDashboard() {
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
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-gradient-to-r from-primary/10 to-transparent p-6 rounded-3xl border border-primary/20">
        <div>
          <h1 className="text-4xl font-headline text-white mb-2">Modo <span className="text-primary">Operacional</span></h1>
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

      <h2 className="text-xl font-headline flex items-center gap-2 text-white">
        <Target className="w-5 h-5 text-primary" /> Missões Ativas
      </h2>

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
    </div>
  );
}
