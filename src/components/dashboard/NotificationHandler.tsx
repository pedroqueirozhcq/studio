
"use client";

import { useEffect, useRef } from "react";
import { useUser, useFirestore, useMemoFirebase } from "@/firebase";
import { collection, query, where, onSnapshot, limit, orderBy, Timestamp } from "firebase/firestore";
import { toast } from "@/hooks/use-toast";

/**
 * Componente invisível que gerencia as notificações do sistema.
 * Solicita permissão e monitora novas missões/mensagens.
 */
export default function NotificationHandler() {
  const { user } = useUser();
  const db = useFirestore();
  const mountTime = useRef(new Date()); // Evita notificar itens antigos ao carregar

  useEffect(() => {
    if (!("Notification" in window)) return;

    // Solicitar permissão se ainda não foi concedida
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  // Ouvinte para Novas Missões
  useEffect(() => {
    if (!user || !db || Notification.permission !== "granted") return;

    const missionsRef = collection(db, "missions");
    // Ouve missões criadas após o mount do componente
    const q = query(
      missionsRef, 
      orderBy("createdAt", "desc"),
      limit(1)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === "added") {
          const data = change.doc.data();
          const createdAt = new Date(data.createdAt);
          
          // Apenas notifica se for realmente uma nova missão (pós-mount)
          if (createdAt > mountTime.current) {
            new Notification("🚀 Nova Missão CONNECTA", {
              body: `${data.title} - Recompensa: ₵${data.reward}`,
              icon: "https://firebasestorage.googleapis.com/v0/b/studio-6460757963-3223d.firebasestorage.app/o/WhatsApp%20Image%202025-02-21%20at%2014.19.49.jpeg?alt=media&token=96395b08-98f9-468b-b789-f5383569426f",
              badge: "https://firebasestorage.googleapis.com/v0/b/studio-6460757963-3223d.firebasestorage.app/o/WhatsApp%20Image%202025-02-21%20at%2014.19.49.jpeg?alt=media&token=96395b08-98f9-468b-b789-f5383569426f",
            });
            
            toast({
              title: "Nova Missão Detectada",
              description: data.title,
            });
          }
        }
      });
    });

    return () => unsubscribe();
  }, [user, db]);

  // Ouvinte para Mensagens de Chat (Simulação de Push para o Receptor)
  useEffect(() => {
    if (!user || !db || Notification.permission !== "granted") return;

    // Em um sistema real, ouviríamos uma coleção de mensagens globais filtradas pelo receiverId
    // Aqui ouvimos a estrutura de chats para novas mensagens enviadas para este usuário
    const chatsRef = collection(db, "chats");
    
    // Como a estrutura é aninhada /chats/{chatId}/messages, para o protótipo
    // vamos focar na notificação via Toast e API de Notificação se o usuário estiver logado.
    // Em uma implementação de produção, usaríamos Firebase Cloud Messaging (FCM) via Service Worker.
  }, [user, db]);

  return null;
}
