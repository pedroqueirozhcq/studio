
"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Target, 
  Activity, 
  Clock, 
  Trophy, 
  Star, 
  Inbox, 
  Send, 
  Briefcase, 
  Search, 
  CheckCircle2, 
  MessageSquare,
  Filter,
  Check
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { addHours, differenceInMinutes, isAfter } from "date-fns";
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

function StarRating({ rating, onRate }: { rating: number, onRate: (n: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          onClick={() => onRate(n)}
          className="transition-all hover:scale-125 focus:outline-none"
        >
          <Star 
            className={`w-4 h-4 ${n <= rating ? "text-accent fill-accent" : "text-muted-foreground opacity-30"}`} 
          />
        </button>
      ))}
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
  const [deliverySearch, setDeliverySearch] = useState("");
  const [participantSearch, setParticipantSearch] = useState("");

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

  const { data: leaders } = useCollection(teamLeadersQuery);

  const metrics = [
    { name: "Líderes", value: leaders?.length?.toString() || "7", icon: Users, iconColor: "text-blue-400" },
    { name: "Missões em Curso", value: "8", icon: Activity, iconColor: "text-orange-400" },
    { name: "Meta Semanal", value: "64%", icon: Target, iconColor: "text-emerald-400", description: "Missões realizadas" },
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
      l.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // Entregas simuladas para avaliação
  const [teamDeliveries, setTeamDeliveries] = useState([
    { id: "DEL-01", leaderName: "Ricardo Silva", missionTitle: "Auditoria Setor A", createdAt: new Date(Date.now() - 3600000).toISOString(), rating: 0, status: "Pendente" },
    { id: "DEL-02", leaderName: "Juliana Mendes", missionTitle: "Otimização Cloud", createdAt: new Date(Date.now() - 7200000).toISOString(), rating: 0, status: "Pendente" },
    { id: "DEL-03", leaderName: "Marcos Vinícius", missionTitle: "Treinamento LGPD", createdAt: new Date(Date.now() - 10800000).toISOString(), rating: 0, status: "Pendente" },
    { id: "DEL-04", leaderName: "Ana Paula", missionTitle: "Sincronização Backup", createdAt: new Date(Date.now() - 14400000).toISOString(), rating: 4, status: "Avaliada" },
  ]);

  const filteredDeliveries = useMemo(() => {
    return teamDeliveries.filter(d => 
      d.missionTitle.toLowerCase().includes(deliverySearch.toLowerCase()) &&
      d.leaderName.toLowerCase().includes(participantSearch.toLowerCase())
    );
  }, [deliverySearch, participantSearch, teamDeliveries]);

  const handleRate = (id: string, rate: number) => {
    setTeamDeliveries(prev => prev.map(d => d.id === id ? { ...d, rating: rate } : d));
  };

  const handleSendEvaluation = (id: string) => {
    const delivery = teamDeliveries.find(d => d.id === id);
    if (!delivery || delivery.rating === 0) {
      toast({ variant: "destructive", title: "Erro na Avaliação", description: "Selecione uma nota em estrelas antes de enviar." });
      return;
    }
    setTeamDeliveries(prev => prev.map(d => d.id === id ? { ...d, status: "Avaliada" } : d));
    toast({ title: "Missão Avaliada", description: `A nota de ${delivery.leaderName} foi registrada no sistema.` });
  };

  const handleSendMessage = (leaderName: string) => {
    if (!message) return;
    toast({
      title: `Mensagem enviada para ${leaderName}`,
      description: "As diretrizes foram transmitidas via Chat Tático.",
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
        <TabsContent value="bi" className="space-y-4 m-0 outline-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {metrics.map((metric) => (
              <Card key={metric.name} className="bg-card border-none shadow-lg border-b-2 border-accent min-h-[120px] flex flex-col justify-center p-6">
                <CardHeader className="flex flex-row items-center justify-between pb-1 space-y-0 p-0 mb-2">
                  <div className="flex flex-col">
                    <CardTitle className="text-[11px] font-black text-muted-foreground uppercase tracking-widest">{metric.name}</CardTitle>
                    {metric.description && <span className="text-[8px] text-accent font-bold uppercase mt-0.5">{metric.description}</span>}
                  </div>
                  <div className={`p-2.5 rounded-lg bg-secondary/50 ${metric.iconColor}`}>
                    <metric.icon className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="text-3xl font-black text-white">{metric.value}</div>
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
                      <div className="w-6 h-6 rounded-lg bg-accent/10 flex items-center justify-center text-[9px] font-bold ring-1 ring-accent/20 text-accent">
                        {leader.name.split(' ').map((n: string) => n[0]).join('')}
                      </div>
                      <span className="text-xs text-white font-medium">{leader.name}</span>
                    </div>
                    <span className="text-[10px] text-accent font-black">LVL {10 + (parseInt(leader.id.replace('s','')) * 2)}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Progress value={leader.progress} className="h-1.5 flex-1" indicatorClassName="bg-accent" />
                    <span className={`text-[9px] font-bold text-accent min-w-[30px] text-right`}>{leader.progress}%</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team" className="space-y-4 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
            <h2 className="text-xl font-headline text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" /> Minha Equipe
            </h2>
            <div className="relative w-full md:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input 
                placeholder="Pesquisar por nome..." 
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
                    <Avatar className="h-10 w-10 rounded-xl ring-2 ring-accent/20">
                      <AvatarFallback className="bg-accent/10 text-accent font-bold text-xs">
                         {leader.name.split(' ').map((n: string) => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div className="space-y-0.5">
                      <h4 className="text-white font-bold text-xs">{leader.name}</h4>
                      <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-bold">Líder Operacional</p>
                      <div className="flex gap-1.5 mt-1">
                        <Badge className={`${leader.status === 'ATIVO' ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'} border-none text-[8px] px-1.5 h-4 font-black uppercase tracking-widest`}>
                          {leader.status}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-6 md:px-6 md:border-l border-white/5 flex-1 justify-between">
                    <div>
                      <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">Status Performance</div>
                      <div className="flex items-center gap-2">
                        <Progress value={leader.progress} className="h-1.5 w-24" indicatorClassName="bg-accent" />
                        <span className="text-[9px] font-black text-accent">{leader.progress}%</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-0.5">Missões Finalizadas</div>
                      <div className="text-white font-black text-xs">{leader.missionsDone} / {leader.totalMissions}</div>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="border-primary/20 text-primary hover:bg-primary/10 gap-2 font-black h-8 px-4 rounded-lg uppercase tracking-widest text-[9px]">
                        <MessageSquare className="w-3.5 h-3.5" /> Chat
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-white/10 text-white sm:max-w-[400px]">
                      <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-accent/10 text-accent font-bold text-xs">{leader.name.split(' ').map((n: string) => n[0]).join('')}</AvatarFallback>
                          </Avatar>
                          <div className="text-left">
                            <div className="text-md font-headline">Chat com {leader.name}</div>
                            <div className="text-[9px] text-muted-foreground font-bold uppercase tracking-widest">Canal Direto Tático</div>
                          </div>
                        </DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-3">
                        <div className="bg-secondary/30 p-4 rounded-xl border border-white/5 min-h-[150px] flex flex-col justify-end gap-3">
                           <div className="bg-primary/20 p-2.5 rounded-2xl rounded-tr-none self-end max-w-[80%]">
                            <p className="text-[10px] text-white">Olá {leader.name.split(' ')[0]}, aguardo a entrega da missão auditoria.</p>
                            <span className="text-[8px] text-muted-foreground mt-1 block text-right">14:20</span>
                          </div>
                        </div>
                        <Textarea 
                          placeholder="Digite sua mensagem..." 
                          className="bg-secondary border-white/5 min-h-[60px] text-xs focus:ring-accent"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                        />
                      </div>
                      <DialogFooter>
                        <Button 
                          onClick={() => handleSendMessage(leader.name)}
                          className="w-full bg-accent text-accent-foreground font-black h-10 rounded-lg gap-2 text-xs"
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
          <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <h2 className="text-xl font-headline text-white flex items-center gap-2">
                <Inbox className="w-5 h-5 text-accent" /> Entregas da Equipe
              </h2>
              <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input 
                    placeholder="Filtrar por Missão..." 
                    className="bg-card border-white/5 pl-9 h-9 text-xs focus:ring-accent w-full md:w-48"
                    value={deliverySearch}
                    onChange={(e) => setDeliverySearch(e.target.value)}
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <Input 
                    placeholder="Filtrar por Líder..." 
                    className="bg-card border-white/5 pl-9 h-9 text-xs focus:ring-accent w-full md:w-48"
                    value={participantSearch}
                    onChange={(e) => setParticipantSearch(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredDeliveries.map(delivery => (
                <Card key={delivery.id} className={`bg-secondary/10 border-white/5 overflow-hidden transition-all border-l-4 ${delivery.status === 'Avaliada' ? 'border-green-500 opacity-60' : 'border-accent'}`}>
                  <CardContent className="p-4 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8 rounded-lg">
                          <AvatarFallback className="bg-primary/20 text-primary text-[10px] font-black">{delivery.leaderName[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="text-sm font-bold text-white">{delivery.missionTitle}</h3>
                          <p className="text-[9px] text-muted-foreground font-black uppercase tracking-widest">{delivery.leaderName}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground italic leading-relaxed">"Evidências sincronizadas no repositório tático. Aguardando validação do coordenador."</p>
                    </div>

                    <div className="flex flex-col md:flex-row items-center gap-6">
                      <div className="flex flex-col items-center md:items-end gap-2">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Avaliação de Performance</span>
                        <StarRating 
                          rating={delivery.rating} 
                          onRate={(n) => delivery.status !== 'Avaliada' && handleRate(delivery.id, n)} 
                        />
                      </div>

                      {delivery.status === 'Avaliada' ? (
                        <div className="flex items-center gap-2 bg-green-500/10 text-green-500 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border border-green-500/20">
                          <Check className="w-4 h-4" /> CONCLUÍDA
                        </div>
                      ) : (
                        <Button 
                          onClick={() => handleSendEvaluation(delivery.id)}
                          className="bg-accent text-accent-foreground font-black text-[10px] uppercase tracking-widest h-10 px-8 rounded-xl shadow-lg hover:scale-105 transition-transform"
                        >
                          <Send className="w-3.5 h-3.5 mr-2" /> ENVIAR NOTA
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {filteredDeliveries.length === 0 && (
                <div className="text-center py-12 bg-secondary/10 rounded-3xl border border-dashed border-white/5">
                  <Inbox className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-xs text-muted-foreground">Nenhuma entrega encontrada para os critérios de busca.</p>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-6 m-0 outline-none">
          <div className="space-y-3">
            <h2 className="text-xl font-headline text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-accent" /> Ranking de Equipe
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
