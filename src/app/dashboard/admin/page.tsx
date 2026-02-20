
"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Target, 
  TrendingUp, 
  Plus, 
  ShieldCheck, 
  BarChart3, 
  UserPlus, 
  AlertCircle,
  MoreVertical,
  Trash2,
  Edit,
  Gift,
  Send
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { toast } from "@/hooks/use-toast";

// MOCK DATA
const dataBI = [
  { name: 'Jan', missoes: 400, moedas: 2400 },
  { name: 'Fev', missoes: 300, moedas: 1398 },
  { name: 'Mar', missoes: 600, moedas: 9800 },
  { name: 'Abr', missoes: 278, moedas: 3908 },
  { name: 'Mai', missoes: 489, moedas: 4800 },
];

const usersMock = [
  { id: 1, name: "Carlos Admin", email: "admin@connecta.com", role: "Admin", status: "Ativo" },
  { id: 2, name: "Roberto Coordenador", email: "coord@connecta.com", role: "Coordenador", status: "Ativo" },
  { id: 3, name: "Ana Líder", email: "lider@connecta.com", role: "Líder", status: "Ativo" },
  { id: 4, name: "Marcos Silva", email: "marcos@connecta.com", role: "Líder", status: "Pendente" },
];

const missionsMock = [
  { id: "M-001", title: "Expansão Regional Norte", urgency: "🔴 48h", status: "Em Aberto", reward: 5000 },
  { id: "M-002", title: "Auditoria S02", urgency: "🟡 120h", status: "Andamento", reward: 2500 },
  { id: "M-003", title: "Treinamento Líderes", urgency: "🟢 168h", status: "Concluído", reward: 1000 },
];

const rewardsMock = [
  { id: 1, name: "Voucher Coffee Break", cost: 500, stock: 50, type: "Experiência" },
  { id: 2, name: "Almoço VIP", cost: 1500, stock: 20, type: "Experiência" },
  { id: 3, name: "Gift Card Connecta", cost: 5000, stock: 10, type: "Financeiro" },
];

function AdminDashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const currentTab = searchParams.get("tab") || "bi";

  const handleAction = (label: string) => {
    toast({
      title: "Ação Admin",
      description: `Iniciando interface de ${label.toLowerCase()}...`,
    });
  };

  const onTabChange = (value: string) => {
    router.push(`/dashboard/admin?tab=${value}`);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white">Centro de Comando <span className="text-primary">Estratégico</span></h1>
          <p className="text-muted-foreground">Monitoramento global e gestão de recursos CONNECTA.</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => handleAction("Novo Relatório")} variant="outline" className="border-primary/20 text-primary hover:bg-primary/10">
            Exportar BI
          </Button>
          <Button onClick={() => handleAction("Broadcast")} className="bg-primary hover:bg-primary/90 text-white">
            Broadcast Global
          </Button>
        </div>
      </div>

      <Tabs value={currentTab} className="w-full space-y-6" onValueChange={onTabChange}>
        <TabsList className="bg-secondary/50 p-1 border border-white/5 rounded-xl w-full flex flex-wrap h-auto md:w-fit">
          <TabsTrigger value="bi" className="data-[state=active]:bg-primary data-[state=active]:text-white flex gap-2">
            <BarChart3 className="w-4 h-4" /> BI Global
          </TabsTrigger>
          <TabsTrigger value="users" className="data-[state=active]:bg-primary data-[state=active]:text-white flex gap-2">
            <Users className="w-4 h-4" /> Cadastro Usuários
          </TabsTrigger>
          <TabsTrigger value="missions" className="data-[state=active]:bg-primary data-[state=active]:text-white flex gap-2">
            <Target className="w-4 h-4" /> Gestão Missões
          </TabsTrigger>
          <TabsTrigger value="rewards" className="data-[state=active]:bg-primary data-[state=active]:text-white flex gap-2">
            <Gift className="w-4 h-4" /> Recompensas
          </TabsTrigger>
          <TabsTrigger value="ranking" className="data-[state=active]:bg-primary data-[state=active]:text-white flex gap-2">
            <TrendingUp className="w-4 h-4" /> Ranking
          </TabsTrigger>
        </TabsList>

        <TabsContent value="bi" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <MetricCard title="Liquidez Total" value="₵ 1.25M" change="+14%" color="text-accent" icon={TrendingUp} />
            <MetricCard title="Engajamento" value="89%" change="+2%" color="text-primary" icon={Users} />
            <MetricCard title="Missões Ativas" value="124" change="-5%" color="text-white" icon={Target} />
            <MetricCard title="ROI Global" value="4.2x" change="+0.8" color="text-accent" icon={ShieldCheck} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Fluxo de Moedas (₵)</CardTitle>
                <CardDescription>Volume de emissão vs resgate mensal</CardDescription>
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

            <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Conclusão de Missões</CardTitle>
                <CardDescription>Taxa de sucesso por período</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataBI}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                    <XAxis dataKey="name" stroke="#888" />
                    <YAxis stroke="#888" />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '8px' }}
                      itemStyle={{ color: '#ff4500' }}
                    />
                    <Line type="monotone" dataKey="missoes" stroke="hsl(var(--accent))" strokeWidth={3} dot={{ fill: '#ff4500' }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-headline text-white">Base de Usuários Connecta</h2>
            <Button onClick={() => handleAction("Novo Usuário")} className="bg-secondary hover:bg-secondary/80 text-white gap-2">
              <UserPlus className="w-4 h-4 text-primary" /> Adicionar Usuário
            </Button>
          </div>
          <Card className="bg-card border-none">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5">
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Cargo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersMock.map((u) => (
                  <TableRow key={u.id} className="border-white/5">
                    <TableCell className="font-medium text-white">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-primary/30 text-primary">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={u.status === "Ativo" ? "bg-green-500/10 text-green-500" : "bg-yellow-500/10 text-yellow-500"}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="missions" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-headline text-white">Semáforo Inteligente de Missões</h2>
            <Button onClick={() => handleAction("Nova Missão")} className="bg-primary hover:bg-primary/90 text-white gap-2">
              <Plus className="w-4 h-4" /> Criar Missão Estratégica
            </Button>
          </div>
          <Card className="bg-card border-none p-0 overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow className="border-white/5">
                  <TableHead>ID</TableHead>
                  <TableHead>Missão</TableHead>
                  <TableHead>Urgência</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Recompensa</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {missionsMock.map((m) => (
                  <TableRow key={m.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-mono text-xs text-muted-foreground">{m.id}</TableCell>
                    <TableCell className="font-bold text-white">{m.title}</TableCell>
                    <TableCell>
                      <Badge className={
                        m.urgency.includes("🔴") ? "bg-red-500/20 text-red-500 border-red-500/50" :
                        m.urgency.includes("🟡") ? "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" :
                        "bg-green-500/20 text-green-500 border-green-500/50"
                      }>
                        {m.urgency}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{m.status}</TableCell>
                    <TableCell className="text-accent font-black">₵ {m.reward}</TableCell>
                    <TableCell className="text-right flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="hover:text-primary"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-headline text-white">Catálogo de Recompensas</h2>
            <div className="flex gap-2">
              <Button onClick={() => handleAction("Nova Recompensa")} variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2">
                <Plus className="w-4 h-4" /> Criar Item
              </Button>
              <Button onClick={() => handleAction("Enviar Recompensa")} className="bg-primary hover:bg-primary/90 text-white gap-2">
                <Send className="w-4 h-4" /> Emitir Bonus
              </Button>
            </div>
          </div>
          <Card className="bg-card border-none">
            <Table>
              <TableHeader>
                <TableRow className="border-white/5">
                  <TableHead>Recompensa</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Custo (₵)</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rewardsMock.map((r) => (
                  <TableRow key={r.id} className="border-white/5">
                    <TableCell className="font-medium text-white">{r.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-secondary text-muted-foreground">{r.type}</Badge>
                    </TableCell>
                    <TableCell className="text-accent font-bold">₵ {r.cost}</TableCell>
                    <TableCell className="text-white">{r.stock} unid.</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-white">
                        <Edit className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-4">
          <Card className="bg-card border-none">
            <CardHeader>
              <CardTitle className="font-headline">Ranking de Performance Global</CardTitle>
              <CardDescription>Líderes e Coordenadores com maior impacto no sistema.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-white/5">
                    <TableHead className="w-12">Pos</TableHead>
                    <TableHead>Usuário</TableHead>
                    <TableHead>Missões</TableHead>
                    <TableHead>Moedas Totais</TableHead>
                    <TableHead className="text-right">Impacto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { pos: 1, name: "Ana Líder", missions: 45, coins: 12400, impact: "98%" },
                    { pos: 2, name: "Roberto Coord", missions: 38, coins: 9200, impact: "94%" },
                    { pos: 3, name: "Marcos Silva", missions: 32, coins: 7500, impact: "91%" },
                  ].map((r) => (
                    <TableRow key={r.pos} className="border-white/5">
                      <TableCell className="font-black text-primary">#{r.pos}</TableCell>
                      <TableCell className="text-white font-medium">{r.name}</TableCell>
                      <TableCell className="text-muted-foreground">{r.missions}</TableCell>
                      <TableCell className="text-accent font-bold">₵ {r.coins}</TableCell>
                      <TableCell className="text-right text-green-500 font-bold">{r.impact}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function MetricCard({ title, value, change, color, icon: Icon }: any) {
  return (
    <Card className="bg-card border-none shadow-xl">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${color}`} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-black text-white">{value}</div>
        <p className={`text-[10px] font-bold mt-1 ${change.includes("+") ? "text-green-500" : "text-red-500"}`}>
          {change} <span className="text-muted-foreground font-normal">vs mês anterior</span>
        </p>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white">Carregando painel...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
