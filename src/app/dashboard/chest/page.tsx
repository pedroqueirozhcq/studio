
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Box, Trophy, Medal, Star, ShieldCheck, Zap } from "lucide-react";

export default function ChestPage() {
  return (
    <div className="p-6 space-y-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-headline text-white uppercase tracking-tighter">Meu <span className="text-primary">Baú Digital</span></h1>
          <p className="text-muted-foreground uppercase text-xs font-bold tracking-[0.3em]">Cofre de conquistas e medalhas</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="bg-card/40 backdrop-blur-xl border-primary/20 p-8 flex flex-col items-center text-center shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center mb-6 ring-4 ring-primary/20">
              <Zap className="w-12 h-12 text-primary fill-primary" />
            </div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Moedas Acumuladas</h3>
            <div className="text-4xl font-black text-white">₵ 1.250</div>
          </Card>

          <Card className="bg-card/40 backdrop-blur-xl border-accent/20 p-8 flex flex-col items-center text-center shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-accent/10 flex items-center justify-center mb-6 ring-4 ring-accent/20">
              <Trophy className="w-12 h-12 text-accent fill-accent" />
            </div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Troféus Ativos</h3>
            <div className="text-4xl font-black text-white">08</div>
          </Card>

          <Card className="bg-card/40 backdrop-blur-xl border-border p-8 flex flex-col items-center text-center shadow-2xl">
            <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center mb-6 ring-4 ring-white/5">
              <Medal className="w-12 h-12 text-white fill-white" />
            </div>
            <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-widest mb-1">Medalhas</h3>
            <div className="text-4xl font-black text-white">12</div>
          </Card>
        </div>

        <h2 className="text-xl font-headline text-white mt-12 mb-6">Minhas Insígnias Dinâmicas</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { name: "Invicto", icon: ShieldCheck, color: "text-blue-400" },
            { name: "Veloz", icon: Zap, color: "text-accent" },
            { name: "Executor", icon: Star, color: "text-primary" },
            { name: "Elite", icon: Trophy, color: "text-purple-400" },
          ].map((i) => (
            <div key={i.name} className="p-6 bg-secondary/30 rounded-2xl border border-white/5 flex flex-col items-center gap-3">
              <i.icon className={`w-10 h-10 ${i.color}`} />
              <span className="text-xs font-bold text-white uppercase tracking-wider">{i.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
