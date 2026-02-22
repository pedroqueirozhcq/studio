
"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Users, Target, Activity, Clock, Trophy, ClipboardList, Star, Inbox, Send, UserCircle, Calendar, Briefcase, Search, CheckCircle2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { format, addHours, differenceInMinutes, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useUser, useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, where, doc } from "firebase/firestore";

function MissionTimer({ createdAt, urgency }: { createdAt: string; urgency: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    const updateTimer = () => {
      const hoursToAdd = parseInt(urgency.split("h")[0]);
      const deadline = addHours(new Date(createdAt), hoursToAdd);
      const now = new Date();
      
      if (isAfter(now, deadline)) {
        setTimeLeft("ATRASADA");
        return;
      }

      const diff = differenceInMinutes(deadline, now);
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      setTimeLeft(`${h}h ${m}m restantes`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [createdAt, urgency]);

  return (
    <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-muted-foreground mt-2">
      <Clock className="w-3.5 h-3.5" /> 
      Prazo: <span className={timeLeft === "ATRASADA" ? "text-red-500" : "text-accent ml-1"}>{timeLeft}</span>
    </div>
  );
}

function CoordinatorDashboardContent() {
  const db = useFirestore();
  const { user } = useUser();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "bi";
  const [message, setMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "userProfiles", user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const teamLeadersQuery = useMemoFirebase(() => {
    if (!db || !profile?.team) return null;
    return query(
      collection(db, "userProfiles"), 
      where("team", "==", profile.team),
      where("profileType", "==", "Leader")
    );
  }, [db, profile?.team]);

  const allMissionsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, "missions"), where("assignedLeaderId", "==", "global"));
  }, [db, user]);

  const { data: leaders, isLoading: leadersLoading } = useCollection(teamLeadersQuery);
  const { data: missionsData } = useCollection(allMissionsQuery);

  const completedCount = useMemo(() => {
    if (!missionsData) return 0;
    return missionsData.filter(m => m.status === "Concluída" || m.status === "Finalizada").length;
  }, [missionsData]);

  const totalCount = useMemo(() => {
    if (!missionsData) return 0;
    return missionsData.length;
  }, [missionsData]);

  const metaValue = useMemo(() => {
    if (totalCount === 0) return "0%";
    return `${Math.round((completedCount / totalCount) * 100)}%`;
  }, [completedCount, totalCount]);

  const metrics = [
    { name: "Líderes", value: leaders?.length?.toString() || "0", icon: Users, iconColor: "text-blue-400" },
    { name: "Missões em Curso", value: (totalCount - completedCount).toString(), icon: Activity, iconColor: "text-orange-400" },
    { name: "Meta Semanal", value: metaValue, icon: Target, iconColor: "text-emerald-400", description: "Missões realizadas" },
    { name: "Média Resposta", value: "23m 39s", icon: Clock, iconColor: "text-accent" },
  ];

  const simulatedLeaders = [
    { id: "s1", name: "Ricardo Silva", progress: 42, status: "ATIVO", missionsDone: 15, totalMissions: 20 },
    { id: "s2", name: "Juliana Mendes", progress: 58, status: "ATIVO", missionsDone: 22, totalMissions: 25 },
    { id: "s3", name: "Marcos Vinícius", progress: 35, status: "ATIVO", missionsDone: 10, totalMissions: 18 },
    { id: "s4", name: "Ana Paula", progress: 67, status: "ATIVO", missionsDone: 30, totalMissions: 35 },
    { id: "s5", name: "Felipe Torres", progress: 72, status: "AUSENTE", missionsDone: 18, totalMissions: 20 },
    { id: "s6", name: "Beatriz Lemos", progress: 88, status: "ATIVO", missionsDone: 45, totalMissions: 50 },
    { id: "s7", name: "Gustavo Henrique", progress: 95, status: "ATIVO", missionsDone: 58, totalMissions: 60 },
  ];

  const filteredLeaders = useMemo(() => {
    return simulatedLeaders.filter(l => 
      l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      `lider.${l.id}@connecta.com`.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const missionsFromAdmin = [
    { id: "ADM-99", title: "Implementação LGPD Setor 01", urgency: "1h - Urgente", status: "Pendente", desc: "Necessário alinhar com o jurídico as novas cláusulas de proteção de dados.", createdAt: new Date().toISOString() },
    { id: "ADM-102", title: "Otimização de Custos Q3", urgency: "3h - Importante", status: "Andamento", desc: "Análise de fornecedores de infraestrutura cloud para redução de 15%.", createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: "ADM-105", title: "Revisão de UI Dashboard", urgency: "5h - Pouco Urgente", status: "Pendente", desc: "Ajustar espaçamentos e fontes conforme novo guia de marca.", createdAt: new Date(Date.now() - 7200000).toISOString() },
  ];

  const handleSendMessage = (leaderName: string) => {
    if (!message) return;
    toast({
      title: `Mensagem para ${leaderName}`,
      description: "Mensagem enviada via canal direto corporativo.",
    });
    setMessage("");
  };

  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="border-b border-white/5 pb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">Painel <span className="text-primary">Tático</span></h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">Gestão de Equipe e Performance</p>
        </div>
        {profile?.team && (
          <Badge variant="secondary" className="bg-primary text-primary-foreground border-primary/20 h-10 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] gap-2 shadow-lg">
            <Briefcase className="w-4 h-4" /> {profile.team}
          </Badge>
        )}
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-8 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {metrics.map((metric) => (
              <Card key={metric.name} className="bg-card border-none shadow-xl group hover:scale-[1.01] transition-transform border-b-2 border-accent h-[140px] flex flex-col justify-center p-6">
                <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 p-0 mb-2">
                  <div className="flex flex-col">
                    <CardTitle className="text-sm font-black text-muted-foreground uppercase tracking-widest">{metric.name}</CardTitle>
                    {metric.description && <span className="text-[10px] text-accent font-bold uppercase mt-1">{metric.description}</span>}
                  </div>
                  <div className={`p-3 rounded-xl bg-secondary/50 ${metric.iconColor}`}>
                    <metric.icon className="h-6 w-6" />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="text-4xl font-black text-white">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-6 mt-8">
            <Card className="bg-card border-none border-l-4 border-primary shadow-2xl">
              <CardHeader>
                <CardTitle className="text-xl font-headline">Desempenho da Equipe: {profile?.team || "Operacional"}</CardTitle>
                <CardDescription>Visualização de eficiência por líder ativo sob sua gestão direta.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {simulatedLeaders.map((leader) => (
                  <div key={leader.id} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center text-xs font-bold ring-1 ring-accent/20 text-accent">
                          {leader.name.split(' ').map((n: string) => n[0]).join('')}
                        </div>
                        <span className="text-sm text-white font-medium">{leader.name}</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-black">LVL {10 + (parseInt(leader.id.replace('s','')) * 2)}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <Progress value={leader.progress} className="h-3 flex-1" indicatorClassName="bg-accent" />
                      <span className={`text-xs font-bold text-accent`}>{leader.progress}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="team" className="space-y-6 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex flex-col">
              <h2 className="text-2xl font-headline text-white flex items-center gap-2">
                <Users className="w-6 h-6 text-blue-400" /> Minha Equipe
              </h2>
              <p className="text-xs text-primary font-bold uppercase tracking-widest mt-1">{profile?.team || "Carregando..."}</p>
            </div>
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Filtrar por nome ou e-mail..." 
                className="bg-card border-white/5 pl-10 focus:ring-accent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredLeaders.map((leader) => (
              <Card key={leader.id} className="bg-card border-none p-6 hover:border-accent/30 transition-all border border-transparent shadow-xl">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex items-center gap-5 flex-1">
                    <Avatar className="h-14 w-14 rounded-2xl ring-2 ring-accent/20">
                      <AvatarFallback className="bg-accent/10 text-accent font-bold text-lg">
                         {leader.name.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <h4 className="text-white font-bold text-lg">{leader.name}</h4>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">lider.{leader.id}@connecta.com</p>
                      <div className="flex gap-2 mt-2">
                        <Badge className={`${leader.status === 'ATIVO' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'} border-none text-[9px] font-black uppercase tracking-widest`}>
                          <CheckCircle2 className="w-3 h-3 mr-1" /> {leader.status}
                        </Badge>
                        <Badge variant="secondary" className="bg-accent/10 text-accent border-none text-[9px] font-black uppercase tracking-widest">
                          LVL {10 + (parseInt(leader.id.replace('s','')) * 2)}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-8 md:px-8 border-l border-white/5 flex-1 justify-center md:justify-start">
                    <div className="text-center md:text-left">
                      <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Missões</div>
                      <div className="text-white font-black text-lg">{leader.missionsDone} <span className="text-muted-foreground text-xs font-normal">/ {leader.totalMissions}</span></div>
                      <div className="text-[10px] text-accent font-bold mt-1">
                        {Math.round((leader.missionsDone / leader.totalMissions) * 100)}% Concluídas
                      </div>
                    </div>
                    
                    <div className="text-center md:text-left">
                      <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-1">Performance</div>
                      <div className="text-accent font-black text-lg">₵ {(2500 + (leader.progress * 10)).toLocaleString()}</div>
                      <div className="w-24 h-1.5 bg-secondary rounded-full mt-2">
                        <div className="h-full bg-accent rounded-full" style={{ width: `${leader.progress}%` }} />
                      </div>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 font-black h-12 px-6 rounded-xl uppercase tracking-widest text-[10px]">
                        <UserCircle className="w-4 h-4 text-primary" /> Perfil & Mensagem
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-white/10 text-white sm:max-w-[425px]">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-accent/10 text-accent font-bold">{leader.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="text-left">
                            <div className="text-lg font-headline">{leader.name}</div>
                            <div className="text-xs text-muted-foreground font-bold uppercase tracking-widest">Líder Operacional</div>
                          </div>
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-6 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-secondary/50 p-4 rounded-xl border border-accent/10 text-center">
                            <div className="text-[9px] uppercase font-black text-muted-foreground mb-1">Status</div>
                            <div className={`text-xl font-black ${leader.status === 'ATIVO' ? 'text-green-500' : 'text-red-500'}`}>{leader.status}</div>
                          </div>
                          <div className="bg-secondary/50 p-4 rounded-xl border border-primary/10 text-center">
                            <div className="text-[9px] uppercase font-black text-muted-foreground mb-1">Eficiência</div>
                            <div className="text-xl font-black text-white">{Math.round((leader.missionsDone / leader.totalMissions) * 100)}%</div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Mensagem Direta de Orientação</label>
                          <Textarea 
                            placeholder="Digite aqui as diretrizes para o líder..." 
                            className="bg-secondary border-white/5 min-h-[100px] focus:ring-accent"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button 
                          onClick={() => handleSendMessage(leader.name)}
                          className="w-full bg-accent text-accent-foreground font-black h-12 rounded-xl gap-2 shadow-lg"
                        >
                          <Send className="w-4 h-4" /> DISPARAR ORIENTAÇÃO
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="missions" className="space-y-8 m-0 outline-none">
          <div className="space-y-4">
            <h2 className="text-xl font-headline text-white flex items-center gap-2">
              <Inbox className="w-5 h-5 text-accent" /> Missões Recebidas (Estratégico)
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {missionsFromAdmin.map(m => (
                <Card key={m.id} className="bg-secondary/20 border-white/5 overflow-hidden group border-r-4 border-primary">
                  <div className={`h-1 w-full ${m.urgency.includes("1h") ? 'bg-red-500' : m.urgency.includes("3h") ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <CardContent className="p-6 flex flex-col md:flex-row justify-between items-start gap-6">
                    <div className="space-y-3 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-accent/50 text-accent font-mono text-[10px]">ADMIN_CMD</Badge>
                        <h3 className="text-lg font-bold text-white">{m.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{m.desc}</p>
                      <div className="flex flex-wrap gap-x-6 gap-y-2 items-center">
                         <div className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                            <Calendar className="w-3.5 h-3.5 text-blue-400" /> Emitida em: <span className="text-white ml-1">{format(new Date(m.createdAt), "dd/MM HH:mm", { locale: ptBR })}</span>
                         </div>
                         <div className="flex items-center gap-1.5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                            <Clock className="w-3.5 h-3.5 text-accent" /> Urgência: <span className="text-white ml-1">{m.urgency}</span>
                         </div>
                         <MissionTimer createdAt={m.createdAt} urgency={m.urgency} />
                      </div>
                    </div>
                    <Button className="bg-primary text-primary-foreground text-xs font-black uppercase tracking-widest px-6 h-11 border-b-2 border-accent">
                      Confirmar Leitura
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <div className="space-y-4">
            <h2 className="text-2xl font-headline text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-yellow-500" /> Ranking de Coordenadores
            </h2>
            <Card className="bg-card border-none overflow-hidden">
              <div className="p-4 space-y-3">
                {[
                  { pos: 1, name: "Ana Beatriz", score: 4500 },
                  { pos: 2, name: "Você", score: 4200, current: true },
                  { pos: 3, name: "Carlos Eduardo", score: 3800 },
                ].map((l) => (
                  <div key={l.pos} className={`flex items-center justify-between p-4 rounded-xl ${l.current ? 'bg-primary/20 border-2 border-accent' : 'bg-secondary/20 border border-white/5'}`}>
                    <div className="flex items-center gap-4">
                      <span className={`text-xl font-black ${l.current ? 'text-accent' : 'text-white/20'}`}>#{l.pos}</span>
                      <span className="text-white font-bold">{l.name}</span>
                    </div>
                    <span className="text-accent font-black">{l.score} pts</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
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
