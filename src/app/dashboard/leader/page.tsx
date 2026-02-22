"use client";

import { useState, Suspense, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { 
  Camera, 
  Timer, 
  Zap, 
  Trophy, 
  ClipboardList, 
  Loader2, 
  Clock, 
  Calendar, 
  Briefcase, 
  Medal, 
  MessageSquare, 
  Send,
  ShieldCheck,
  Star,
  Crown,
  FileUp,
  UploadCloud,
  Monitor,
  Smartphone,
  Tablet,
  Image as ImageIcon,
  CheckCircle2,
  Filter
} from "lucide-react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useFirestore, useCollection, useMemoFirebase, useUser, updateDocumentNonBlocking, useDoc } from "@/firebase";
import { collection, query, orderBy, doc, limit } from "firebase/firestore";
import { format, addHours, differenceInMinutes, isAfter } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";

const TEAMS = ["Equipe da Comunicação", "Equipe do Externo"];

function CountdownTimer({ createdAt, urgency, status }: { createdAt: string; urgency: string; status: string }) {
  const [timeLeft, setTimeLeft] = useState<string>("");

  useEffect(() => {
    if (status === "Concluída" || status === "Finalizada") return;

    const updateTimer = () => {
      const hoursToAdd = parseInt(urgency.split("h")[0]) || 3;
      const deadline = addHours(new Date(createdAt), hoursToAdd);
      const now = new Date();
      
      if (isAfter(now, deadline)) {
        setTimeLeft("EXPIRADA");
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
  }, [createdAt, urgency, status]);

  if (status === "Concluída" || status === "Finalizada") {
    return (
      <span className="text-green-500 font-black flex items-center gap-1 text-sm">
        <CheckCircle2 className="w-4 h-4" /> ENTREGUE
      </span>
    );
  }

  return (
    <span className={`font-black flex items-center gap-1 text-sm ${timeLeft === "EXPIRADA" ? "text-red-500" : "text-accent"}`}>
      <Clock className="w-4 h-4" /> {timeLeft || "Calculando..."}
    </span>
  );
}

function LeaderDashboardContent() {
  const [isMounted, setIsMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") || "missions";
  
  const [isSubmitDialogOpen, setIsSubmitDialogOpen] = useState(false);
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const [proofDescription, setProofDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [rankingTeam, setRankingTeam] = useState<string>("Todos");

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, "userProfiles", user.uid);
  }, [db, user]);

  const { data: profile } = useDoc(userDocRef);

  const missionsQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(db, "missions"), orderBy("createdAt", "desc"), limit(4));
  }, [db, user]);

  const { data: missions, isLoading } = useCollection(missionsQuery);

  const [coins, setCoins] = useState(1250);
  const [levelProgress] = useState(65);
  const [chatMsg, setChatMsg] = useState("");

  const handleOpenSubmit = (mission: any) => {
    setSelectedMission(mission);
    setProofDescription("");
    setAttachedFiles([]);
    setIsSubmitDialogOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachedFiles(Array.from(e.target.files));
      toast({
        title: "Arquivo Anexado",
        description: `${e.target.files.length} arquivo(s) prontos para upload.`,
      });
    }
  };

  const handleConfirmSubmission = () => {
    if (!selectedMission) return;
    if (!proofDescription.trim()) {
      toast({ variant: "destructive", title: "Descrição Obrigatória", description: "Por favor, detalhe como a missão foi concluída." });
      return;
    }
    if (attachedFiles.length === 0) {
      toast({ variant: "destructive", title: "Evidência Ausente", description: "É necessário anexar pelo menos um arquivo ou foto como prova." });
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      updateDocumentNonBlocking(doc(db, "missions", selectedMission.id), {
        status: "Concluída",
        deliveredAt: new Date().toISOString(),
        proofDescription: proofDescription,
        updatedAt: new Date().toISOString()
      });

      toast({
        title: "Missão Sincronizada! ☁️",
        description: `As evidências de "${selectedMission.title}" foram enviadas para avaliação.`,
      });
      
      setCoins(prev => prev + (selectedMission.reward || 0));
      setIsSubmitDialogOpen(false);
      setSelectedMission(null);
      setProofDescription("");
      setAttachedFiles([]);
      setIsSubmitting(false);
    }, 1500);
  };

  const handleSendChat = () => {
    if (!chatMsg) return;
    toast({
      title: "Mensagem enviada",
      description: "Seu coordenador receberá esta notificação no painel tático.",
    });
    setChatMsg("");
  };

  const rankingData = useMemo(() => {
    const list = [
      { id: "1", name: user?.displayName || "Você", team: profile?.team || "Equipe da Comunicação", level: 12, missionsDone: 42 },
      { id: "2", name: "Ricardo Silva", team: "Equipe da Comunicação", level: 10, missionsDone: 38 },
      { id: "3", name: "Juliana Mendes", team: "Equipe do Externo", level: 11, missionsDone: 35 },
      { id: "4", name: "Marcos Vinícius", team: "Equipe da Comunicação", level: 8, missionsDone: 22 },
      { id: "5", name: "Ana Paula", team: "Equipe do Externo", level: 14, missionsDone: 51 },
    ];

    let filtered = [...list];
    if (rankingTeam !== "Todos") {
      filtered = list.filter(item => item.team === rankingTeam);
    }
    return filtered.sort((a, b) => b.missionsDone - a.missionsDone);
  }, [user, profile, rankingTeam]);

  const tabHeaderInfo = useMemo(() => {
    const infos: Record<string, { title: string; highlight: string; subtitle: string }> = {
      missions: { title: "Minhas", highlight: "Missões", subtitle: "Operações e Metas em Tempo Real" },
      chat: { title: "Chat", highlight: "Direto", subtitle: "Canal de Comunicação com a Coordenação" },
      ranking: { title: "Ranking", highlight: "Geral", subtitle: "Performance e Classificação da Equipe" },
      operational: { title: "Modo", highlight: "Operacional", subtitle: "Status Cloud e Nível do Operador" },
    };
    return infos[currentTab] || infos.missions;
  }, [currentTab]);

  if (!isMounted) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-headline text-white tracking-tight">
            {tabHeaderInfo.title} <span className="text-accent">{tabHeaderInfo.highlight}</span>
          </h1>
          <p className="text-muted-foreground text-[10px] uppercase tracking-widest font-bold opacity-60">
            {tabHeaderInfo.subtitle}
          </p>
        </div>
        {profile?.team && (
          <Badge variant="secondary" className="bg-primary text-primary-foreground border-primary/20 h-10 px-6 rounded-xl font-black uppercase tracking-widest text-[10px] gap-2 shadow-lg">
            <Briefcase className="w-4 h-4 text-white" /> {profile.team}
          </Badge>
        )}
      </div>

      <Tabs value={currentTab} className="w-full">
        <TabsContent value="missions" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 max-w-5xl mx-auto">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <ClipboardList className="w-6 h-6 text-blue-400" /> Minhas Missões
            </h2>
            <div className="flex items-center gap-4 bg-primary/20 px-6 py-2 rounded-full ring-2 ring-accent/50 shadow-lg">
              <Zap className="w-4 h-4 text-accent fill-accent" />
              <span className="text-white font-black">₵ {coins}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="flex justify-center p-20"><Loader2 className="w-10 h-10 animate-spin text-accent" /></div>
          ) : (
            <div className="flex flex-col gap-4 max-w-4xl mx-auto">
              {missions?.map((mission) => (
                <Card key={mission.id} className="bg-card border-none hover:ring-1 hover:ring-accent/30 transition-all overflow-hidden group border-l-4 border-primary">
                  <CardHeader className="py-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary" className="bg-primary/80 text-white font-mono text-[9px] px-1.5 h-4">ID: {mission.id.slice(0,8).toUpperCase()}</Badge>
                          <span className="text-[10px] text-muted-foreground font-black uppercase flex items-center gap-1.5">
                            <Calendar className="w-3 h-3 text-blue-400" /> {format(new Date(mission.createdAt), "dd/MM HH:mm", { locale: ptBR })}
                          </span>
                        </div>
                        <CardTitle className="text-lg font-headline text-white tracking-tight group-hover:text-accent transition-colors">{mission.title}</CardTitle>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Recompensa</span>
                        <div className="flex items-center gap-1 text-accent font-black text-lg">
                          <Zap className="w-4 h-4 fill-accent" /> ₵ {mission.reward}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4 pb-4">
                    <p className="text-xs text-muted-foreground leading-relaxed border-l border-white/5 pl-4 line-clamp-2">{mission.description}</p>
                    
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-secondary/30 rounded-xl border border-white/5">
                      <div className="flex flex-wrap gap-6 items-center w-full md:w-auto">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em]">Urgência</span>
                          <Badge variant="outline" className={`font-bold text-[9px] px-2 h-5 w-fit ${mission.urgency?.includes("1h") ? "border-red-500/50 text-red-500 bg-red-500/5" : "border-accent/50 text-accent bg-accent/5"}`}>
                            {mission.urgency}
                          </Badge>
                        </div>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em]">Prazo Estimado</span>
                          <CountdownTimer createdAt={mission.createdAt} urgency={mission.urgency} status={mission.status} />
                        </div>
                      </div>

                      {mission.status !== "Concluída" && mission.status !== "Finalizada" ? (
                        <Button 
                          onClick={() => handleOpenSubmit(mission)}
                          className="w-full md:w-auto bg-accent text-accent-foreground font-black px-6 h-10 rounded-lg transition-all gap-2 hover:scale-[1.02] shadow-lg text-[10px] uppercase tracking-widest border-b-2 border-black/20"
                        >
                          <UploadCloud className="w-4 h-4" /> ENTREGAR PROVA
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2 bg-green-500/10 text-green-500 px-4 h-10 rounded-lg text-[9px] font-black uppercase tracking-widest border border-green-500/20">
                          <CheckCircle2 className="w-4 h-4" /> SINCRONIZADA
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="chat" className="space-y-6 m-0 outline-none">
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <MessageSquare className="w-6 h-6 text-accent" /> Chat Direto
            </h2>
            <Card className="bg-card border-none shadow-2xl overflow-hidden border-t-4 border-accent">
              <div className="p-6 h-[400px] flex flex-col gap-4 overflow-y-auto bg-secondary/20">
                <div className="flex items-start gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-primary font-bold text-[10px]">C</AvatarFallback>
                  </Avatar>
                  <div className="bg-primary/10 p-3 rounded-2xl rounded-tl-none max-w-[80%]">
                    <p className="text-sm text-white">Olá! Recebi sua atualização sobre a missão LGPD. Algum impedimento técnico?</p>
                    <span className="text-[8px] text-muted-foreground mt-1 block">Coordenador • 14:20</span>
                  </div>
                </div>
                <div className="flex items-start gap-3 self-end flex-row-reverse">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-accent/20 text-accent font-bold text-[10px]">L</AvatarFallback>
                  </Avatar>
                  <div className="bg-accent/10 p-3 rounded-2xl rounded-tr-none max-w-[80%]">
                    <p className="text-sm text-white">Tudo certo, Coordenador. Apenas revisando as últimas cláusulas. Envio até o final do dia.</p>
                    <span className="text-[8px] text-muted-foreground mt-1 block text-right">Você • 14:22</span>
                  </div>
                </div>
              </div>
              <div className="p-4 border-t border-white/5 bg-secondary/10">
                <div className="flex gap-3">
                  <Textarea 
                    placeholder="Responda ao coordenador..." 
                    className="bg-background border-white/5 min-h-[60px] text-xs focus:ring-accent"
                    value={chatMsg}
                    onChange={(e) => setChatMsg(e.target.value)}
                  />
                  <Button onClick={handleSendChat} className="bg-accent text-accent-foreground h-auto aspect-square p-0 w-14 rounded-xl">
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="ranking" className="space-y-8 m-0 outline-none">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 max-w-5xl mx-auto">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <Trophy className="w-6 h-6 text-yellow-500" /> Ranking Geral
            </h2>
            <div className="flex gap-2 bg-secondary/30 p-1 rounded-xl border border-white/5">
              {["Todos", ...TEAMS].map((team) => (
                <Button 
                  key={team} 
                  variant={rankingTeam === team ? "default" : "ghost"}
                  onClick={() => setRankingTeam(team)}
                  className={`h-8 text-[10px] font-black uppercase tracking-widest px-4 rounded-lg ${rankingTeam === team ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'}`}
                >
                  {team}
                </Button>
              ))}
            </div>
          </div>

          <Card className="bg-card border-none overflow-hidden border-t-4 border-primary max-w-5xl mx-auto">
            <Table>
              <TableHeader className="bg-secondary/30">
                <TableRow className="border-white/5">
                  <TableHead className="w-20 px-6 py-4">Posição</TableHead>
                  <TableHead>Operador</TableHead>
                  <TableHead>Equipe</TableHead>
                  <TableHead>Nível</TableHead>
                  <TableHead className="text-right px-6 py-4">Missões Concluídas</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rankingData.map((item, idx) => (
                  <TableRow key={item.id} className={`border-white/5 ${item.name.includes("Você") ? "bg-accent/5" : "hover:bg-white/5 transition-colors"}`}>
                    <TableCell className="font-black text-lg px-6">
                      <div className="flex items-center gap-2">
                        <span className={idx === 0 ? "text-yellow-500" : "text-muted-foreground"}>#{idx + 1}</span>
                        {idx === 0 && <Crown className="w-4 h-4 text-yellow-500" />}
                      </div>
                    </TableCell>
                    <TableCell className="text-white font-bold">{item.name}</TableCell>
                    <TableCell className="text-[10px] font-black uppercase text-primary">{item.team}</TableCell>
                    <TableCell className="text-muted-foreground">LVL {item.level}</TableCell>
                    <TableCell className="text-right px-6 text-accent font-black">{item.missionsDone}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        <TabsContent value="operational" className="space-y-8 m-0 outline-none">
          <div className="max-w-5xl mx-auto space-y-8">
            <h2 className="text-2xl font-headline flex items-center gap-2 text-white">
              <ShieldCheck className="w-6 h-6 text-emerald-400" /> Modo Operacional
            </h2>
            <div className="flex flex-col md:flex-row justify-between items-end gap-4 bg-gradient-to-r from-primary/20 to-transparent p-8 rounded-3xl border-l-4 border-primary shadow-2xl">
              <div>
                <h1 className="text-4xl font-headline text-white mb-2">Meu Status <span className="text-accent">Cloud</span></h1>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 bg-secondary/50 px-4 py-2 rounded-full ring-1 ring-primary/30">
                    <Zap className="w-4 h-4 text-primary fill-primary" />
                    <span className="text-primary font-black">₵ {coins}</span>
                  </div>
                </div>
              </div>
              <div className="w-full md:w-64 space-y-2">
                <Progress value={levelProgress} className="h-3" indicatorClassName="bg-primary" />
                <div className="flex justify-between text-[10px] font-bold text-muted-foreground uppercase">
                  <span>Progresso Nível</span>
                  <span className="text-primary">LVL 12</span>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isSubmitDialogOpen} onOpenChange={setIsSubmitDialogOpen}>
        <DialogContent className="bg-card border-white/10 text-white sm:max-w-[550px] p-0 overflow-hidden rounded-3xl">
          <div className="p-6 bg-secondary/30 border-b border-white/5">
            <DialogHeader>
              <DialogTitle className="text-2xl font-headline flex items-center gap-3">
                <div className="p-2 rounded-lg bg-accent/10 text-accent">
                  <UploadCloud className="w-6 h-6" />
                </div>
                Sincronizar Evidência
              </DialogTitle>
              <DialogDescription className="text-muted-foreground text-xs uppercase font-black tracking-widest mt-2">
                Missão Selecionada: <span className="text-white">{selectedMission?.title}</span>
              </DialogDescription>
            </DialogHeader>
          </div>
          
          <div className="p-6 space-y-8">
            <div className="space-y-4">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Escolha o Meio de Envio</Label>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-white/5 bg-secondary/40 hover:bg-accent/5 hover:border-accent/20 transition-all cursor-pointer group text-center">
                  <div className="p-3 rounded-full bg-accent/10 text-accent group-hover:scale-110 transition-transform">
                    <Camera className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Mobile / Tablet</p>
                    <p className="text-[10px] text-muted-foreground">Usar Câmera ou Galeria</p>
                  </div>
                  <input type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
                </label>

                <label className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-white/5 bg-secondary/40 hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer group text-center">
                  <div className="p-3 rounded-full bg-primary/10 text-primary group-hover:scale-110 transition-transform">
                    <Monitor className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Desktop / PC</p>
                    <p className="text-[10px] text-muted-foreground">Escolher Arquivos Locais</p>
                  </div>
                  <input type="file" multiple className="hidden" onChange={handleFileChange} />
                </label>
              </div>

              {attachedFiles.length > 0 && (
                <div className="bg-green-500/10 border border-green-500/20 p-3 rounded-xl flex items-center justify-between animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-2 text-xs text-green-500 font-bold">
                    <ImageIcon className="w-4 h-4" />
                    {attachedFiles.length} arquivo(s) prontos
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setAttachedFiles([])} className="h-7 text-[10px] text-green-500/60 hover:text-green-500 uppercase font-black">Remover</Button>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Relatório de Execução</Label>
              <Textarea 
                placeholder="Descreva brevemente como a missão foi realizada e quais foram os resultados..." 
                className="bg-secondary/50 border-white/5 min-h-[140px] text-sm focus:ring-accent rounded-2xl resize-none"
                value={proofDescription}
                onChange={(e) => setProofDescription(e.target.value)}
              />
            </div>
          </div>

          <div className="p-6 bg-secondary/20 border-t border-white/5">
            <DialogFooter className="gap-3 sm:flex-row flex-col">
              <Button 
                variant="ghost" 
                onClick={() => setIsSubmitDialogOpen(false)}
                className="text-muted-foreground hover:text-white hover:bg-white/5 rounded-xl h-12"
              >
                Abortar
              </Button>
              <Button 
                onClick={handleConfirmSubmission}
                disabled={isSubmitting}
                className="flex-1 bg-accent text-accent-foreground font-black px-8 rounded-xl h-12 gap-2 shadow-lg border-b-4 border-black/20 active:border-b-0 transition-all hover:scale-[1.02]"
              >
                {isSubmitting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Send className="w-5 h-5" /> FINALIZAR OPERAÇÃO
                  </>
                )}
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function LeaderDashboard() {
  return (
    <Suspense fallback={<div className="p-6 text-white animate-pulse">Sincronizando Modo Operacional...</div>}>
      <LeaderDashboardContent />
    </Suspense>
  );
}
