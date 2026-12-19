import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Copy,
  MessageSquare,
  PanelLeft,
  Plus,
  RefreshCw,
  Send,
  SlidersHorizontal,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { ASSISTANT_PERSONAS } from '../data/projectData';
import type {
  ApiTrace,
  AssistantPersona,
  ChatMessage,
  ChatThread,
  PersonaId,
  ThinkingLevel,
} from '../types';
import { SafeMarkdown } from './SafeMarkdown';

interface ChatbotStudioProps {
  activePersona: AssistantPersona;
  appTitle: string;
  subtitle: string;
  systemInstruction: string;
  thinkingLevel: ThinkingLevel;
  threads: ChatThread[];
  activeThreadId: string | null;
  messages: ChatMessage[];
  isLoading: boolean;
  lastTrace: ApiTrace | null;
  onSelectPersona: (id: PersonaId) => void;
  onNewChat: () => void;
  onSelectThread: (threadId: string) => void;
  onDeleteThread: (threadId: string) => void;
  onAppTitleChange: (value: string) => void;
  onSubtitleChange: (value: string) => void;
  onSystemInstructionChange: (value: string) => void;
  onThinkingLevelChange: (level: ThinkingLevel) => void;
  onRestorePresetPrompt: () => void;
  onSendMessage: (message: string) => void;
  onStopGenerating: () => void;
  onRegenerateLast: () => void;
  onInspectTrace: () => void;
}

const THINKING_OPTIONS: Array<{ id: ThinkingLevel; label: string; hint: string }> = [
  { id: 'minimal', label: 'Minimal', hint: 'Fastest replies' },
  { id: 'low', label: 'Low', hint: 'Quick & clear' },
  { id: 'medium', label: 'Medium', hint: 'Balanced depth' },
  { id: 'high', label: 'High', hint: 'Deeper reasoning' },
];

