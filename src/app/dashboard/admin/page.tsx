
"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Users, 
  Plus, 
  FileText,
  Megaphone,
  Activity,
  Edit,
  Trash2,
  MoreVertical,
  UserPlus,
  Send,
  BellRing,
  Coins,
  ShieldAlert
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
  const currentTab = searchParams.get("tab") || "bi";
  
  // States para os modais
  const [isMsgOpen, setIsMsgOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isMissionOpen, setIsMissionOpen] = useState(false);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [isBonusOpen, setIsBonusOpen] = useState(false);

  const [msgTitle, setMsgTitle] = useState("");
  const [msgContent, setMsgContent] = useState("");

  const handleAction = (label: string) => {
    toast({
      title: "Exportação Iniciada",
      description: `O arquivo de ${label.toLowerCase()} está sendo gerado.`,
    });
  };

  const handleSendGlobalMessage = () => {
    if (!msgTitle || !msgContent) {
      toast({
        variant: "destructive",
        title: "Erro no Comunicado",
        description: "Preencha o título e a mensagem para disparar o comunicado.",
      });
      return;
    }
    toast({
      title: "Comunicado Global Enviado! 🚀",
      description: "Push notification disparada para todos os operadores do sistema.",
    });
    setIsMsgOpen(false);
    setMsgTitle("");
    setMsgContent("");
  };

  const handleCreateUser = () => {
    toast({ title: "Usuário Criado", description: "O novo usuário foi adicionado à base Connecta." });
    setIsUserOpen(false);
  };

  const handleCreateMission = () => {
    toast({ title: "Missão Lançada", description: "A nova missão estratégica foi publicada no semáforo." });
    setIsMissionOpen(false);
  };

  const handleCreateReward = () => {
    toast({ title: "Item Adicionado", description: "O novo benefício foi incluído no catálogo da loja." });
    setIsRewardOpen(false);
  };

  const handleSendBonus = () => {
    toast({ title: "Bonificação Concluída", description: "As moedas (₵) foram creditadas nas carteiras da equipe." });
    setIsBonusOpen(false);
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">Monitoramento <span className="text-primary">Estratégico</span></h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Controle de Ativos e Operações</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => handleAction("Relatório Geral")} variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 h-11 px-6">
            <FileText className="w-4 h-4" /> Exportar Arquivos
          </Button>

          <Dialog open={isMsgOpen} onOpenChange={setIsMsgOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-11 px-6 shadow-lg shadow-primary/20">
                <Megaphone className="w-4 h-4" /> Comunicado Global
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-white/10 text-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-headline flex items-center gap-2">
                  <BellRing className="w-6 h-6 text-primary" /> Disparo Global
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  Esta mensagem será enviada como uma push notification para todos os Coordenadores e Líderes ativos.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título do Alerta</Label>
                  <Input 
                    id="title" 
                    placeholder="Ex: Nova Meta Global Batida!" 
                    className="bg-secondary/50 border-white/5"
                    value={msgTitle}
                    onChange={(e) => setMsgTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="content">Mensagem</Label>
                  <Textarea 
                    id="content" 
                    placeholder="Escreva aqui as instruções ou comunicados importantes..." 
                    className="bg-secondary/50 border-white/5 min-h-[120px]"
                    value={msgContent}
                    onChange={(e) => setMsgContent(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsMsgOpen(false)} className="text-muted-foreground hover:text-white">Cancelar</Button>
                <Button onClick={handleSendGlobalMessage} className="bg-primary hover:bg-primary/90 text-white gap-2 px-8">
                  <Send className="w-4 h-4" /> DISPARAR AGORA
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricCard 
              title="Missões em Curso" 
              value="158" 
              change="+12.5%" 
              color="text-accent" 
              icon={Activity} 
              description="Total de operações ativas no ecossistema"
            />
            <MetricCard 
              title="Operadores Ativos" 
              value="1.242" 
              change="+5.2%" 
              color="text-primary" 
              icon={Users} 
              description="Total de usuários com atividade recente"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Fluxo de Emissão (₵)</CardTitle>
                <CardDescription>Volume de moedas emitidas vs resgatadas mensalmente</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataBI}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: '#ff4500' }}
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    />
                    <Bar dataKey="moedas" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Entrega de Resultados</CardTitle>
                <CardDescription>Taxa de sucesso e conclusão de missões estratégicas</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataBI}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.5)' }}
                      itemStyle={{ color: '#ff4500' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="missoes" 
                      stroke="hsl(var(--accent))" 
                      strokeWidth={4} 
                      dot={{ fill: 'hsl(var(--accent))', strokeWidth: 2, r: 6 }} 
                      activeDot={{ r: 8, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4 m-0 outline-none">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-headline text-white">Base de Usuários Connecta</h2>
            <Dialog open={isUserOpen} onOpenChange={setIsUserOpen}>
              <DialogTrigger asChild>
                <Button className="bg-secondary hover:bg-secondary/80 text-white gap-2 h-11">
                  <UserPlus className="w-4 h-4 text-primary" /> Adicionar Novo Usuário
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle>Cadastro de Operador</DialogTitle>
                  <DialogDescription>Insira os dados do novo integrante do sistema.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Nome Completo</Label>
                      <Input placeholder="Nome..." className="bg-secondary/50 border-white/5" />
                    </div>
                    <div className="space-y-2">
                      <Label>E-mail Corporativo</Label>
                      <Input placeholder="email@connecta.com" className="bg-secondary/50 border-white/5" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Cargo / Nível</Label>
                    <Select defaultValue="leader">
                      <SelectTrigger className="bg-secondary/50 border-white/5">
                        <SelectValue placeholder="Selecione o cargo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="leader">Líder Operacional</SelectItem>
                        <SelectItem value="coordinator">Coordenador Tático</SelectItem>
                        <SelectItem value="admin">Administrador Master</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsUserOpen(false)}>Cancelar</Button>
                  <Button onClick={handleCreateUser} className="bg-primary">Criar Usuário</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <Card className="bg-card border-none overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="py-4">Nome</TableHead>
                  <TableHead className="py-4">Email Corporativo</TableHead>
                  <TableHead className="py-4">Cargo / Nível</TableHead>
                  <TableHead className="py-4">Status</TableHead>
                  <TableHead className="text-right py-4 px-6">Gerenciar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersMock.map((u) => (
                  <TableRow key={u.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-medium text-white">{u.name}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-primary/30 text-primary bg-primary/5 uppercase text-[10px] font-bold">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={u.status === "Ativo" ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"}>
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right px-6">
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

        <TabsContent value="missions" className="space-y-4 m-0 outline-none">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-headline text-white">Semáforo de Operações</h2>
            <Dialog open={isMissionOpen} onOpenChange={setIsMissionOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-11 px-6 shadow-lg shadow-primary/20">
                  <Plus className="w-4 h-4" /> Lançar Nova Missão
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle>Nova Missão Estratégica</DialogTitle>
                  <DialogDescription>Defina as diretrizes da operação.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Título da Missão</Label>
                    <Input placeholder="Ex: Auditoria Interna" className="bg-secondary/50" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Urgência</Label>
                      <Select defaultValue="red">
                        <SelectTrigger className="bg-secondary/50">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="red">Crítica (🔴 48h)</SelectItem>
                          <SelectItem value="yellow">Média (🟡 120h)</SelectItem>
                          <SelectItem value="green">Normal (🟢 168h)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Recompensa (₵)</Label>
                      <Input type="number" placeholder="500" className="bg-secondary/50" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Descrição / Instruções</Label>
                    <Textarea placeholder="Detalhes da missão..." className="bg-secondary/50" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="ghost" onClick={() => setIsMissionOpen(false)}>Cancelar</Button>
                  <Button onClick={handleCreateMission} className="bg-primary">Publicar Missão</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          <Card className="bg-card border-none p-0 overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow className="border-white/5">
                  <TableHead className="py-4">ID</TableHead>
                  <TableHead className="py-4">Título da Missão</TableHead>
                  <TableHead className="py-4">Status de Urgência</TableHead>
                  <TableHead className="py-4">Fase</TableHead>
                  <TableHead className="py-4">Recompensa</TableHead>
                  <TableHead className="text-right py-4 px-6">Ações</TableHead>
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
                    <TableCell className="text-right px-6 flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="hover:text-primary"><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="icon" className="hover:text-destructive"><Trash2 className="w-4 h-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4 m-0 outline-none">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-headline text-white">Catálogo de Benefícios</h2>
            <div className="flex gap-2">
              <Dialog open={isRewardOpen} onOpenChange={setIsRewardOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 h-11">
                    <Plus className="w-4 h-4" /> Novo Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Novo Item de Recompensa</DialogTitle>
                    <DialogDescription>Adicione um benefício ao ecossistema.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Nome do Item</Label>
                      <Input placeholder="Ex: Monitor Gamer" className="bg-secondary/50 border-white/5" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Custo (₵)</Label>
                        <Input type="number" placeholder="2500" className="bg-secondary/50 border-white/5" />
                      </div>
                      <div className="space-y-2">
                        <Label>Estoque Inicial</Label>
                        <Input type="number" placeholder="10" className="bg-secondary/50 border-white/5" />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsRewardOpen(false)}>Cancelar</Button>
                    <Button onClick={handleCreateReward} className="bg-primary">Adicionar ao Catálogo</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isBonusOpen} onOpenChange={setIsBonusOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-11 px-6 shadow-lg shadow-primary/20">
                    <Send className="w-4 h-4" /> Bonificar Equipe
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <Coins className="w-6 h-6 text-accent" /> Bônus de Performance
                    </DialogTitle>
                    <DialogDescription>Envie moedas para toda a equipe ou grupos específicos.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Valor do Bônus (₵)</Label>
                      <Input type="number" placeholder="1000" className="bg-secondary/50 border-white/5" />
                    </div>
                    <div className="space-y-2">
                      <Label>Destinatários</Label>
                      <Select defaultValue="all">
                        <SelectTrigger className="bg-secondary/50 border-white/5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos os Operadores</SelectItem>
                          <SelectItem value="leaders">Somente Líderes</SelectItem>
                          <SelectItem value="coordinators">Somente Coordenadores</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Motivo da Bonificação</Label>
                      <Textarea placeholder="Ex: Superação da Meta Trimestral" className="bg-secondary/50 border-white/5" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsBonusOpen(false)}>Cancelar</Button>
                    <Button onClick={handleSendBonus} className="bg-accent text-black font-bold">Enviar Moedas</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <Card className="bg-card border-none overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="py-4">Item de Recompensa</TableHead>
                  <TableHead className="py-4">Categoria</TableHead>
                  <TableHead className="py-4">Custo Operacional</TableHead>
                  <TableHead className="py-4">Estoque Disponível</TableHead>
                  <TableHead className="text-right py-4 px-6">Configurar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rewardsMock.map((r) => (
                  <TableRow key={r.id} className="border-white/5 hover:bg-white/5 transition-colors">
                    <TableCell className="font-medium text-white">{r.name}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="bg-secondary/50 text-muted-foreground border-white/5">{r.type}</Badge>
                    </TableCell>
                    <TableCell className="text-accent font-bold">₵ {r.cost}</TableCell>
                    <TableCell className="text-white">{r.stock} unidades</TableCell>
                    <TableCell className="text-right px-6">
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

        <TabsContent value="ranking" className="space-y-4 m-0 outline-none">
          <Card className="bg-card border-none shadow-2xl">
            <CardHeader className="border-b border-white/5 pb-6">
              <CardTitle className="font-headline text-2xl">Líderes de Alto Impacto</CardTitle>
              <CardDescription>Visualização da performance global baseada em entrega de valor ao sistema.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-secondary/10">
                  <TableRow className="border-white/5">
                    <TableHead className="w-20 px-6 py-4">Posição</TableHead>
                    <TableHead className="py-4">Usuário / Operador</TableHead>
                    <TableHead className="py-4">Entregas</TableHead>
                    <TableHead className="py-4">Acúmulo de Valor</TableHead>
                    <TableHead className="text-right px-6 py-4">Índice de Impacto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {[
                    { pos: 1, name: "Ana Líder", missions: 45, coins: 12400, impact: "98.2%" },
                    { pos: 2, name: "Roberto Coordenador", missions: 38, coins: 9200, impact: "94.5%" },
                    { pos: 3, name: "Marcos Silva", missions: 32, coins: 7500, impact: "91.1%" },
                  ].map((r) => (
                    <TableRow key={r.pos} className="border-white/5 hover:bg-white/5 transition-colors">
                      <TableCell className="font-black text-primary text-lg px-6">#{r.pos}</TableCell>
                      <TableCell className="text-white font-bold">{r.name}</TableCell>
                      <TableCell className="text-muted-foreground">{r.missions} missões</TableCell>
                      <TableCell className="text-accent font-black">₵ {r.coins}</TableCell>
                      <TableCell className="text-right px-6 text-green-500 font-black">{r.impact}</TableCell>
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

function MetricCard({ title, value, change, color, icon: Icon, description }: any) {
  return (
    <Card className="bg-card border-none shadow-2xl relative overflow-hidden group hover:scale-[1.01] transition-all duration-300">
      <div className={`absolute top-0 right-0 w-32 h-32 opacity-10 blur-3xl rounded-full -mr-16 -mt-16 ${color === 'text-primary' ? 'bg-primary' : 'bg-accent'}`} />
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-[0.2em]">{title}</CardTitle>
          <CardDescription className="text-[10px] font-medium leading-tight">{description}</CardDescription>
        </div>
        <div className={`p-3 rounded-2xl bg-secondary/50 ring-1 ring-white/5 ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-4xl font-black text-white tracking-tighter">{value}</div>
        <div className="flex items-center gap-2 mt-4">
          <Badge className={`text-[10px] font-black ${change.includes("+") ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"}`}>
            {change}
          </Badge>
          <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">vs último ciclo</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Acessando Camada Estratégica...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
