
"use client";

import { useState, Suspense, useMemo, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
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
  BellRing,
  Loader2,
  TrendingUp,
  Coins,
  Database,
  CheckCircle2,
  MoreVertical,
  Edit3,
  ShieldAlert,
  XCircle
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { toast } from "@/hooks/use-toast";
import { useFirestore, useCollection, useMemoFirebase, useUser, setDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from "@/firebase";
import { collection, query, orderBy, doc, addDoc } from "firebase/firestore";

// DADOS DE BI
const dataBI = [
  { name: 'Jan', missoes: 400, moedas: 2400 },
  { name: 'Fev', missoes: 300, moedas: 1398 },
  { name: 'Mar', missoes: 600, moedas: 9800 },
  { name: 'Abr', missoes: 278, moedas: 3908 },
  { name: 'Mai', missoes: 489, firestore: 4800 },
  { name: 'Jun', missoes: 590, moedas: 6800 },
];

const roleLabels: Record<string, string> = {
  Admin: "Administrador",
  Coordinator: "Coordenador",
  Leader: "Líder"
};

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

  // States para Modais Globais
  const [isMsgOpen, setIsMsgOpen] = useState(false);
  const [isMissionOpen, setIsMissionOpen] = useState(false);
  const [isUserOpen, setIsUserOpen] = useState(false);
  const [isRewardOpen, setIsRewardOpen] = useState(false);
  const [isBonusOpen, setIsBonusOpen] = useState(false);
  
  // States para Edição de Usuário (Gestão)
  const [isEditUserOpen, setIsEditUserOpen] = useState(false);
  const [isChangeRoleOpen, setIsChangeRoleOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [editUserData, setEditUserData] = useState({ fullName: "", email: "" });
  const [newRole, setNewRole] = useState("");

  const [msgTitle, setMsgTitle] = useState("");
  const [msgContent, setMsgContent] = useState("");
  
  const [missionFilter, setMissionFilter] = useState("Todas");
  const [userFilter, setUserFilter] = useState("Todos");
  const [metricMissionStatus, setMetricMissionStatus] = useState("Todas");
  const [metricUserRole, setMetricUserRole] = useState("Todos");

  const [newMission, setNewMission] = useState({ title: "", urgency: "Normal", reward: 100, description: "" });

  const tabTitles: Record<string, string> = {
    bi: "Painel Estratégico",
    users: "Gestão de Usuários",
    missions: "Gestão de Missões",
    rewards: "Gestão de Recompensas",
    ranking: "Ranking Global"
  };

  const handleSeedData = () => {
    const demoMissions = [
      { title: "Sincronização Cloud Setor A", status: "Concluída", urgency: "Normal", reward: 500, description: "Migração completa dos bancos de dados locais para instâncias Firestore." },
      { title: "Auditoria de Segurança Q1", status: "Em Andamento", urgency: "Crítica", reward: 1200, description: "Revisão de Security Rules e políticas de acesso IAM." },
      { title: "Treinamento Líderes Nível 1", status: "Finalizada", urgency: "Média", reward: 800, description: "Capacitação técnica para uso da plataforma Connecta." },
      { title: "Otimização de Assets UI", status: "Concluída", urgency: "Normal", reward: 300, description: "Compressão de imagens e melhoria de performance no dashboard." },
      { title: "Deploy Microserviços API", status: "Em Andamento", urgency: "Crítica", reward: 1500, description: "Lançamento da nova arquitetura de backend em Node.js." }
    ];

    // Seed Missões (IDs fixos para resetar/sobrescrever)
    for (let i = 0; i < 30; i++) {
      const template = demoMissions[i % demoMissions.length];
      const missionId = `mock-mission-${i}`;
      setDocumentNonBlocking(doc(db, "missions", missionId), {
        ...template,
        id: missionId,
        title: `${template.title} #${i + 1}`,
        assignedLeaderId: "global",
        createdAt: new Date(Date.now() - i * 3600000).toISOString(),
        updatedAt: new Date().toISOString()
      }, { merge: true });
    }

    // Seed Usuários (31 usuários fixos)
    for (let i = 0; i < 31; i++) {
      let role = "Leader";
      if (i === 0) role = "Admin";
      else if (i < 11) role = "Coordinator";
      
      const marker = role.toLowerCase();
      const id = `mock-user-${i}`;
      
      const userProfile = {
        id,
        username: `user_${i}`,
        fullName: i === 0 ? "Administrador Master" : role === "Coordinator" ? `Coordenador Extra #${i}` : `Líder Operacional #${i - 10}`,
        email: `user${i}@connecta.com`,
        profileType: role,
        jobTitle: `${roleLabels[role]} do Sistema`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      setDocumentNonBlocking(doc(db, "userProfiles", id), userProfile, { merge: true });
      setDocumentNonBlocking(doc(db, `roles_${marker}`, id), { active: true }, { merge: true });
    }

    toast({ title: "Dados Sincronizados", description: "30 missões e 31 usuários foram (re)configurados na nuvem." });
  };

  const handleCreateMission = () => {
    if (!newMission.title || !newMission.description) {
      toast({ variant: "destructive", title: "Erro", description: "Preencha os campos obrigatórios." });
      return;
    }

    addDoc(collection(db, "missions"), {
      ...newMission,
      status: "Em Andamento",
      assignedLeaderId: "global",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    toast({ title: "Missão Lançada", description: "A nova missão estratégica foi publicada na nuvem." });
    setIsMissionOpen(false);
    setNewMission({ title: "", urgency: "Normal", reward: 100, description: "" });
  };

  const handleDeleteMission = (id: string) => {
    deleteDocumentNonBlocking(doc(db, "missions", id));
    toast({ title: "Missão Removida", description: "O registro foi excluído do sistema." });
  };

  const handleDeleteUser = (id: string, fullName: string, role: string) => {
    deleteDocumentNonBlocking(doc(db, "userProfiles", id));
    const roleKey = role.toLowerCase();
    deleteDocumentNonBlocking(doc(db, `roles_${roleKey}`, id));
    toast({ title: "Usuário Removido", description: `${fullName} foi excluído do sistema.` });
  };

  const handleUpdateUser = () => {
    if (!selectedUser) return;
    updateDocumentNonBlocking(doc(db, "userProfiles", selectedUser.id), {
      fullName: editUserData.fullName,
      email: editUserData.email,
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

  const openEditDialog = (u: any) => {
    setSelectedUser(u);
    setEditUserData({ fullName: u.fullName, email: u.email });
    setIsEditUserOpen(true);
  };

  const openRoleDialog = (u: any) => {
    setSelectedUser(u);
    setNewRole(u.profileType);
    setIsChangeRoleOpen(true);
  };

  const filteredMissionsTable = useMemo(() => {
    if (!missions) return [];
    if (missionFilter === "Todas") return missions;
    return missions.filter(m => m.status === missionFilter);
  }, [missions, missionFilter]);

  const filteredUsersTable = useMemo(() => {
    if (!users) return [];
    if (userFilter === "Todos") return users;
    return users.filter(u => u.profileType === userFilter);
  }, [users, userFilter]);

  const filteredMissionCount = useMemo(() => {
    if (!missions) return "0";
    if (metricMissionStatus === "Todas") return missions.length.toString();
    return missions.filter(m => m.status === metricMissionStatus).length.toString();
  }, [missions, metricMissionStatus]);

  const filteredUserCount = useMemo(() => {
    if (!users) return "0";
    if (metricUserRole === "Todos") return users.length.toString();
    const roleKey = metricUserRole === "Coordenadores" ? "Coordinator" : metricUserRole === "Líderes" ? "Leader" : "Admin";
    return users.filter(u => u.profileType === roleKey).length.toString();
  }, [users, metricUserRole]);

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">{tabTitles[currentTab]}</h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Monitoramento e Gestão de Ativos Cloud</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={handleSeedData} variant="outline" className="border-accent/20 text-accent hover:bg-accent/10 gap-2 h-11 px-6">
            <Database className="w-4 h-4" /> Dados Demo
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
                <DialogDescription>Mensagem transmitida via WebSocket para toda a rede.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Título do Alerta</Label>
                  <Input 
                    value={msgTitle}
                    onChange={(e) => setMsgTitle(e.target.value)}
                    className="bg-secondary/50 border-white/5"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Mensagem</Label>
                  <Textarea 
                    value={msgContent}
                    onChange={(e) => setMsgContent(e.target.value)}
                    className="bg-secondary/50 border-white/5 min-h-[120px]"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setIsMsgOpen(false)} variant="ghost">Cancelar</Button>
                <Button onClick={() => setIsMsgOpen(false)} className="bg-primary">DISPARAR AGORA</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <MetricCard 
              title="Missões" 
              value={filteredMissionCount} 
              change="+12.5%" 
              color="text-accent" 
              icon={Activity} 
              description="Filtro reativo de operações"
            >
               <Select value={metricMissionStatus} onValueChange={setMetricMissionStatus}>
                <SelectTrigger className="w-[140px] h-8 text-[10px] font-bold bg-secondary/50 border-white/5 uppercase tracking-widest">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todas">Todas</SelectItem>
                  <SelectItem value="Concluída">Concluídas</SelectItem>
                  <SelectItem value="Em Andamento">Em Andamento</SelectItem>
                  <SelectItem value="Finalizada">Finalizadas</SelectItem>
                </SelectContent>
              </Select>
            </MetricCard>
            <MetricCard 
              title="Usuários" 
              value={filteredUserCount} 
              change="+5.2%" 
              color="text-primary" 
              icon={Users} 
              description="Filtro de cargos ativos"
            >
              <Select value={metricUserRole} onValueChange={setMetricUserRole}>
                <SelectTrigger className="w-[140px] h-8 text-[10px] font-bold bg-secondary/50 border-white/5 uppercase tracking-widest">
                  <SelectValue placeholder="Cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todos">Todos</SelectItem>
                  <SelectItem value="Coordenadores">Coordenadores</SelectItem>
                  <SelectItem value="Líderes">Líderes</SelectItem>
                </SelectContent>
              </Select>
            </MetricCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
             <Card className="bg-card border-none shadow-xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" /> Fluxo de Emissão (₵)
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
              <Button 
                variant={userFilter === "Todos" ? "default" : "secondary"}
                onClick={() => setUserFilter("Todos")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Todos
              </Button>
              <Button 
                variant={userFilter === "Admin" ? "default" : "secondary"}
                onClick={() => setUserFilter("Admin")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Administradores
              </Button>
              <Button 
                variant={userFilter === "Coordinator" ? "default" : "secondary"}
                onClick={() => setUserFilter("Coordinator")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Coordenadores
              </Button>
              <Button 
                variant={userFilter === "Leader" ? "default" : "secondary"}
                onClick={() => setUserFilter("Leader")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Líderes
              </Button>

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
                    <div className="space-y-2">
                      <Label>Nome Completo</Label>
                      <Input className="bg-secondary/50 border-white/5" placeholder="Ex: João Silva" />
                    </div>
                    <div className="space-y-2">
                      <Label>Email Corporativo</Label>
                      <Input className="bg-secondary/50 border-white/5" placeholder="joao@connecta.com" />
                    </div>
                    <div className="space-y-2">
                      <Label>Cargo</Label>
                      <Select>
                        <SelectTrigger className="bg-secondary/50 border-white/5">
                          <SelectValue placeholder="Selecione o cargo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Admin">Administrador</SelectItem>
                          <SelectItem value="Coordinator">Coordenador</SelectItem>
                          <SelectItem value="Leader">Líder</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsUserOpen(false)}>Cancelar</Button>
                    <Button onClick={() => setIsUserOpen(false)} className="bg-primary">Cadastrar</Button>
                  </DialogFooter>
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
                    <TableHead>Email</TableHead>
                    <TableHead>Cargo</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right px-6">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsersTable?.map((u) => (
                    <TableRow key={u.id} className="border-white/5">
                      <TableCellUI className="text-white font-bold">{u.fullName}</TableCellUI>
                      <TableCellUI className="text-muted-foreground">{u.email}</TableCellUI>
                      <TableCellUI><Badge variant="outline" className="text-primary border-primary/20 uppercase text-[10px]">{roleLabels[u.profileType] || u.profileType}</Badge></TableCellUI>
                      <TableCellUI>
                        <Badge className="bg-green-500/10 text-green-500 gap-1 border-green-500/20">
                          <CheckCircle2 className="w-3 h-3" /> Ativado
                        </Badge>
                      </TableCellUI>
                      <TableCellUI className="text-right px-6">
                        <div className="flex items-center justify-end gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-white">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="bg-card border-white/10 text-white">
                              <DropdownMenuLabel>Opções do Usuário</DropdownMenuLabel>
                              <DropdownMenuSeparator className="bg-white/5" />
                              <DropdownMenuItem 
                                className="gap-2 cursor-pointer" 
                                onSelect={(e) => {
                                  e.preventDefault();
                                  openEditDialog(u);
                                }}
                              >
                                <Edit3 className="w-4 h-4" /> Editar Perfil
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2 cursor-pointer" 
                                onSelect={(e) => {
                                  e.preventDefault();
                                  openRoleDialog(u);
                                }}
                              >
                                <ShieldAlert className="w-4 h-4" /> Alterar Cargo
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => handleDeleteUser(u.id, u.fullName, u.profileType)} 
                            className="h-8 w-8 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCellUI>
                    </TableRow>
                  ))}
                  {filteredUsersTable.length === 0 && (
                    <TableRow>
                      <TableCellUI colSpan={5} className="text-center py-10 text-muted-foreground italic">
                        Nenhum usuário encontrado com este filtro.
                      </TableCellUI>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="missions" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white">Gestão de Missões</h2>
            
            <div className="flex flex-wrap gap-2">
              <Button 
                variant={missionFilter === "Todas" ? "default" : "secondary"}
                onClick={() => setMissionFilter("Todas")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Todas
              </Button>
              <Button 
                variant={missionFilter === "Concluída" ? "default" : "secondary"}
                onClick={() => setMissionFilter("Concluída")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Concluídas
              </Button>
              <Button 
                variant={missionFilter === "Em Andamento" ? "default" : "secondary"}
                onClick={() => setMissionFilter("Em Andamento")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Em Andamento
              </Button>
              <Button 
                variant={missionFilter === "Finalizada" ? "default" : "secondary"}
                onClick={() => setMissionFilter("Finalizada")}
                size="sm"
                className="h-8 text-[10px] font-black uppercase tracking-widest"
              >
                Finalizadas
              </Button>
              
              <Dialog open={isMissionOpen} onOpenChange={setIsMissionOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-8 text-[10px] font-black uppercase tracking-widest">
                    <Plus className="w-4 h-4" /> Lançar Nova Missão
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Nova Missão Estratégica</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Título</Label>
                      <Input 
                        value={newMission.title} 
                        onChange={(e) => setNewMission({...newMission, title: e.target.value})}
                        className="bg-secondary/50 border-white/5" 
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Urgência</Label>
                        <Select 
                          value={newMission.urgency} 
                          onValueChange={(v) => setNewMission({...newMission, urgency: v})}
                        >
                          <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Crítica">🔴 Crítica</SelectItem>
                            <SelectItem value="Média">🟡 Média</SelectItem>
                            <SelectItem value="Normal">🟢 Normal</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Recompensa (₵)</Label>
                        <Input 
                          type="number" 
                          value={newMission.reward} 
                          onChange={(e) => setNewMission({...newMission, reward: parseInt(e.target.value)})}
                          className="bg-secondary/50 border-white/5" 
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Descrição</Label>
                      <Textarea 
                        value={newMission.description} 
                        onChange={(e) => setNewMission({...newMission, description: e.target.value})}
                        className="bg-secondary/50 border-white/5" 
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsMissionOpen(false)}>Cancelar</Button>
                    <Button onClick={handleCreateMission} className="bg-primary">Publicar na Nuvem</Button>
                  </DialogFooter>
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
                    <TableHead>Título</TableHead>
                    <TableHead>Urgência</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Recompensa</TableHead>
                    <TableHead className="text-right px-6">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMissionsTable.map((m) => (
                    <TableRow key={m.id} className="border-white/5">
                      <TableCellUI className="text-white font-bold">{m.title}</TableCellUI>
                      <TableCellUI>
                        <Badge className={m.urgency === "Crítica" ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500"}>
                          {m.urgency === "Crítica" ? "🔴 Crítica" : m.urgency === "Média" ? "🟡 Média" : "🟢 Normal"}
                        </Badge>
                      </TableCellUI>
                      <TableCellUI>
                        <Badge variant="outline" className="border-white/10 text-[10px] uppercase font-bold">
                          {m.status}
                        </Badge>
                      </TableCellUI>
                      <TableCellUI className="text-accent font-black">₵ {m.reward}</TableCellUI>
                      <TableCellUI className="text-right px-6">
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteMission(m.id)} className="text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCellUI>
                    </TableRow>
                  ))}
                  {filteredMissionsTable.length === 0 && (
                    <TableRow>
                      <TableCellUI colSpan={5} className="text-center py-10 text-muted-foreground italic">
                        Nenhuma missão encontrada com este filtro.
                      </TableCellUI>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </Card>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-2xl font-headline text-white">Gestão de Recompensas</h2>
            <div className="flex gap-2">
              <Dialog open={isRewardOpen} onOpenChange={setIsRewardOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary hover:bg-primary/90 text-white gap-2 h-11 shadow-lg">
                    <Plus className="w-4 h-4" /> Novo Item
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Adicionar Recompensa</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Nome do Item</Label>
                      <Input className="bg-secondary/50 border-white/5" />
                    </div>
                    <div className="space-y-2">
                      <Label>Preço (₵)</Label>
                      <Input type="number" className="bg-secondary/50 border-white/5" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsRewardOpen(false)}>Cancelar</Button>
                    <Button onClick={() => setIsRewardOpen(false)} className="bg-primary">Salvar</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={isBonusOpen} onOpenChange={setIsBonusOpen}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-accent text-accent hover:bg-accent/10 gap-2 h-11">
                    <Coins className="w-4 h-4" /> Bonificar Equipe
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-white/10 text-white">
                  <DialogHeader>
                    <DialogTitle>Distribuição de Bônus</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Valor do Bônus (₵)</Label>
                      <Input type="number" className="bg-secondary/50 border-white/5" />
                    </div>
                    <div className="space-y-2">
                      <Label>Público Alvo</Label>
                      <Select>
                        <SelectTrigger className="bg-secondary/50 border-white/5"><SelectValue placeholder="Selecione" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Todos os Líderes</SelectItem>
                          <SelectItem value="top">Top 3 do Ranking</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsBonusOpen(false)}>Cancelar</Button>
                    <Button onClick={() => setIsBonusOpen(false)} className="bg-primary">Emitir Moedas</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </div>
          <Card className="bg-card border-none p-12 text-center text-muted-foreground italic">
            Visualize e gerencie aqui os itens da loja de prêmios.
          </Card>
        </TabsContent>
      </Tabs>

      {/* Diálogos de Gestão (Fora da Tabela para evitar bloqueio de foco) */}
      <Dialog open={isEditUserOpen} onOpenChange={(open) => {
        setIsEditUserOpen(open);
        if(!open) setSelectedUser(null);
      }}>
        <DialogContent className="bg-card border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Editar Perfil do Usuário</DialogTitle>
            <DialogDescription>Atualize os dados básicos do membro.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Nome Completo</Label>
              <Input 
                value={editUserData.fullName}
                onChange={(e) => setEditUserData({...editUserData, fullName: e.target.value})}
                className="bg-secondary/50 border-white/5"
              />
            </div>
            <div className="space-y-2">
              <Label>E-mail Corporativo</Label>
              <Input 
                value={editUserData.email}
                onChange={(e) => setEditUserData({...editUserData, email: e.target.value})}
                className="bg-secondary/50 border-white/5"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" type="button" onClick={() => setIsEditUserOpen(false)}>Cancelar</Button>
            <Button onClick={handleUpdateUser} className="bg-primary">Salvar Alterações</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isChangeRoleOpen} onOpenChange={(open) => {
        setIsChangeRoleOpen(open);
        if(!open) setSelectedUser(null);
      }}>
        <DialogContent className="bg-card border-white/10 text-white">
          <DialogHeader>
            <DialogTitle>Alterar Nível de Acesso</DialogTitle>
            <DialogDescription>Defina o novo cargo do usuário no sistema.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {selectedUser && (
              <div className="bg-secondary/30 p-4 rounded-xl border border-white/5 mb-4">
                <div className="text-[10px] font-black uppercase text-muted-foreground opacity-60">Usuário Selecionado</div>
                <div className="text-white font-bold">{selectedUser.fullName}</div>
                <div className="text-[10px] text-primary uppercase font-bold">{roleLabels[selectedUser.profileType]}</div>
              </div>
            )}
            <div className="space-y-2">
              <Label>Novo Cargo</Label>
              <Select value={newRole} onValueChange={setNewRole}>
                <SelectTrigger className="bg-secondary/50 border-white/5">
                  <SelectValue placeholder="Selecione o cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Admin">Administrador</SelectItem>
                  <SelectItem value="Coordinator">Coordenador</SelectItem>
                  <SelectItem value="Leader">Líder</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" type="button" onClick={() => setIsChangeRoleOpen(false)}>Cancelar</Button>
            <Button onClick={handleChangeUserRole} className="bg-primary">Confirmar Transição</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MetricCard({ title, value, change, color, icon: Icon, description, children }: any) {
  return (
    <Card className="bg-card border-none shadow-2xl relative overflow-hidden group">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-xs font-black text-muted-foreground uppercase tracking-widest">{title}</CardTitle>
          <CardDescription className="text-[10px]">{description}</CardDescription>
        </div>
        <div className="flex items-center gap-3">
          {children}
          <div className={`p-3 rounded-2xl bg-secondary/50 ${color}`}><Icon className="h-6 w-6" /></div>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="text-4xl font-black text-white">{value}</div>
        <div className="flex items-center gap-2 mt-4">
          <Badge className="bg-green-500/20 text-green-500 text-[10px]">{change}</Badge>
        </div>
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
