
"use client";

import { useState, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHeader, TableRow, TableHead, TableCell as TableCellUI } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  Megaphone,
  Activity,
  Trash2,
  Loader2,
  TrendingUp,
  Database,
  CheckCircle2,
  MoreVertical,
  Edit3,
  ShieldAlert,
  AlertTriangle,
  Send,
  Timer,
  Clock,
  Calendar,
  Trophy,
  Medal,
  UserCheck,
  Briefcase,
  Gift,
  Zap,
  ShoppingBag
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { toast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc, addDoc } from "firebase/firestore";
import { format, addHours } from "date-fns";
import { ptBR } from "date-fns/locale";

const dataBI = [
  { name: 'Jan', missoes: 400, moedas: 2400 },
  { name: 'Fev', missoes: 300, moedas: 1398 },
  { name: 'Mar', missoes: 600, moedas: 9800 },
  { name: 'Abr', missoes: 278, moedas: 3908 },
  { name: 'Mai', missoes: 489, moedas: 4800 },
  { name: 'Jun', missoes: 590, moedas: 6800 },
];

const roleLabels: Record<string, string> = {
  Admin: "Administrador",
  Coordinator: "Coordenador",
  Leader: "Líder"
};

const teams = ["Equipe da Comunicação", "Equipe do Externo"];

