"use client";

import { useCallback, useRef, useState } from "react";
import {
  type AssistantReference,
  sendAssistantMessage,
  startAssistantSession,
  uniqueReferences,
} from "@/lib/assistant-api";

export interface AssistantChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  references?: AssistantReference[];
  isError?: boolean;
}

let messageSeq = 0;
const nextId = () => `${Date.now()}-${messageSeq++}`;

const CONNECTION_ERROR_MESSAGE =
  "Assistant 서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요.";

export function useAssistantChat() {
  const [messages, setMessages] = useState<AssistantChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionIdRef = useRef<string | null>(null);
  const startingRef = useRef<Promise<string> | null>(null);

  const appendAssistant = useCallback((content: string, extra?: Partial<AssistantChatMessage>) => {
    setMessages((prev) => [...prev, { id: nextId(), role: "assistant", content, ...extra }]);
  }, []);

  /** 세션이 없으면 시작한다. 동시에 여러 번 불려도 세션은 하나만 만든다. */
  const ensureSession = useCallback(async (): Promise<string> => {
    if (sessionIdRef.current) return sessionIdRef.current;
    if (!startingRef.current) {
      startingRef.current = startAssistantSession()
        .then((res) => {
          sessionIdRef.current = res.session_id;
          appendAssistant(res.message);
          return res.session_id;
        })
        .finally(() => {
          startingRef.current = null;
        });
    }
    return startingRef.current;
  }, [appendAssistant]);

  /** 패널을 처음 열 때 인사 메시지를 받아온다. */
  const start = useCallback(async () => {
    if (sessionIdRef.current || startingRef.current) return;
    setIsLoading(true);
    try {
      await ensureSession();
    } catch (error) {
      console.error(error);
      appendAssistant(CONNECTION_ERROR_MESSAGE, { isError: true });
    } finally {
      setIsLoading(false);
    }
  }, [appendAssistant, ensureSession]);

  const send = useCallback(
    async (text: string) => {
      const message = text.trim();
      if (!message || isLoading) return;

      setMessages((prev) => [...prev, { id: nextId(), role: "user", content: message }]);
      setIsLoading(true);
      try {
        const sessionId = await ensureSession();
        const res = await sendAssistantMessage(sessionId, message);
        appendAssistant(res.message, { references: uniqueReferences(res.data) });
      } catch (error) {
        console.error(error);
        appendAssistant(CONNECTION_ERROR_MESSAGE, { isError: true });
      } finally {
        setIsLoading(false);
      }
    },
    [appendAssistant, ensureSession, isLoading],
  );

  /** 대화를 지우고 새 세션으로 다시 시작한다. */
  const reset = useCallback(() => {
    sessionIdRef.current = null;
    startingRef.current = null;
    setMessages([]);
  }, []);

  return { messages, isLoading, start, send, reset };
}
