
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Users, Target, TrendingUp, Plus } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from "@/hooks/use-toast";

const dataBI = [
  { name: 'Jan', missoes: 400, moedas: 2400 },
  { name: 'Fev', missoes: 300, moedas: 1398 },
  { name: 'Mar', missoes: 200, moedas: 9800 },
  { name: 'Abr', missoes: 278, moedas: 3908 },
  { name: 'Mai', missoes: 189, moedas: 4800 },
];

const missoesAdmin = [
  { id: "M-001", title: "Expansão Regional", urgencia: "🔴 48h", reward: "5000" },
  { id: "M-002", title: "Auditoria S02", urgencia: "🟡 120h", reward: "2500" },
  { id: "M-003", title: "Treinamento Líderes", urgencia: "🟢 168h", reward: "1000" },
];

export default function AdminDashboard() {
  const handleCreateMission = () => {
    toast({
      title: "Nova Missão",
      description: "Abrindo formulário de criação estratégica...",
    });
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white">Nível Estratégico <span className="text-primary">BI</span></h1>
          <p className="text-muted-foreground">Banco Central e Inteligência Global Connecta.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={handleCreateMission} className="bg-primary hover:bg-primary/90 text-white gap-2">
            <Plus className="w-4 h-4" /> Criar Missão
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Liquidez do Sistema</CardTitle>
            <TrendingUp className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">₵ 1.250.000</div>
            <p className="text-xs text-accent mt-1">+14% emissão este mês</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Engajamento Global</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">89%</div>
            <p className="text-xs text-muted-foreground mt-1">Usuários ativos/dia</p>
          </CardContent>
        </Card>
        <Card className="bg-card border-none shadow-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">ROI de Missões</CardTitle>
            <Target className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-white">4.2x</div>
            <p className="text-xs text-accent mt-1">Retorno sobre investimento</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-none">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Desempenho Semestral</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataBI}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '8px' }}
                  itemStyle={{ color: '#ff4500' }}
                />
                <Bar dataKey="moedas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="bg-card border-none">
          <CardHeader>
            <CardTitle className="text-xl font-headline">Semáforo de Missões (Global)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Missão</TableHead>
                  <TableHead>Urgência</TableHead>
                  <TableHead>Recompensa</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {missoesAdmin.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-medium text-white">{m.title}</TableCell>
                    <TableCell>
                      <Badge className={
                        m.urgencia.includes("🔴") ? "bg-red-500/20 text-red-500" :
                        m.urgencia.includes("🟡") ? "bg-yellow-500/20 text-yellow-500" :
                        "bg-green-500/20 text-green-500"
                      }>
                        {m.urgencia}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-accent font-bold">₵ {m.reward}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