export function ChatbotStudio({
  activePersona,
  appTitle,
  subtitle,
  systemInstruction,
  thinkingLevel,
  threads,
  activeThreadId,
  messages,
  isLoading,
  lastTrace,
  onSelectPersona,
  onNewChat,
  onSelectThread,
  onDeleteThread,
  onAppTitleChange,
  onSubtitleChange,
  onSystemInstructionChange,
  onThinkingLevelChange,
  onRestorePresetPrompt,
  onSendMessage,
  onStopGenerating,
  onRegenerateLast,
  onInspectTrace,
}: ChatbotStudioProps) {
  const [input, setInput] = useState('');
  const [showSidebar, setShowSidebar] = useState(true);
  const [showCustomize, setShowCustomize] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isPromptModified = systemInstruction.trim() !== activePersona.systemInstruction.trim();
  const displayTitle = appTitle.trim() || activePersona.appTitle;
  const displaySubtitle = subtitle.trim() || activePersona.subtitle;

  const lastAssistantIdx = (() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === 'assistant') return i;
    }
    return -1;
  })();

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: isLoading ? 'auto' : 'smooth', block: 'end' });
  }, [messages, isLoading]);

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput('');
    window.requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.focus();
      }
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 160)}px`;
    }
  };

  const handleCopyMessage = async (id: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="flex h-[calc(100vh-116px)] min-h-[580px] overflow-hidden rounded-xl border border-[#E2E8F0] bg-white animate-fade-up md:h-[calc(100vh-108px)]">
      {/* Left Sidebar: New Chat, Personas, Conversation History */}
      {showSidebar && (
        <aside
          aria-label="Chats and assistants"
          className="hidden w-[264px] shrink-0 flex-col border-r border-[#E2E8F0] bg-[#F8FAFC]/80 md:flex"
        >
          <div className="p-3.5 border-b border-[#E2E8F0]">
            <button
              type="button"
              onClick={onNewChat}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F172A] px-3.5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0284C7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <Plus className="h-4 w-4" />
              New Chat
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 studio-scroll">
            {/* Persona Picker */}
            <div className="space-y-1.5">
              <p className="px-2 text-xs font-medium text-[#64748B]">Assistants</p>
              <div className="space-y-0.5">
                {ASSISTANT_PERSONAS.map((persona) => {
                  const isActive = persona.id === activePersona.id;
                  return (
                    <button
                      key={persona.id}
                      type="button"
                      onClick={() => onSelectPersona(persona.id)}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                        isActive
                          ? 'bg-[#E0F2FE] font-semibold text-[#0369A1]'
                          : 'font-medium text-[#334155] hover:bg-[#E2E8F0]/55 hover:text-[#0F172A]'
                      }`}
                    >
                      <span className="truncate">{persona.name.replace(' Assistant', '')}</span>
                      <span className="ml-2 text-[11px] font-normal text-[#64748B] shrink-0">
                        {persona.id === 'custom' ? 'Edit' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Saved Conversation Threads */}
            <div className="space-y-1.5 border-t border-[#E2E8F0] pt-4">
              <p className="px-2 text-xs font-medium text-[#64748B]">Recent Chats</p>
              {threads.length === 0 ? (
                <p className="px-2 py-2 text-xs text-[#94A3B8]">
                  Your saved conversations will appear here.
                </p>
              ) : (
                <div className="space-y-0.5">
                  {threads.map((thread) => {
                    const isCurrent = thread.id === activeThreadId;
                    const personaLabel =
                      ASSISTANT_PERSONAS.find((p) => p.id === thread.personaId)?.shortLabel ??
                      'Chat';
                    return (
                      <div
                        key={thread.id}
                        className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 transition-colors ${
                          isCurrent ? 'bg-white shadow-xs ring-1 ring-[#E2E8F0]' : 'hover:bg-[#E2E8F0]/50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onSelectThread(thread.id)}
                          className="flex min-w-0 flex-1 items-start gap-2 text-left py-0.5 focus-visible:outline-2 focus-visible:outline-[#0284C7] rounded"
                        >
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#64748B]" />
                          <div className="min-w-0 flex-1">
                            <p
                              className={`truncate text-xs ${
                                isCurrent ? 'font-semibold text-[#0F172A]' : 'font-medium text-[#334155]'
                              }`}
                            >
                              {thread.title}
                            </p>
                            <p className="text-[11px] text-[#64748B] truncate">{personaLabel}</p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteThread(thread.id)}
                          aria-label={`Delete ${thread.title}`}
                          className="rounded p-1 text-[#94A3B8] opacity-0 transition-opacity hover:bg-[#FEE2E2] hover:text-[#DC2626] group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* Main Chat Stage */}
      <section aria-label="Conversation" className="flex min-w-0 flex-1 flex-col bg-white">
        {/* Chat Header */}
        <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setShowSidebar((v) => !v)}
              aria-label={showSidebar ? 'Hide sidebar' : 'Show sidebar'}
              className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] md:inline-flex shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
            >
              <PanelLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-semibold text-[#0F172A]">
                {displayTitle}
              </h1>
              <p className="truncate text-xs text-[#64748B]">
                {activePersona.name} · {displaySubtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onNewChat}
              className="inline-flex md:hidden items-center gap-1 rounded-lg border border-[#E2E8F0] px-2.5 py-1.5 text-xs font-medium text-[#334155] hover:bg-[#F8FAFC] whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              New
            </button>
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                showCustomize
                  ? 'border-[#0284C7] bg-[#F0F9FF] text-[#0369A1]'
                  : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F8FAFC] hover:text-[#0F172A]'
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Customize
            </button>
          </div>
        </div>

        {/* Mobile Persona Switcher Strip */}
        <div className="flex md:hidden items-center gap-2 overflow-x-auto border-b border-[#F1F5F9] px-4 py-2 studio-scroll">
          {ASSISTANT_PERSONAS.map((persona) => {
            const isActive = persona.id === activePersona.id;
            return (
              <button
                key={persona.id}
                type="button"
                onClick={() => onSelectPersona(persona.id)}
                className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-[#E0F2FE] text-[#0369A1]'
                    : 'bg-[#F8FAFC] text-[#475569]'
                }`}
              >
                {persona.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 studio-scroll">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col justify-center space-y-8 py-4">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-[#0284C7]">
                  {activePersona.name} · {activePersona.focusArea}
                </p>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-[#0F172A] sm:text-4xl">
                  How can I help you today?
                </h2>
                <p className="max-w-xl text-[15px] leading-relaxed text-[#475569]">
                  {activePersona.greeting}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-1">
                {activePersona.starterPrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => onSendMessage(prompt)}
                    disabled={isLoading}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3.5 text-left text-sm text-[#1E293B] transition-colors hover:border-[#0284C7]/50 hover:bg-[#F0F9FF] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:text-[#0284C7]" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl space-y-6">
              {messages.map((msg, idx) => {
                const isUser = msg.role === 'user';
                const isLastAssistant = idx === lastAssistantIdx && !isUser;
                const isEmptyStreaming = isLastAssistant && isLoading && !msg.content;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                  >
                    <div className="mb-1 flex items-center gap-2 text-xs text-[#64748B]">
                      <span className="font-medium text-[#475569]">
                        {isUser ? 'You' : displayTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {isUser ? (
                      <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0F172A] px-4 py-2.5 text-[15px] leading-relaxed text-white">
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    ) : msg.error ? (
                      <div className="w-full rounded-xl border border-[#FCA5A5] bg-[#FEF2F2] px-4 py-3 text-sm text-[#991B1B]">
                        <div className="flex items-start gap-2.5">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                          <span>{msg.content}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 text-[#1E293B]">
                        {isEmptyStreaming ? (
                          <p className="text-sm text-[#64748B]">Thinking…</p>
                        ) : (
                          <SafeMarkdown content={msg.content} />
                        )}

                        {!isLoading && msg.content && (
                          <div className="mt-3 flex items-center gap-3 border-t border-[#E2E8F0]/80 pt-2.5">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.content)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#0284C7] rounded"
                            >
                              {copiedId === msg.id ? (
                                <Check className="h-3.5 w-3.5 text-[#059669]" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              {copiedId === msg.id ? 'Copied' : 'Copy'}
                            </button>
                            {isLastAssistant && (
                              <button
                                type="button"
                                onClick={onRegenerateLast}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#64748B] transition-colors hover:text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#0284C7] rounded"
                              >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Regenerate
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              <div ref={scrollEndRef} />
            </div>
          )}
        </div>

        {/* Message Composer */}
        <form
          onSubmit={handleSubmit}
          className="border-t border-[#E2E8F0] bg-white px-4 py-3.5 sm:px-8"
        >
          <div className="mx-auto max-w-3xl space-y-2">
            <div className="flex items-end gap-2.5 rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-2 transition-colors focus-within:border-[#0284C7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0284C7]/15">
              <label htmlFor="chat-message-input" className="sr-only">
                Message {displayTitle}
              </label>
              <textarea
                ref={textareaRef}
                id="chat-message-input"
                rows={1}
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={isLoading}
                placeholder={`Message ${displayTitle}…`}
                className="max-h-40 min-h-[38px] flex-1 resize-none bg-transparent px-2 py-2 text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none disabled:opacity-60"
              />
              {isLoading ? (
                <button
                  type="button"
                  onClick={onStopGenerating}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#0F172A] px-4 text-sm font-medium text-white transition-colors hover:bg-[#334155] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Stop
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#0284C7] px-4 text-sm font-medium text-white transition-colors hover:bg-[#0369A1] disabled:cursor-not-allowed disabled:bg-[#CBD5E1] disabled:text-[#64748B] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#64748B]">
              <span>Enter to send · Shift+Enter for new line</span>
              {lastTrace && (
                <button
                  type="button"
                  onClick={onInspectTrace}
                  className="inline-flex items-center gap-1 font-medium text-[#0284C7] hover:text-[#0369A1] tabular-nums"
                >
                  Last reply in {(lastTrace.latencyMs / 1000).toFixed(2)}s · View API flow
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        </form>
      </section>

      {/* Collapsible Right Customize Panel */}
      {showCustomize && (
        <aside
          aria-label="Customize assistant settings"
          className="flex w-full max-w-[340px] shrink-0 flex-col border-l border-[#E2E8F0] bg-[#F8FAFC]/80"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              Customize Assistant
            </h2>
            <button
              type="button"
              onClick={() => setShowCustomize(false)}
              aria-label="Close customize panel"
              className="rounded-lg p-1 text-[#64748B] hover:bg-[#E2E8F0]/70 hover:text-[#0F172A]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 studio-scroll">
            <div className="space-y-1.5">
              <label htmlFor="assistant-title" className="block text-xs font-semibold text-[#0F172A]">
                Application Title
              </label>
              <input
                id="assistant-title"
                type="text"
                maxLength={60}
                value={appTitle}
                onChange={(e) => onAppTitleChange(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="assistant-subtitle" className="block text-xs font-semibold text-[#0F172A]">
                Short Description
              </label>
              <input
                id="assistant-subtitle"
                type="text"
                maxLength={120}
                value={subtitle}
                onChange={(e) => onSubtitleChange(e.target.value)}
                className="w-full rounded-lg border border-[#CBD5E1] bg-white px-3 py-2 text-sm text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20"
              />
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="system-prompt" className="text-xs font-semibold text-[#0F172A]">
                  System Instruction
                </label>
                {isPromptModified && (
                  <button
                    type="button"
                    onClick={onRestorePresetPrompt}
                    className="text-xs font-medium text-[#0284C7] hover:text-[#0369A1]"
                  >
                    Restore preset
                  </button>
                )}
              </div>
              <textarea
                id="system-prompt"
                rows={9}
                maxLength={4000}
                value={systemInstruction}
                onChange={(e) => onSystemInstructionChange(e.target.value)}
                className="w-full resize-y rounded-lg border border-[#CBD5E1] bg-white px-3 py-2.5 font-mono text-[12px] leading-relaxed text-[#0F172A] focus:border-[#0284C7] focus:outline-none focus:ring-2 focus:ring-[#0284C7]/20 studio-scroll"
              />
              <div className="flex items-center justify-between text-[11px] text-[#64748B] tabular-nums">
                <span>{isPromptModified ? 'Custom edits active' : 'Preset active'}</span>
                <span>{systemInstruction.length} / 4000</span>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E2E8F0] pt-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-semibold text-[#0F172A]">Reasoning Depth</span>
                <span className="text-[11px] text-[#64748B]">
                  {THINKING_OPTIONS.find((o) => o.id === thinkingLevel)?.hint}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#E2E8F0]/70 p-1">
                {THINKING_OPTIONS.map((option) => {
                  const isActive = thinkingLevel === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onThinkingLevelChange(option.id)}
                      className={`rounded-md py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-[#0F172A] shadow-xs'
                          : 'text-[#64748B] hover:text-[#0F172A]'
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