function AdminDashboardContent() {
  const db = useFirestore();
  const { user } = useUser();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "bi";
  
  const usersQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "userProfiles"), orderBy("fullName", "asc"));
  }, [db, user]);

  const missionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "missions"), orderBy("createdAt", "desc"));
  }, [db, user]);
  
  const { data: users, isLoading: usersLoading } = useCollection(usersQuery);
  const { data: missions, isLoading: missionsLoading } = useCollection(missionsQuery);

  const [isMissionOpen, setIsMissionOpen] = useState(false);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isMissionDeleteConfirmOpen, setIsMissionDeleteConfirmOpen] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [selectedMissionId, setSelectedMissionId] = useState<string | null>(null);
  const [editUserData, setEditUserData] = useState({ fullName: "", email: "", team: "" });
  const [newRole, setNewRole] = useState("");

  const [msgTitle, setMsgTitle] = useState("");
  const [msgContent, setMsgContent] = useState("");
  const [msgTarget, setMsgTarget] = useState("Todos");
  
  const [missionFilter, setMissionFilter] = useState("Todas");
  const [userFilter, setUserFilter] = useState("Todos");
  const [rankingFilter, setRankingFilter] = useState("Todos");

  const [newMission, setNewMission] = useState({ title: "", urgency: "3h - Importante", reward: 100, description: "" });
  const [newReward, setNewReward] = useState({ title: "", cost: 500, target: "Todos", description: "" });
  const [newUser, setNewUser] = useState({ fullName: "", email: "", profileType: "Leader", team: "Equipe da Comunicação" });

  const [rewardsList, setRewardsList] = useState([
    { id: '1', title: 'Voucher Coffee Break', cost: 500, target: 'Todos', description: 'Vale café e acompanhamento na rede parceira.' },
    { id: '2', title: 'Almoço VIP Corporativo', cost: 1500, target: 'Líder', description: 'Almoço completo com acompanhante em restaurante conveniado.' },
    { id: '3', title: 'Dia de Home Office Extra', cost: 3000, target: 'Equipe', description: 'Liberação de um dia de trabalho remoto fora da escala.' },
    { id: '4', title: 'Gift Card Connecta Master', cost: 5000, target: 'Coordenador', description: 'Crédito de R$ 200,00 em lojas de tecnologia.' },
  ]);

  const tabTitles: Record<string, string> = {
    bi: "Painel Estratégico",
    users: "Gestão de Usuários",
    missions: "Gestão de Missões",
    broadcast: "Comunicado Global",
    rewards: "Gestão de Recompensas",
    ranking: "Ranking Global"
  };

  const calculateExecutionTime = (createdAt: string, deliveredAt?: string | null) => {
    if (!deliveredAt) return "Pendente";
    const start = new Date(createdAt);
    const end = new Date(deliveredAt);
    const diffInMinutes = Math.floor((end.getTime() - start.getTime()) / 60000);
    
    if (diffInMinutes < 60) return `${diffInMinutes}m`;
    const hours = Math.floor(diffInMinutes / 60);
    const mins = Math.floor(diffInMinutes % 60);
    return `${hours}h ${mins}m`;
  };

  const handleSeedData = () => {
    const demoMissions = [
      { title: "Sincronização Cloud Setor A", status: "Concluída", urgency: "5h - Pouco Urgente", reward: 500, description: "Migração completa dos bancos de dados locais." },
      { title: "Auditoria de Segurança Q1", status: "Em Andamento", urgency: "1h - Urgente", reward: 1200, description: "Revisão de Security Rules." },
      { title: "Treinamento Líderes Nível 1", status: "Finalizada", urgency: "3h - Importante", reward: 800, description: "Capacitação técnica." },
    ];

    for (let i = 0; i < 10; i++) {
      const template = demoMissions[i % demoMissions.length];
      const missionId = `mock-mission-${i}-${Date.now()}`;
      const createdAt = new Date(Date.now() - i * 3600000).toISOString();
      const deliveredAt = template.status === "Concluída" ? new Date(new Date(createdAt).getTime() + (Math.random() * 4 * 3600000)).toISOString() : null;

      setDocumentNonBlocking(doc(db, "missions", missionId), {
        ...template,
        id: missionId,
        title: `${template.title} #${i + 1}`,
        assignedLeaderId: "global",
        createdAt,
        deliveredAt: deliveredAt,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }

    toast({ title: "Dados Sincronizados", description: "Missões de demonstração configuradas." });
  };

  const handleCreateMission = () => {
    if (!newMission.title || !newMission.description) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha os campos obrigatórios." });
      return;
    }

    const createdAt = new Date().toISOString();
    addDoc(collection(db, "missions"), {
      ...newMission,
      status: "Em Andamento",
      assignedLeaderId: "global",
      createdAt,
      updatedAt: createdAt
    });

    toast({ title: "Missão Lançada", description: "A nova missão estratégica foi publicada na nuvem." });
    setIsMissionOpen(false);
    setNewMission({ title: "", urgency: "3h - Importante", reward: 100, description: "" });
  };

  const handleCreateReward = () => {
    if (!newReward.title || !newReward.cost) {
      toast({ variant: "destructive", title: "Erro", description: "Título e Custo são obrigatórios." });
      return;
    }
    const id = Date.now().toString();
    setRewardsList(prev => [...prev, { ...newReward, id }]);
    toast({ title: "Recompensa Cadastrada", description: `Item "${newReward.title}" adicionado à loja.` });
    setIsRewardOpen(false);
    setNewReward({ title: "", cost: 500, target: "Todos", description: "" });
  };

  const handleCreateUser = () => {
    if (!newUser.fullName || !newUser.email) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha os campos obrigatórios." });
      return;
    }
    const tempId = `user-${Date.now()}`;
    setDocumentNonBlocking(doc(db, "userProfiles", tempId), {
      ...newUser,
      id: tempId,
      jobTitle: `${roleLabels[newUser.profileType]} do Sistema`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { merge: true });

    setDocumentNonBlocking(doc(db, `roles_${newUser.profileType.toLowerCase()}`, tempId), { active: true }, { merge: true });

    toast({ title: "Usuário Provisionado", description: "O novo membro foi cadastrado e alocado na equipe." });
    setIsUserOpen(false);
    setNewUser({ fullName: "", email: "", profileType: "Leader", team: "Equipe da Comunicação" });
  };

  const confirmDeleteMission = () => {
    if (!selectedMissionId) return;
    deleteDocumentNonBlocking(doc(db, "missions", selectedMissionId));
    toast({ title: "Missão Removida", description: "O registro foi excluído do sistema." });
    setIsMissionDeleteConfirmOpen(false);
    setSelectedMissionId(null);
  };

  const confirmDeleteUser = () => {
    if (!selectedUser) return;
    deleteDocumentNonBlocking(doc(db, "userProfiles", selectedUser.id));
    const roleKey = selectedUser.profileType.toLowerCase();
    deleteDocumentNonBlocking(doc(db, `roles_${roleKey}`, selectedUser.id));
    toast({ title: "Usuário Removido", description: `${selectedUser.fullName} foi excluído do sistema.` });
    setIsDeleteConfirmOpen(false);
    setSelectedUser(null);
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    updateDocumentNonBlocking(doc(db, "userProfiles", selectedUser.id), {
      fullName: editUserData.fullName,
      email: editUserData.email,
      team: editUserData.team,
      updatedAt: new Date().toISOString()
    });
    toast({ title: "Perfil Atualizado", description: "As informações do usuário foram salvas." });
    setIsEditUserOpen(false);
    setSelectedUser(null);
  };

  const handleChangeUserRole = () => {
    if (!selectedUser || !newRole) return;
    const oldRoleKey = selectedUser.profileType.toLowerCase();
    const newRoleKey = newRole.toLowerCase();
    updateDocumentNonBlocking(doc(db, "userProfiles", selectedUser.id), {
      profileType: newRole,
      jobTitle: `${roleLabels[newRole]} do Sistema`,
      updatedAt: new Date().toISOString()
    });
    deleteDocumentNonBlocking(doc(db, `roles_${oldRoleKey}`, selectedUser.id));
    setDocumentNonBlocking(doc(db, `roles_${newRoleKey}`, selectedUser.id), { active: true }, { merge: true });
    toast({ title: "Cargo Alterado", description: `O usuário agora possui acesso de ${roleLabels[newRole]}.` });
    setIsChangeRoleOpen(false);
    setSelectedUser(null);
  };

  const handleSendBroadcast = () => {
    if (!msgTitle || !msgContent) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha todos os campos do comunicado." });
      return;
    }
    toast({ title: "Comunicado Disparado", description: `Mensagem enviada para: ${msgTarget}.` });
    setMsgTitle("");
    setMsgContent("");
  };

  const openEditDialog = (u: any) => {
    setSelectedUser(u);
    setEditUserData({ fullName: u.fullName, email: u.email, team: u.team || "Equipe da Comunicação" });
    setIsEditUserOpen(true);
  };

  const openRoleDialog = (u: any) => {
    setSelectedUser(u);
    setNewRole(u.profileType);
    setIsChangeRoleOpen(true);
  };

  const openDeleteDialog = (u: any) => {
    setSelectedUser(u);
    setIsDeleteConfirmOpen(true);
  };

  const filteredMissionsTable = useMemo(() => {
    if (!missions) return [];
    if (missionFilter === "Todas") return missions;
    return missions.filter(m => m.status === missionFilter);
  }, [missions, missionFilter]);

  const filteredUsersTable = useMemo(() => {
    if (!users) return [];
    if (userFilter === "Todos") return users;
    const roleKey = userFilter === "Administradores" ? "Admin" : userFilter === "Coordenadores" ? "Coordinator" : "Leader";
    return users.filter(u => u.profileType === roleKey);
  }, [users, userFilter]);

  const filteredRanking = useMemo(() => {
    if (!users) return [];
    let list = [...users];
    if (rankingFilter === "Equipe") list = users.filter(u => u.profileType === "Leader" || u.profileType === "Coordinator");
    else if (rankingFilter === "Coordenador") list = users.filter(u => u.profileType === "Coordinator");
    else if (rankingFilter === "Líder") list = users.filter(u => u.profileType === "Leader");
    
    return list.map((u, idx) => ({
      ...u,
      score: 5000 - (idx * 150),
      level: 15 - (idx % 5)
    })).sort((a, b) => b.score - a.score);
  }, [users, rankingFilter]);

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">{tabTitles[currentTab]}</h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Monitoramento e Gestão de Ativos Cloud</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleSeedData} variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 h-11 px-6">
            <Database className="w-4 h-4" /> Dados Demo
          </Button>
        </div>
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricCard title="Missões" value={missions?.length || "0"} change="+12.5%" color="text-accent" icon={Activity} description="Volume operacional de rede" />
            <MetricCard title="Usuários" value={users?.length || "0"} change="+5.2%" color="text-primary" icon={Users} description="Membros ativos no ecossistema" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
             <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" /> Fluxo de Moedas (₵)
                </CardTitle>
                <CardDescription>Volume de moedas emitidas mensalmente</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataBI}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '12px' }} />
                    <Bar dataKey="moedas" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <Activity className="w-5 h-5 text-accent" /> Atividade de Missões
                </CardTitle>
                <CardDescription>Crescimento operacional por período</CardDescription>
              </CardHeader>
              <CardContent className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dataBI}>
                    <defs>
                      <linearGradient id="colorMissoes" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#222', border: 'none', borderRadius: '12px' }} />
                    <Area type="monotone" dataKey="missoes" stroke="hsl(var(--accent))" fillOpacity={1} fill="url(#colorMissoes)" />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white">Gestão de Usuários</h2>
            <div className="flex flex-wrap gap-2">
              {["Todos", "Administradores", "Coordenadores", "Líderes"].map((f) => (
                <Button key={f} variant={userFilter === f ? "default" : "secondary"} onClick={() => setUserFilter(f)} size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest">
                  {f}
                </Button>
              ))}
              <Dialog open={isUserOpen} onOpenChange={setIsUserOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-8 text-[10px] font-black uppercase tracking-widest px-4 shadow-lg">
                    <Plus className="w-3 h-3" /> Novo Usuário
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Provisionar Novo Acesso</DialogTitle>
                    <DialogDescription>Cadastre um novo membro no sistema.</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2"><Label>Nome Completo</Label><Input value={newUser.fullName} onChange={(e) => setNewUser({...newUser, fullName: e.target.value})} className="bg-secondary/50 border-white/5" placeholder="Ex: João Silva" /></div>
                    <div className="space-y-2"><Label>Email Corporativo</Label><Input value={newUser.email} onChange={(e) => setNewUser({...newUser, email: e.target.value})} className="bg-secondary/50 border-white/5" placeholder="joao@connecta.com" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Cargo</Label>
                        <Select value={newUser.profileType} onValueChange={(v) => setNewUser({...newUser, profileType: v})}>
                          <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent><SelectItem value="Admin">Administrador</SelectItem><SelectItem value="Coordinator">Coordenador</SelectItem><SelectItem value="Leader">Líder</SelectItem></SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Equipe</Label>
                        <Select value={newUser.team} onValueChange={(v) => setNewUser({...newUser, team: v})}>
                          <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {teams.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </div>
                  <DialogFooter><Button variant="ghost" onClick={() => setIsUserOpen(false)}>Cancelar</Button><Button onClick={handleCreateUser} className="bg-primary">Cadastrar</Button></DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <Card className="bg-card border-none overflow-hidden">
            {usersLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/5">
                    <TableHead>Nome</TableHead>
                    <TableHead>Equipe</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right px-6">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsersTable?.map((u) => (
                    <TableRow key={u.id} className="border-white/5">
                      <TableCellUI>
                        <div className="flex flex-col">
                          <span className="text-white font-bold">{u.fullName}</span>
                          <span className="text-[9px] text-muted-foreground uppercase">{u.email}</span>
                        </div>
                      </TableCellUI>
                      <TableCellUI>
                        <Badge variant="secondary" className="bg-secondary text-muted-foreground border-white/5 uppercase text-[9px] font-black">
                          {u.team || "Sem Equipe"}
                        </Badge>
                      </TableCellUI>
                      <TableCellUI><Badge variant="outline" className="text-primary border-primary/20 uppercase text-[10px]">{roleLabels[u.profileType] || u.profileType}</Badge></TableCellUI>
                      <TableCellUI><Badge className="bg-green-500/10 text-green-500 gap-1 border-green-500/20"><CheckCircle2 className="w-3 h-3" /> Ativado</Badge></TableCellUI>
                      <TableCellUI className="text-right px-6">
                        <div className="flex items-center justify-end gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white"><MoreVertical className="w-4 h-4" /></Button></DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-card border-white/10 text-white">
                              <DropdownMenuLabel>Opções do Usuário</DropdownMenuLabel><DropdownMenuSeparator className="bg-white/5" />
                              <DropdownMenuItem className="gap-2 cursor-pointer" onSelect={(e) => { e.preventDefault(); openEditDialog(u); }}><Edit3 className="w-4 h-4" /> Editar Perfil</DropdownMenuItem>
                              <DropdownMenuItem className="gap-2 cursor-pointer" onSelect={(e) => { e.preventDefault(); openRoleDialog(u); }}><ShieldAlert className="w-4 h-4" /> Alterar Cargo</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(u)} className="h-8 w-8 text-destructive hover:bg-destructive/10"><Trash2 className="w-4 h-4" /></Button>
                        </div>
                      </TableCellUI>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="missions" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white">Gestão de Missões</h2>
            <div className="flex flex-wrap gap-2">
              {["Todas", "Concluída", "Em Andamento", "Finalizada"].map((f) => (
                <Button key={f} variant={missionFilter === f ? "default" : "secondary"} onClick={() => setMissionFilter(f)} size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest">{f}</Button>
              ))}
              <Dialog open={isMissionOpen} onOpenChange={setIsMissionOpen}>
                <DialogTrigger asChild><Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-8 text-[10px] font-black uppercase tracking-widest"><Plus className="w-4 h-4" /> Nova Missão</Button></DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader><DialogTitle>Nova Missão Estratégica</DialogTitle></DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2"><Label>Título</Label><Input value={newMission.title} onChange={(e) => setNewMission({...newMission, title: e.target.value})} className="bg-secondary/50 border-white/5" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Urgência</Label>
                        <Select value={newMission.urgency} onValueChange={(v) => setNewMission({...newMission, urgency: v})}>
                          <SelectTrigger className="bg-secondary/50 border-white/5">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="1h - Urgente">🔴 1h - Urgente</SelectItem>
                            <SelectItem value="3h - Importante">🟡 3h - Importante</SelectItem>
                            <SelectItem value="5h - Pouco Urgente">🟢 5h - Pouco Urgente</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2"><Label>Recompensa (₵)</Label><Input type="number" value={newMission.reward} onChange={(e) => setNewMission({...newMission, reward: parseInt(e.target.value)})} className="bg-secondary/50 border-white/5" /></div>
                    </div>
                    <div className="space-y-2"><Label>Descrição</Label><Textarea value={newMission.description} onChange={(e) => setNewMission({...newMission, description: e.target.value})} className="bg-secondary/50 border-white/5" /></div>
                  </div>
                  <DialogFooter><Button variant="ghost" onClick={() => setIsMissionOpen(false)}>Cancelar</Button><Button onClick={handleCreateMission} className="bg-primary">Publicar na Nuvem</Button></DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <Card className="bg-card border-none">
            {missionsLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
            ) : (
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="border-white/5">
                    <TableHead>Missão / Criação</TableHead>
                    <TableHead>Urgência</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Tempo Exec.</TableHead>
                    <TableHead>Recompensa</TableHead>
                    <TableHead className="text-right px-6">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMissionsTable.map((m) => (
                    <TableRow key={m.id} className="border-white/5">
                      <TableCellUI>
                        <div className="flex flex-col">
                          <span className="text-white font-bold">{m.title}</span>
                          <span className="text-[9px] text-muted-foreground font-black uppercase flex items-center gap-1 mt-1">
                            <Calendar className="w-3 h-3" /> {format(new Date(m.createdAt), "dd/MM HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                      </TableCellUI>
                      <TableCellUI>
                        <Badge className={m.urgency?.includes("1h") ? "bg-red-500/10 text-red-500 border-red-500/20" : m.urgency?.includes("3h") ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20" : "bg-green-500/10 text-green-500 border-green-500/20"}>
                          {m.urgency}
                        </Badge>
                      </TableCellUI>
                      <TableCellUI><Badge variant="outline" className="border-white/10 text-[10px] uppercase font-bold">{m.status}</Badge></TableCellUI>
                      <TableCellUI>
                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                          {m.deliveredAt ? (
                            <span className="text-accent flex items-center gap-1">
                              <Timer className="w-3 h-3" /> {calculateExecutionTime(m.createdAt, m.deliveredAt)}
                            </span>
                          ) : (
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {m.status === 'Em Andamento' ? 'Operando...' : '---'}
                            </span>
                          )}
                        </div>
                      </TableCellUI>
                      <TableCellUI className="text-accent font-black">₵ {m.reward}</TableCellUI>
                      <TableCellUI className="text-right px-6"><Button variant="ghost" size="icon" onClick={() => { setSelectedMissionId(m.id); setIsMissionDeleteConfirmOpen(true); }} className="text-destructive"><Trash2 className="w-4 h-4" /></Button></TableCellUI>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="broadcast" className="space-y-6 m-0 outline-none">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-headline text-white mb-6">Disparo de Comunicado Global</h2>
            <Card className="bg-card border-none shadow-2xl p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Destinatários</Label>
                  <Select value={msgTarget} onValueChange={setMsgTarget}>
                    <SelectTrigger className="bg-secondary/50 border-white/5 h-12">
                      <SelectValue placeholder="Selecione o alvo" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Todos">Todos os Membros</SelectItem>
                      <SelectItem value="Líder">Somente Líderes</SelectItem>
                      <SelectItem value="Coordenador">Somente Coordenadores</SelectItem>
                      <SelectItem value="Equipe">Equipe Operacional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Título do Alerta</Label>
                  <Input value={msgTitle} onChange={(e) => setMsgTitle(e.target.value)} placeholder="Ex: Manutenção de Sistema" className="bg-secondary/50 border-white/5 h-12" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">Mensagem</Label>
                <Textarea value={msgContent} onChange={(e) => setMsgContent(e.target.value)} placeholder="Digite o conteúdo da transmissão..." className="bg-secondary/50 border-white/5 min-h-[150px] resize-none" />
              </div>
              <div className="flex justify-end pt-4">
                <Button onClick={handleSendBroadcast} className="bg-primary hover:bg-primary/90 text-white font-black h-14 px-10 rounded-xl gap-2 shadow-lg shadow-primary/20">
                  <Send className="w-5 h-5" /> DISPARAR COMUNICADO AGORA
                </Button>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-6 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-accent" /> Classificação Operacional
            </h2>
            <div className="flex flex-wrap gap-2">
              {["Todos", "Equipe", "Coordenador", "Líder"].map((f) => (
                <Button key={f} variant={rankingFilter === f ? "default" : "secondary"} onClick={() => setRankingFilter(f)} size="sm" className="h-8 text-[10px] font-black uppercase tracking-widest">
                  {f}
                </Button>
              ))}
            </div>
          </div>
          
          <Card className="bg-card border-none overflow-hidden">
             {usersLoading ? (
               <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
             ) : (
               <Table>
                 <TableHeader className="bg-secondary/30">
                   <TableRow className="border-white/5">
                     <TableHead className="w-20"># Rank</TableHead>
                     <TableHead>Operador</TableHead>
                     <TableHead>Equipe</TableHead>
                     <TableHead>Nível</TableHead>
                     <TableHead className="text-right px-6">Performance (₵)</TableHead>
                   </TableRow>
                 </TableHeader>
                 <TableBody>
                   {filteredRanking.map((u, idx) => (
                     <TableRow key={u.id} className="border-white/5 hover:bg-white/5 transition-colors">
                       <TableCellUI>
                         <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-secondary/50 font-black text-white">
                           {idx + 1}
                         </div>
                       </TableCellUI>
                       <TableCellUI>
                         <div className="flex items-center gap-3">
                           <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center border border-primary/20">
                             {idx === 0 ? <Trophy className="w-5 h-5 text-accent" /> : <Medal className="w-5 h-5 text-primary" />}
                           </div>
                           <div className="flex flex-col">
                             <span className="text-white font-bold">{u.fullName}</span>
                             <span className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">{roleLabels[u.profileType]}</span>
                           </div>
                         </div>
                       </TableCellUI>
                       <TableCellUI>
                         <Badge variant="secondary" className="bg-secondary text-muted-foreground border-white/5 uppercase text-[9px] font-black">
                           {u.team || "Sem Equipe"}
                         </Badge>
                       </TableCellUI>
                       <TableCellUI>
                         <div className="flex items-center gap-2">
                           <span className="text-xs font-black text-white">LVL {u.level}</span>
                           <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
                             <div className="h-full bg-accent" style={{ width: `${(u.level / 15) * 100}%` }} />
                           </div>
                         </div>
                       </TableCellUI>
                       <TableCellUI className="text-right px-6">
                         <div className="flex flex-col items-end">
                           <span className="text-accent font-black">₵ {u.score.toLocaleString()}</span>
                           <span className="text-[9px] text-green-500 font-bold uppercase">+2.4% Estabilidade</span>
                         </div>
                       </TableCellUI>
                     </TableRow>
                   ))}
                 </TableBody>
               </Table>
             )}
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-primary" /> Vitrine de Recompensas
            </h2>
            <Dialog open={isRewardOpen} onOpenChange={setIsRewardOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-8 text-[10px] font-black uppercase tracking-widest px-4 shadow-lg">
                  <Plus className="w-3 h-3" /> Adicionar Recompensa
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle>Novo Item de Recompensa</DialogTitle>
                  <DialogDescription>Cadastre um benefício para troca de moedas.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2"><Label>Título da Recompensa</Label><Input value={newReward.title} onChange={(e) => setNewReward({...newReward, title: e.target.value})} className="bg-secondary/50 border-white/5" placeholder="Ex: Voucher Café" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2"><Label>Custo (₵)</Label><Input type="number" value={newReward.cost} onChange={(e) => setNewReward({...newReward, cost: parseInt(e.target.value)})} className="bg-secondary/50 border-white/5" /></div>
                    <div className="space-y-2">
                      <Label>Público Alvo</Label>
                      <Select value={newReward.target} onValueChange={(v) => setNewReward({...newReward, target: v})}>
                        <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Todos">Todos</SelectItem>
                          <SelectItem value="Equipe">Equipe</SelectItem>
                          <SelectItem value="Coordenador">Coordenador</SelectItem>
                          <SelectItem value="Líder">Líder</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2"><Label>Descrição Detalhada</Label><Textarea value={newReward.description} onChange={(e) => setNewReward({...newReward, description: e.target.value})} className="bg-secondary/50 border-white/5" placeholder="Explique como o usuário usufrui deste prêmio..." /></div>
                </div>
                <DialogFooter><Button variant="ghost" onClick={() => setIsRewardOpen(false)}>Cancelar</Button><Button onClick={handleCreateReward} className="bg-primary">Adicionar Item</Button></DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {rewardsList.map((reward) => (
              <Card key={reward.id} className="bg-card border-none shadow-xl hover:translate-y-[-4px] transition-all group overflow-hidden">
                <div className="h-1 w-full bg-primary/40" />
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="bg-primary/10 text-primary uppercase text-[8px] font-black tracking-widest">{reward.target}</Badge>
                    <div className="text-accent font-black flex items-center gap-1 text-sm"><Zap className="w-3 h-3 fill-accent" /> ₵ {reward.cost}</div>
                  </div>
                  <CardTitle className="text-lg font-headline text-white">{reward.title}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-xs text-muted-foreground line-clamp-2 min-h-[32px]">{reward.description}</p>
                  <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/10 h-8 text-[10px] font-black uppercase tracking-widest gap-2">
                    <Trash2 className="w-3 h-3" /> Remover Item
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Diálogos controlados */}
      <Dialog open={isEditUserOpen} onOpenChange={(open) => { setIsEditUserOpen(open); if(!open) setSelectedUser(null); }}>
        <DialogContent className="bg-card border-white/10 text-white">
          <DialogHeader><DialogTitle>Editar Perfil do Usuário</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2"><Label>Nome Completo</Label><Input value={editUserData.fullName} onChange={(e) => setEditUserData({...editUserData, fullName: e.target.value})} className="bg-secondary/50 border-white/5" /></div>
            <div className="space-y-2"><Label>E-mail Corporativo</Label><Input value={editUserData.email} onChange={(e) => setEditUserData({...editUserData, email: e.target.value})} className="bg-secondary/50 border-white/5" /></div>
            <div className="space-y-2">
              <Label>Equipe</Label>
              <Select value={editUserData.team} onValueChange={(v) => setEditUserData({...editUserData, team: v})}>
                <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  {teams.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsEditUserOpen(false)}>Cancelar</Button><Button onClick={handleUpdateUser} className="bg-primary">Salvar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isChangeRoleOpen} onOpenChange={(open) => { setIsChangeRoleOpen(open); if(!open) setSelectedUser(null); }}>
        <DialogContent className="bg-card border-white/10 text-white">
          <DialogHeader><DialogTitle>Alterar Nível de Acesso</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Novo Cargo</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione o cargo" /></SelectTrigger>
                <SelectContent><SelectItem value="Admin">Administrador</SelectItem><SelectItem value="Coordinator">Coordenador</SelectItem><SelectItem value="Leader">Líder</SelectItem></SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter><Button variant="ghost" onClick={() => setIsChangeRoleOpen(false)}>Cancelar</Button><Button onClick={handleChangeUserRole} className="bg-primary">Confirmar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <AlertDialogContent className="bg-card border-white/10 text-white">
          <AlertDialogHeader><AlertDialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" /> Confirmar Exclusão</AlertDialogTitle><AlertDialogDescription>Deseja excluir permanentemente o usuário {selectedUser?.fullName}?</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel className="bg-transparent border-white/10 text-white">Cancelar</AlertDialogCancel><AlertDialogAction onClick={confirmDeleteUser} className="bg-destructive hover:bg-destructive/90 text-white font-bold">Confirmar Exclusão</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isMissionDeleteConfirmOpen} onOpenChange={setIsMissionDeleteConfirmOpen}>
        <AlertDialogContent className="bg-card border-white/10 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="w-5 h-5" /> Confirmar Exclusão de Missão</AlertDialogTitle>
            <AlertDialogDescription>Deseja remover esta missão estratégica permanentemente do sistema?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="bg-transparent border-white/10 text-white">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteMission} className="bg-destructive hover:bg-destructive/90 text-white font-bold">Remover Missão</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MetricCard({ title, value, change, color, icon: Icon, description }: any) {
  return (
    <Card className="bg-card border-none shadow-2xl relative overflow-hidden group">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-widest">{title}</CardTitle>
          <CardDescription className="text-[10px]">{description}</CardDescription>
        </div>
        <div className={`p-3 rounded-2xl bg-secondary/50 ${color}`}><Icon className="h-6 w-6" /></div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-4xl font-black text-white">{value}</div>
        <div className="flex items-center gap-2 mt-4"><Badge className="bg-green-500/20 text-green-500 text-[10px]">{change}</Badge></div>
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Sincronizando Dados Cloud...</div>}>
      <AdminDashboardContent />
    </Suspense>
  );
}
