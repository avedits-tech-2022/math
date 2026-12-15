import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  Trash2,
  GraduationCap,
  Sparkles,
  StopCircle,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { MathText } from './MathText';
import { OSWindow } from './os/OSWindow';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  error?: boolean;
}

export type TutorStyle = 'step-by-step' | 'full-solution' | 'tanglish';

interface AITutorChatProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  zIndex: number;
  isFocused: boolean;
  onFocus: () => void;
  context: {
    activeTab: string;
    chapterId: string;
    chapterNumber: number;
    chapterTitle: string;
    stageLabel: string;
    tanglishEnabled: boolean;
  };
  queuedPrompt: { id: number; text: string; mode?: TutorStyle } | null;
  onConsumeQueuedPrompt: () => void;
}

const STORAGE_KEY = 'mathsmentor12_ai_chat_history_v1';

const WELCOME_MSG: ChatMessage = {
  id: 'welcome-ai',
  role: 'assistant',
  content:
    'Vanakkam & welcome! I am your live **MathsMentor AI Teacher** for CBSE Class 12 (041).\n\nDrag this window anywhere beside your lesson or Whiteboard! Ask any doubt, click **Ask AI Teacher** on any repeated PYQ or sum, or pick a quick prompt below for step-by-step guidance with exact CBSE marking scheme points.',
  timestamp: Date.now(),
};

function renderFormattedMessage(content: string) {
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed break-words">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        const boldParts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={idx} className="text-[13.5px] leading-relaxed">
            {boldParts.map((seg, sIdx) => {
              if (seg.startsWith('**') && seg.endsWith('**')) {
                return (
                  <strong key={sIdx} className="font-semibold text-slate-950">
                    <MathText text={seg.slice(2, -2)} />
                  </strong>
                );
              }
              return <MathText key={sIdx} text={seg} />;
            })}
          </p>
        );
      })}
    </div>
  );
}

