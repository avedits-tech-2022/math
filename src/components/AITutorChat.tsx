import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Send,
  X,
  Trash2,
  Maximize2,
  Minimize2,
  GraduationCap,
  Sparkles,
  StopCircle,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { MathText } from './MathText';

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
    'Vanakkam & welcome! I am your live **MathsMentor AI Teacher** for CBSE Class 12 (041).\n\nI can see whichever chapter, PYQ, or sum you are working on right now. Ask me anything — type your doubt, click **Ask AI Tutor** on any sum, or pick a quick prompt below and I will guide you step-by-step with exact CBSE marking scheme points!',
  timestamp: Date.now(),
};

function renderFormattedMessage(content: string) {
  // Split into lines so paragraphs, numbered steps, and display $$...$$ blocks stay crystal clean
  const lines = content.split('\n');
  return (
    <div className="space-y-1.5 leading-relaxed break-words">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={idx} className="h-1" />;

        // Render **bold** spans cleanly while delegating math to MathText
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
  context,
  queuedPrompt,
  onConsumeQueuedPrompt,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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

  // Sync chat history to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // Ignore storage write error
    }
  }, [messages]);

  // Smooth scroll to bottom when messages update
  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, open, isStreaming]);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 220);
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

      setMessages((prev) => [...prev, userMsg, placeholderAssistant]);
      setInput('');
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const tutorEndpoint = new URL('api/tutor/chat', document.baseURI).toString();
        const res = await fetch(tutorEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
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
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errText = `Tutor server responded with status ${res.status}.`;
          try {
            const errJson = (await res.json()) as { error?: string };
            if (errJson.error) errText = errJson.error;
          } catch {
            // Keep generic error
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

  // Consume external queued prompt from any "Ask AI Tutor" button in the app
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
    <>
      {/* Floating Glass AI Teacher Launcher Button (when closed) */}
      <AnimatePresence>
        {!open && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.88, y: 20 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onOpenChange(true)}
            className="fixed bottom-5 right-5 z-40 glass-dark text-white pl-4 pr-5 py-3 rounded-2xl flex items-center gap-3 cursor-pointer shadow-2xl"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0071E3] to-sky-400 flex items-center justify-center shadow-inner">
              <GraduationCap className="w-5 h-5 text-white" />
            </span>
            <span className="text-left">
              <span className="block text-xs font-semibold tracking-tight text-white leading-tight">
                AI Maths Teacher
              </span>
              <span className="block text-[11px] text-sky-200/90 leading-tight mt-0.5">
                Ask doubt · Ch {context.chapterNumber}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Glassmorphic Live AI Tutor Chatbox Drawer */}
      <AnimatePresence>
        {open && (
          <motion.aside
            role="complementary"
            aria-label="Live AI Maths Teacher Chatbox"
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 340, damping: 30 }}
            className={`fixed z-50 glass-chat-shell flex flex-col overflow-hidden ${
              expanded
                ? 'inset-3 sm:inset-6 rounded-3xl'
                : 'bottom-4 right-4 left-4 sm:left-auto sm:w-[440px] h-[min(680px,calc(100vh-5.5rem))] rounded-3xl'
            }`}
          >
            {/* Header */}
            <div className="glass-dark text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0071E3] to-sky-400 flex items-center justify-center shrink-0 shadow-sm">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold tracking-tight text-white truncate">
                    MathsMentor AI Teacher
                  </h2>
                  <p className="text-[11px] text-sky-200/85 truncate">
                    Assisting on Ch {context.chapterNumber}: {context.chapterTitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  aria-label={expanded ? 'Compact chatbox' : 'Expand chatbox'}
                  title={expanded ? 'Compact view' : 'Full-screen view'}
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  {expanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleClearChat}
                  aria-label="Clear chat history"
                  title="Clear chat"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Minimize AI Teacher chatbox"
                  className="p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Teaching Style Segmented Bar */}
            <div className="px-4 py-2.5 border-b border-white/60 bg-white/45 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-1 p-1 bg-slate-200/60 rounded-xl w-full">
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
                    className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap ${
                      tutorStyle === m.id
                        ? 'bg-white text-[#0071E3] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Streaming Conversation Feed */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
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
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                        isUser
                          ? 'bg-[#0071E3] text-white shadow-sm rounded-br-md'
                          : msg.error
                          ? 'bg-rose-50/90 border border-rose-200 text-rose-900 rounded-bl-md'
                          : 'bg-white/85 border border-white shadow-xs text-slate-800 rounded-bl-md'
                      }`}
                    >
                      {!isUser && (
                        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0071E3] mb-1.5">
                          {msg.error ? (
                            <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5" />
                          )}
                          <span className={msg.error ? 'text-rose-700' : ''}>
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
                              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold transition-colors cursor-pointer"
                            >
                              Retry Question
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-xs text-slate-500 py-1">
                          <span className="inline-flex gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0071E3] animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0071E3] animate-bounce [animation-delay:120ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-[#0071E3] animate-bounce [animation-delay:240ms]" />
                          </span>
                          <span>Working out steps...</span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              <div ref={scrollEndRef} />
            </div>

            {/* Contextual Quick-Ask Prompts */}
            <div className="px-4 pt-2 pb-1.5 flex items-center gap-1.5 overflow-x-auto border-t border-white/60 bg-white/35 shrink-0">
              {quickPrompts.map((qp) => (
                <button
                  key={qp}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => void sendMessage(qp)}
                  className="px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-slate-200/80 text-[11px] font-medium text-slate-700 hover:text-[#0071E3] transition-colors whitespace-nowrap shrink-0 disabled:opacity-50 flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3 h-3 text-[#0071E3]" />
                  {qp}
                </button>
              ))}
            </div>

            {/* Input Composer */}
            <div className="p-3.5 bg-white/70 border-t border-white/80 shrink-0">
              <div className="flex items-end gap-2 bg-white/95 border border-slate-200/90 focus-within:border-[#0071E3] focus-within:ring-2 focus-within:ring-[#0071E3]/15 rounded-2xl px-3.5 py-2 transition-all">
                <textarea
                  ref={inputRef}
                  rows={1}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={`Ask your AI Teacher any doubt on Ch ${context.chapterNumber}...`}
                  className="flex-1 bg-transparent resize-none outline-none text-sm text-slate-900 placeholder:text-slate-400 max-h-28 py-1"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStreaming}
                    aria-label="Stop generating"
                    className="p-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white transition-colors shrink-0"
                  >
                    <StopCircle className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!input.trim()}
                    onClick={() => void sendMessage(input)}
                    aria-label="Send message to AI Teacher"
                    className="p-2 rounded-xl bg-[#0071E3] hover:bg-[#0062C4] disabled:opacity-40 text-white transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};
