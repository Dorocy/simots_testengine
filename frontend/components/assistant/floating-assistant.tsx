"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Maximize2, MessageCircle, Minimize2, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAssistantChat } from "@/hooks/use-assistant-chat";
import { AssistantMessage } from "./assistant-message";

const SUGGESTED_QUESTIONS = [
  "AAS가 무엇인가요?",
  "메타모델 검증과 템플릿 검증은 어떻게 다른가요?",
  "semanticId는 어떻게 입력해야 하나요?",
  "검증 오류가 나면 어떻게 고치나요?",
];

/** 모든 화면 우하단에 떠 있는 ezAAS Assistant 챗봇. */
export function FloatingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState("");
  const { messages, isLoading, start, send, reset } = useAssistantChat();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    void start();
    inputRef.current?.focus();
  }, [isOpen, start, messages.length]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const submit = (text: string) => {
    if (!text.trim() || isLoading) return;
    setInput("");
    void send(text);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      submit(input);
    }
  };

  const hasUserMessage = messages.some((m) => m.role === "user");

  return (
    <>
      <section
        aria-label="ezAAS Assistant"
        aria-hidden={!isOpen}
        className={cn(
          "fixed z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl transition-all duration-200",
          isExpanded
            ? "bottom-24 right-6 top-6 w-[min(760px,calc(100vw-3rem))]"
            : "bottom-24 right-6 h-[min(680px,calc(100vh-8rem))] w-[min(420px,calc(100vw-3rem))]",
          isOpen ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <header className="flex items-center gap-2.5 border-b border-border bg-card px-4 py-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-tight">ezAAS Assistant</p>
            <p className="text-[11px] text-muted-foreground">AAS 표준 · ezAAS 사용법 안내</p>
          </div>
          <HeaderButton label="새 대화" onClick={reset} disabled={isLoading}>
            <RotateCcw className="h-4 w-4" />
          </HeaderButton>
          <HeaderButton
            label={isExpanded ? "작게 보기" : "크게 보기"}
            onClick={() => setIsExpanded((v) => !v)}
          >
            {isExpanded ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </HeaderButton>
          <HeaderButton label="닫기" onClick={() => setIsOpen(false)}>
            <X className="h-4 w-4" />
          </HeaderButton>
        </header>

        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-secondary/40 px-4 py-4">
          {messages.map((message) => (
            <AssistantMessage key={message.id} message={message} />
          ))}

          {isLoading && <TypingIndicator />}

          {!hasUserMessage && !isLoading && messages.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-medium text-muted-foreground">이런 걸 물어보세요</p>
              <div className="flex flex-wrap gap-1.5">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => submit(q)}
                    className="rounded-full border border-border bg-card px-3 py-1.5 text-[12px] text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          className="flex items-end gap-2 border-t border-border bg-card p-3"
          onSubmit={(event) => {
            event.preventDefault();
            submit(input);
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={onKeyDown}
            placeholder="메시지를 입력하세요 (Shift+Enter 줄바꿈)"
            className="max-h-32 min-h-[40px] flex-1 resize-none rounded-lg border border-input bg-background px-3 py-2.5 text-[13px] outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
          />
          <button
            type="submit"
            aria-label="보내기"
            disabled={!input.trim() || isLoading}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </section>

      <button
        type="button"
        aria-label={isOpen ? "Assistant 닫기" : "Assistant 열기"}
        onClick={() => setIsOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>
    </>
  );
}

function HeaderButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/60"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
        <span className="ml-2 text-[12px] text-muted-foreground">답변을 작성하고 있어요…</span>
      </div>
    </div>
  );
}