export const AITutorChat: React.FC<AITutorChatProps> = ({
  open,
  onOpenChange,
  zIndex,
  isFocused,
  onFocus,
  context,
  queuedPrompt,
  onConsumeQueuedPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed)) {
          // Never resurrect stale transient connection error notices across reloads
          const clean = parsed.filter((m) => m && !m.error && typeof m.content === 'string' && m.content.trim().length > 0);
          if (clean.length > 0) return clean;
        }
      }
    } catch {
      // Ignore storage read error
    }
    return [WELCOME_MSG];
  });

  const [input, setInput] = useState('');
  const [tutorStyle, setTutorStyle] = useState<TutorStyle>(
    context.tanglishEnabled ? 'tanglish' : 'step-by-step'
  );
  const [expanded, setExpanded] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Sync only valid non-error chat history to localStorage
  useEffect(() => {
    try {
      const clean = messages.filter((m) => !m.error && m.content.trim().length > 0).slice(-30);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clean.length > 0 ? clean : [WELCOME_MSG]));
    } catch {
      // Ignore storage write error
    }
  }, [messages]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, open, isStreaming]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 200);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const sendMessage = useCallback(
    async (textToSend: string, overrideStyle?: TutorStyle) => {
      const trimmed = textToSend.trim();
      if (!trimmed || isStreaming) return;

      const activeMode = overrideStyle ?? tutorStyle;
      if (overrideStyle) setTutorStyle(overrideStyle);

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        content: trimmed,
        timestamp: Date.now(),
      };

      const assistantId = `a-${Date.now() + 1}`;
      const placeholderAssistant: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: Date.now() + 1,
      };

      const historyPayload = messages
        .filter((m) => m.id !== 'welcome-ai' && !m.error && m.content.trim().length > 0)
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content }));

      // Remove any previous error banners before sending the fresh turn
      setMessages((prev) => [...prev.filter((m) => !m.error), userMsg, placeholderAssistant]);
      setInput('');
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      const requestBody = JSON.stringify({
        message: trimmed,
        history: historyPayload,
        mode: activeMode,
        context: {
          activeTab: context.activeTab,
          chapterNumber: context.chapterNumber,
          chapterTitle: context.chapterTitle,
          stageLabel: context.stageLabel,
          tanglishEnabled: context.tanglishEnabled,
        },
      });

      try {
        let res = await fetch('/api/tutor/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: requestBody,
          signal: controller.signal,
        });

        // If served behind a subpath prefix where root /api returned 404, try baseURI-relative path
        if (res.status === 404) {
          const fallbackUrl = new URL('api/tutor/chat', document.baseURI).toString();
          if (fallbackUrl !== new URL('/api/tutor/chat', window.location.origin).toString()) {
            res = await fetch(fallbackUrl, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: requestBody,
              signal: controller.signal,
            });
          }
        }

        if (!res.ok) {
          let errText = `Tutor server responded with status ${res.status}.`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errText = errJson.error;
          } catch {
            // Keep clean status message
          }
          throw new Error(errText);
        }

        if (!res.body) {
          throw new Error('Streaming response body is unavailable.');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });

          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const evt of events) {
            const line = evt.trim();
            if (!line.startsWith('data:')) continue;
            const payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            try {
              const payload = JSON.parse(payloadStr) as {
                delta?: string;
                done?: boolean;
                error?: string;
              };
              if (payload.error) {
                throw new Error(payload.error);
              }
              if (payload.delta) {
                accumulated += payload.delta;
                setMessages((prev) =>
                  prev.map((m) => (m.id === assistantId ? { ...m, content: accumulated } : m))
                );
              }
            } catch (parseErr) {
              if (parseErr instanceof Error && !parseErr.message.includes('JSON')) {
                throw parseErr;
              }
            }
          }
        }

        if (!accumulated.trim()) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId
                ? { ...m, content: 'I received an empty response. Please try asking again.', error: true }
                : m
            )
          );
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId && !m.content.trim()
                ? { ...m, content: '_Response paused by student._' }
                : m
            )
          );
        } else {
          const msg = err instanceof Error ? err.message : 'Unable to reach AI Tutor right now.';
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: msg, error: true } : m
            )
          );
        }
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming, tutorStyle, messages, context]
  );

  useEffect(() => {
    if (queuedPrompt && open && !isStreaming) {
      const { text, mode } = queuedPrompt;
      onConsumeQueuedPrompt();
      void sendMessage(text, mode);
    }
  }, [queuedPrompt, open, isStreaming, onConsumeQueuedPrompt, sendMessage]);

  const handleStopStreaming = () => {
    abortRef.current?.abort();
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    setIsStreaming(false);
    setMessages([WELCOME_MSG]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  const quickPrompts = [
    `Teach Ch ${context.chapterNumber} (${context.chapterTitle}) from zero`,
    `Give me a 5-mark board PYQ from Ch ${context.chapterNumber} & guide step 1`,
    `Explain in Simple Tanglish with an easy trick`,
    `Quiz me on the Opening Move for Ch ${context.chapterNumber}`,
  ];

  return (
    <AnimatePresence>
      {open && (
        <OSWindow
          title="MathsMentor AI Teacher"
          subtitle={`Assisting on Ch ${context.chapterNumber}: ${context.chapterTitle}`}
          icon={
            <span className="w-5 h-5 rounded-md bg-gradient-to-br from-[#0071E3] to-sky-400 flex items-center justify-center shadow-xs">
              <GraduationCap className="w-3.5 h-3.5 text-white" />
            </span>
          }
          zIndex={zIndex}
          isFocused={isFocused}
          onFocus={onFocus}
          onClose={() => onOpenChange(false)}
          onMinimize={() => onOpenChange(false)}
          expanded={expanded}
          onToggleExpand={() => setExpanded((e) => !e)}
          darkTitleBar
          defaultPositionClass="bottom-24 right-5"
          sizeClass="w-[min(450px,calc(100vw-2rem))] h-[min(640px,calc(100vh-8.5rem))]"
          headerActions={
            <button
              type="button"
              onClick={handleClearChat}
              aria-label="Clear chat history"
              title="Clear chat"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          }
        >
          {/* Teaching Style Segmented Bar */}
          <div className="px-3.5 py-2 border-b-2 border-[#09090B] bg-white shrink-0">
            <div className="flex items-center gap-1.5 p-1 bg-[#F3F4F6] border-2 border-[#09090B] rounded-xl w-full">
              {(
                [
                  { id: 'step-by-step', label: 'Step-by-Step' },
                  { id: 'full-solution', label: 'Full + CBSE Marks' },
                  { id: 'tanglish', label: 'Tanglish Teacher' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setTutorStyle(m.id)}
                  className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap cursor-pointer border-2 ${
                    tutorStyle === m.id
                      ? 'bg-[#FFE500] text-[#09090B] border-[#09090B] shadow-[2px_2px_0px_#09090B]'
                      : 'bg-transparent text-slate-700 border-transparent hover:text-[#09090B]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Streaming Conversation Feed */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-[#FFFDF7]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-xl px-4 py-3 text-sm border-2 border-[#09090B] shadow-[3px_3px_0px_#09090B] ${
                      isUser
                        ? 'bg-[#2563EB] text-white'
                        : msg.error
                        ? 'bg-[#FFE4E6] text-[#09090B]'
                        : 'bg-white text-[#09090B]'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase text-[#2563EB] mb-1.5">
                        {msg.error ? (
                          <AlertCircle className="w-3.5 h-3.5 text-rose-700" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        <span className={msg.error ? 'text-rose-800' : ''}>
                          {msg.error ? 'Connection Notice' : 'MathsMentor AI'}
                        </span>
                      </div>
                    )}

                    {isUser ? (
                      <div className="text-[13.5px] leading-relaxed whitespace-pre-wrap [&_.katex]:text-white">
                        <MathText text={msg.content} className="text-white" />
                      </div>
                    ) : msg.content ? (
                      <div className="space-y-2">
                        {renderFormattedMessage(msg.content)}
                        {msg.error && !isStreaming && (
                          <button
                            type="button"
                            onClick={() => {
                              const msgIdx = messages.findIndex((m) => m.id === msg.id);
                              const prevUser = messages
                                .slice(0, msgIdx)
                                .reverse()
                                .find((m) => m.role === 'user');
                              if (prevUser) {
                                void sendMessage(prevUser.content);
                              }
                            }}
                            className="nb-btn nb-btn-yellow px-3 py-1 rounded-lg text-[11px]"
                          >
                            Retry Question
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 py-1">
                        <span className="inline-flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-[#2563EB] border border-[#09090B] animate-bounce" />
                          <span className="w-2 h-2 rounded-full bg-[#FFE500] border border-[#09090B] animate-bounce [animation-delay:120ms]" />
                          <span className="w-2 h-2 rounded-full bg-[#34D399] border border-[#09090B] animate-bounce [animation-delay:240ms]" />
                        </span>
                        <span>Working out steps…</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          {/* Contextual Quick-Ask Prompts */}
          <div className="px-3.5 pt-2 pb-2 flex items-center gap-2 overflow-x-auto border-t-2 border-[#09090B] bg-[#F3F4F6] shrink-0">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={isStreaming}
                onClick={() => void sendMessage(qp)}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#FFE500] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-[11px] font-bold text-[#09090B] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3 h-3 text-[#2563EB]" />
                {qp}
              </button>
            ))}
          </div>

          {/* Input Composer */}
          <div className="p-3 bg-white border-t-2 border-[#09090B] shrink-0">
            <div className="flex items-end gap-2 bg-[#FFFDF7] border-2 border-[#09090B] focus-within:bg-white focus-within:shadow-[3px_3px_0px_#2563EB] rounded-xl px-3.5 py-2 transition-all">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask your AI Teacher any doubt on Ch ${context.chapterNumber}…`}
                className="flex-1 bg-transparent resize-none outline-none text-sm font-medium text-[#09090B] placeholder:text-slate-500 max-h-28 py-1"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStopStreaming}
                  aria-label="Stop generating"
                  className="p-2 rounded-lg bg-[#FF5C5C] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] text-white transition-colors shrink-0 cursor-pointer"
                >
                  <StopCircle className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!input.trim()}
                  onClick={() => void sendMessage(input)}
                  aria-label="Send message to AI Teacher"
                  className="p-2 rounded-lg bg-[#FFE500] hover:bg-[#FACC15] border-2 border-[#09090B] shadow-[2px_2px_0px_#09090B] disabled:opacity-40 text-[#09090B] transition-all shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4 stroke-[2.5]" />
                </button>
              )}
            </div>
          </div>
        </OSWindow>
      )}
    </AnimatePresence>
  );
};
