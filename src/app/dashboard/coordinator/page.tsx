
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
    <div className="flex items-center gap-1 text-[9px] font-black uppercase tracking-widest text-muted-foreground mt-1">
      <Clock className="w-3 h-3" /> 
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
    { name: "Líderes", value: leaders?.length?.toString() || "7", icon: Users, iconColor: "text-blue-400" },
    { name: "Missões em Curso", value: (totalCount - completedCount || 8).toString(), icon: Activity, iconColor: "text-orange-400" },
    { name: "Meta Semanal", value: metaValue !== "0%" ? metaValue : "64%", icon: Target, iconColor: "text-emerald-400", description: "Missões realizadas" },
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
    <div className="p-4 md:p-6 space-y-6 animate-in fade-in duration-500">
      <div className="border-b border-white/5 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-headline text-white tracking-tight">Painel <span className="text-primary">Tático</span></h1>
          <p className="text-muted-foreground text-[9px] uppercase tracking-widest font-bold opacity-60">Gestão de Equipe e Performance</p>
        </div>
        {profile?.team && (
          <Badge variant="secondary" className="bg-primary text-primary-foreground border-primary/20 h-8 px-4 rounded-lg font-black uppercase tracking-widest text-[9px] gap-2 shadow-md">
            <Briefcase className="w-3.5 h-3.5" /> {profile.team}
          </Badge>
        )}
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="bi" className="space-y-6 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metrics.map((metric) => (
              <Card key={metric.name} className="bg-card border-none shadow-lg group hover:scale-[1.01] transition-transform border-b-2 border-accent h-[110px] flex flex-col justify-center p-5">
                <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 p-0 mb-1">
                  <div className="flex flex-col">
                    <CardTitle className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">{metric.name}</CardTitle>
                    {metric.description && <span className="text-[8px] text-accent font-bold uppercase mt-0.5">{metric.description}</span>}
                  </div>
                  <div className={`p-2 rounded-lg bg-secondary/50 ${metric.iconColor}`}>
                    <metric.icon className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="text-2xl font-black text-white">{metric.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="bg-card border-none border-l-4 border-primary shadow-xl">
            <CardHeader className="py-4 px-6">
              <CardTitle className="text-lg font-headline">Desempenho da Equipe: {profile?.team || "Operacional"}</CardTitle>
              <CardDescription className="text-xs">Eficiência em tempo real dos líderes ativos.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 py-2 px-6 pb-6">
              {simulatedLeaders.map((leader) => (
                <div key={leader.id} className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center text-[10px] font-bold ring-1 ring-accent/20 text-accent">
                        {leader.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <span className="text-xs text-white font-medium">{leader.name}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground font-black">LVL {10 + (parseInt(leader.id.replace('s','')) * 2)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={leader.progress} className="h-2 flex-1" indicatorClassName="bg-accent" />
                    <span className={`text-[10px] font-bold text-accent min-w-[30px] text-right`}>{leader.progress}%</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <div className="flex flex-col">
              <h2 className="text-xl font-headline text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-400" /> Minha Equipe
              </h2>
              <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-0.5">{profile?.team || "Liderança Tática"}</p>
            </div>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input 
                placeholder="Pesquisar líder ou e-mail..." 
                className="bg-card border-white/5 pl-9 h-9 text-xs focus:ring-accent"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredLeaders.map((leader) => (
              <Card key={leader.id} className="bg-card border-none p-4 hover:border-accent/30 transition-all border border-transparent shadow-lg">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1">
                    <Avatar className="h-11 w-11 rounded-xl ring-2 ring-accent/20">
                      <AvatarFallback className="bg-accent/10 text-accent font-bold text-sm">
                         {leader.name.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-0.5">
                      <h4 className="text-white font-bold text-sm">{leader.name}</h4>
                      <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">lider.{leader.id}@connecta.com</p>
                      <div className="flex gap-1.5 mt-1">
                        <Badge className={`${leader.status === 'ATIVO' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'} border-none text-[8px] px-1.5 h-4 font-black uppercase tracking-widest`}>
                          {leader.status}
                        </Badge>
                        <Badge variant="secondary" className="bg-accent/10 text-accent border-none text-[8px] px-1.5 h-4 font-black uppercase tracking-widest">
                          LVL {10 + (parseInt(leader.id.replace('s','')) * 2)}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 md:px-6 md:border-l border-white/5 flex-1 justify-between md:justify-start">
                    <div>
                      <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">Missões</div>
                      <div className="text-white font-black text-sm">{leader.missionsDone} <span className="text-muted-foreground text-[10px] font-normal">/ {leader.totalMissions}</span></div>
                      <div className="text-[9px] text-accent font-bold mt-0.5">
                        {Math.round((leader.missionsDone / leader.totalMissions) * 100)}% Concluídas
                      </div>
                    </div>
                    
                    <div className="flex-1 max-w-[120px]">
                      <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Status de Performance</div>
                      <div className="flex items-center gap-2">
                        <Progress value={leader.progress} className="h-1.5" indicatorClassName="bg-accent" />
                        <span className="text-[10px] font-black text-accent">{leader.progress}%</span>
                      </div>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 font-black h-9 px-4 rounded-lg uppercase tracking-widest text-[9px] w-full md:w-auto">
                        <UserCircle className="w-3.5 h-3.5" /> Orientar
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-white/10 text-white sm:max-w-[400px]">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-accent/10 text-accent font-bold text-xs">{leader.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="text-left">
                            <div className="text-md font-headline">{leader.name}</div>
                            <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Líder de Equipe</div>
                          </div>
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-3">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-secondary/50 p-3 rounded-lg border border-accent/10 text-center">
                            <div className="text-[8px] uppercase font-black text-muted-foreground mb-0.5">Status</div>
                            <div className={`text-lg font-black ${leader.status === 'ATIVO' ? 'text-green-500' : 'text-red-500'}`}>{leader.status}</div>
                          </div>
                          <div className="bg-secondary/50 p-3 rounded-lg border border-primary/10 text-center">
                            <div className="text-[8px] uppercase font-black text-muted-foreground mb-0.5">Eficiência</div>
                            <div className="text-lg font-black text-white">{Math.round((leader.missionsDone / leader.totalMissions) * 100)}%</div>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[9px] font-black uppercase tracking-widest text-muted-foreground">Orientações Táticas</label>
                          <Textarea 
                            placeholder="Digite as diretrizes operacionais..." 
                            className="bg-secondary border-white/5 min-h-[80px] text-xs focus:ring-accent"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                          />
                        </div>
                      </div>
                      <DialogFooter>
                        <Button 
                          onClick={() => handleSendMessage(leader.name)}
                          className="w-full bg-accent text-accent-foreground font-black h-11 rounded-lg gap-2 shadow-lg text-xs"
                        >
                          <Send className="w-3.5 h-3.5" /> ENVIAR DIRETRIZ
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="missions" className="space-y-6 m-0 outline-none">
          <div className="space-y-3">
            <h2 className="text-lg font-headline text-white flex items-center gap-2">
              <Inbox className="w-5 h-5 text-accent" /> Missões Estratégicas
            </h2>
            <div className="grid grid-cols-1 gap-3">
              {missionsFromAdmin.map(m => (
                <Card key={m.id} className="bg-secondary/20 border-white/5 overflow-hidden group border-r-4 border-primary">
                  <div className={`h-1 w-full ${m.urgency.includes("1h") ? 'bg-red-500' : m.urgency.includes("3h") ? 'bg-yellow-500' : 'bg-green-500'}`} />
                  <CardContent className="p-4 flex flex-col md:flex-row justify-between items-start gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="border-accent/50 text-accent font-mono text-[8px] h-4">ADMIN_CMD</Badge>
                        <h3 className="text-md font-bold text-white">{m.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground leading-relaxed">{m.desc}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 items-center">
                         <div className="flex items-center gap-1 text-[8px] font-black text-muted-foreground uppercase tracking-widest">
                            <Calendar className="w-3 h-3 text-blue-400" /> {format(new Date(m.createdAt), "dd/MM HH:mm", { locale: ptBR })}
                         </div>
                         <div className="flex items-center gap-1 text-[8px] font-black text-muted-foreground uppercase tracking-widest">
                            <Clock className="w-3 h-3 text-accent" /> {m.urgency}
                         </div>
                         <MissionTimer createdAt={m.createdAt} urgency={m.urgency} />
                      </div>
                    </div>
                    <Button className="bg-primary text-primary-foreground text-[9px] font-black uppercase tracking-widest px-4 h-9 border-b-2 border-accent w-full md:w-auto">
                      Confirmar
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-6 m-0 outline-none">
          <div className="space-y-3">
            <h2 className="text-xl font-headline text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" /> Ranking de Equipe
            </h2>
            <Card className="bg-card border-none overflow-hidden">
              <div className="p-3 space-y-2">
                {[
                  { pos: 1, name: "Ana Beatriz", score: 4500 },
                  { pos: 2, name: "Você", score: 4200, current: true },
                  { pos: 3, name: "Carlos Eduardo", score: 3800 },
                ].map((l) => (
                  <div key={l.pos} className={`flex items-center justify-between p-3 rounded-lg ${l.current ? 'bg-primary/20 border-2 border-accent' : 'bg-secondary/20 border border-white/5'}`}>
                    <div className="flex items-center gap-3">
                      <span className={`text-lg font-black ${l.current ? 'text-accent' : 'text-white/20'}`}>#{l.pos}</span>
                      <span className="text-xs text-white font-bold">{l.name}</span>
                    </div>
                    <span className="text-accent font-black text-xs">{l.score} pts</span>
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
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Sincronizando Painel Tático...</div>}>
      <CoordinatorDashboardContent />
    </Suspense>
  );
}
