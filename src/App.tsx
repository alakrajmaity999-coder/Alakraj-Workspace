import { useEffect, useMemo, useRef, useState } from 'react';
import { ApiVisualizerView } from './components/ApiVisualizerView';
import { BuildGuideView } from './components/BuildGuideView';
import { ChatbotStudio } from './components/ChatbotStudio';
import { StreamlitCodeView } from './components/StreamlitCodeView';
import { TopBar } from './components/TopBar';
import { ASSISTANT_PERSONAS } from './data/projectData';
import type {
  ApiTrace,
  ChatMessage,
  ChatThread,
  PersonaId,
  ThinkingLevel,
  WorkspaceTab,
} from './types';
import { downloadTextFile, generateAppPy } from './utils/streamlitGenerator';

const STORAGE_KEY = 'personalab_workspace_v2';

interface PersistedState {
  activePersonaId: PersonaId;
  activeThreadId: string | null;
  threads: ChatThread[];
  customTitles: Partial<Record<PersonaId, string>>;
  customSubtitles: Partial<Record<PersonaId, string>>;
  customPrompts: Partial<Record<PersonaId, string>>;
  thinkingLevel: ThinkingLevel;
  completedSteps: number[];
  checkedDeliverables: string[];
  hasExported: boolean;
}

const DEFAULT_STATE: PersistedState = {
  activePersonaId: 'custom',
  activeThreadId: null,
  threads: [],
  customTitles: {},
  customSubtitles: {},
  customPrompts: {},
  thinkingLevel: 'low',
  completedSteps: [],
  checkedDeliverables: [],
  hasExported: false,
};

function makeThreadTitle(text: string): string {
  const clean = text.trim().replace(/\s+/g, ' ');
  return clean.length > 42 ? `${clean.slice(0, 42)}…` : clean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validPersona = ASSISTANT_PERSONAS.some((p) => p.id === parsed.activePersonaId)
      ? (parsed.activePersonaId as PersonaId)
      : 'custom';
    return {
      activePersonaId: validPersona,
      activeThreadId: typeof parsed.activeThreadId === 'string' ? parsed.activeThreadId : null,
      threads: Array.isArray(parsed.threads) ? parsed.threads : [],
      customTitles: parsed.customTitles ?? {},
      customSubtitles: parsed.customSubtitles ?? {},
      customPrompts: parsed.customPrompts ?? {},
      thinkingLevel: parsed.thinkingLevel ?? 'low',
      completedSteps: Array.isArray(parsed.completedSteps) ? parsed.completedSteps : [],
      checkedDeliverables: Array.isArray(parsed.checkedDeliverables) ? parsed.checkedDeliverables : [],
      hasExported: Boolean(parsed.hasExported),
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('studio');
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [isLoading, setIsLoading] = useState(false);
  const [lastTrace, setLastTrace] = useState<ApiTrace | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activePersona = useMemo(
    () => ASSISTANT_PERSONAS.find((p) => p.id === state.activePersonaId) ?? ASSISTANT_PERSONAS[0],
    [state.activePersonaId],
  );

  const activeThread = useMemo(
    () => state.threads.find((t) => t.id === state.activeThreadId) ?? null,
    [state.threads, state.activeThreadId],
  );

  const currentMessages = activeThread?.messages ?? [];
  const appTitle = state.customTitles[activePersona.id] ?? activePersona.appTitle;
  const subtitle = state.customSubtitles[activePersona.id] ?? activePersona.subtitle;
  const systemInstruction =
    state.customPrompts[activePersona.id] ?? activePersona.systemInstruction;

  const autoProgress = useMemo(() => {
    const hasChat = state.threads.some((t) =>
      t.messages.some((m) => m.role === 'assistant' && !m.error && m.content.trim().length > 0),
    );
    const hasCustomPrompt =
      state.activePersonaId !== 'custom' || Object.keys(state.customPrompts).length > 0;
    return {
      hasChat,
      hasCustomPrompt,
      hasExported: state.hasExported,
    };
  }, [state.threads, state.activePersonaId, state.customPrompts, state.hasExported]);

  const stopStreamIfActive = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  const handleSelectPersona = (personaId: PersonaId) => {
    stopStreamIfActive();
    setIsLoading(false);
    setState((prev) => ({
      ...prev,
      activePersonaId: personaId,
      activeThreadId: null,
    }));
  };

  const handleNewChat = () => {
    stopStreamIfActive();
    setIsLoading(false);
    setState((prev) => ({
      ...prev,
      activeThreadId: null,
    }));
  };

  const handleSelectThread = (threadId: string) => {
    stopStreamIfActive();
    setIsLoading(false);
    setState((prev) => {
      const target = prev.threads.find((t) => t.id === threadId);
      if (!target) return prev;
      return {
        ...prev,
        activeThreadId: threadId,
        activePersonaId: target.personaId,
      };
    });
  };

  const handleDeleteThread = (threadId: string) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.filter((t) => t.id !== threadId),
      activeThreadId: prev.activeThreadId === threadId ? null : prev.activeThreadId,
    }));
  };

  const handleAppTitleChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      customTitles: { ...prev.customTitles, [activePersona.id]: value },
    }));
  };

  const handleSubtitleChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      customSubtitles: { ...prev.customSubtitles, [activePersona.id]: value },
    }));
  };

  const handleSystemInstructionChange = (value: string) => {
    setState((prev) => ({
      ...prev,
      customPrompts: { ...prev.customPrompts, [activePersona.id]: value },
    }));
  };

  const handleRestorePresetPrompt = () => {
    setState((prev) => {
      const next = { ...prev.customPrompts };
      delete next[activePersona.id];
      return { ...prev, customPrompts: next };
    });
  };

  const handleThinkingLevelChange = (level: ThinkingLevel) => {
    setState((prev) => ({ ...prev, thinkingLevel: level }));
  };

  const updateAssistantMessage = (
    threadId: string,
    messageId: string,
    patch: Partial<ChatMessage>,
  ) => {
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          updatedAt: new Date().toISOString(),
          messages: t.messages.map((m) => (m.id === messageId ? { ...m, ...patch } : m)),
        };
      }),
    }));
  };

  const runStreamRequest = async (
    threadId: string,
    userMessageText: string,
    historyForApi: Array<{ role: 'user' | 'assistant'; content: string }>,
    assistantMsgId: string,
  ) => {
    stopStreamIfActive();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);

    let accumulated = '';

    try {
      const response = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          message: userMessageText,
          history: historyForApi,
          systemInstruction,
          thinkingLevel: state.thinkingLevel,
          personaName: activePersona.name,
        }),
      });

      if (!response.ok || !response.body) {
        let errorMessage = 'Could not generate a response. Please try again.';
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) errorMessage = errJson.error;
        } catch {
          // Keep default error message
        }
        updateAssistantMessage(threadId, assistantMsgId, {
          content: errorMessage,
          error: true,
        });
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let streamFinishedWithError = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const frames = buffer.split('\n\n');
        buffer = frames.pop() ?? '';

        for (const frame of frames) {
          const lines = frame.split('\n');
          let eventName = 'message';
          let dataLine = '';
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLine += line.slice(5).trim();
            }
          }
          if (!dataLine) continue;

          try {
            const payload = JSON.parse(dataLine) as {
              text?: string;
              reply?: string;
              trace?: ApiTrace;
              error?: string;
            };
            if (eventName === 'delta' && payload.text) {
              accumulated += payload.text;
              updateAssistantMessage(threadId, assistantMsgId, {
                content: accumulated,
              });
            } else if (eventName === 'done') {
              if (payload.reply) {
                updateAssistantMessage(threadId, assistantMsgId, {
                  content: payload.reply,
                });
              }
              if (payload.trace) {
                setLastTrace(payload.trace);
              }
            } else if (eventName === 'error') {
              streamFinishedWithError = true;
              updateAssistantMessage(threadId, assistantMsgId, {
                content: payload.error || 'Unable to generate a response right now.',
                error: true,
              });
            }
          } catch {
            // Skip malformed SSE frame
          }
        }
      }

      if (!streamFinishedWithError && !accumulated.trim()) {
        updateAssistantMessage(threadId, assistantMsgId, {
          content: 'The assistant returned an empty response. Please try again.',
          error: true,
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        if (!accumulated.trim()) {
          updateAssistantMessage(threadId, assistantMsgId, {
            content: 'Generation stopped.',
          });
        }
      } else {
        updateAssistantMessage(threadId, assistantMsgId, {
          content: 'Network error while contacting the server. Please check your connection and try again.',
          error: true,
        });
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    const now = new Date().toISOString();
    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      createdAt: now,
    };
    const assistantMsgId = `asst_${Date.now() + 1}`;
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: now,
    };

    const existingThread = state.threads.find((t) => t.id === state.activeThreadId);
    const threadId = existingThread ? existingThread.id : `thread_${Date.now()}`;
    const historyForApi = (existingThread?.messages ?? [])
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    setState((prev) => {
      if (existingThread) {
        return {
          ...prev,
          threads: prev.threads
            .map((t) =>
              t.id === threadId
                ? {
                    ...t,
                    updatedAt: now,
                    messages: [...t.messages, userMsg, placeholderMsg],
                  }
                : t,
            )
            .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)),
        };
      }
      const newThread: ChatThread = {
        id: threadId,
        personaId: activePersona.id,
        title: makeThreadTitle(text),
        updatedAt: now,
        messages: [userMsg, placeholderMsg],
      };
      return {
        ...prev,
        activeThreadId: threadId,
        threads: [newThread, ...prev.threads],
      };
    });

    await runStreamRequest(threadId, text, historyForApi, assistantMsgId);
  };

  const handleStopGenerating = () => {
    stopStreamIfActive();
    setIsLoading(false);
  };

  const handleRegenerateLast = async () => {
    if (!activeThread || isLoading) return;
    const lastUserIndex = (() => {
      for (let i = activeThread.messages.length - 1; i >= 0; i -= 1) {
        if (activeThread.messages[i].role === 'user') return i;
      }
      return -1;
    })();
    if (lastUserIndex === -1) return;

    const lastUserMsg = activeThread.messages[lastUserIndex];
    const priorHistory = activeThread.messages
      .slice(0, lastUserIndex)
      .filter((m) => !m.error && m.content.trim().length > 0)
      .map((m) => ({ role: m.role, content: m.content }));

    const assistantMsgId = `asst_${Date.now()}`;
    const placeholderMsg: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };

    const threadId = activeThread.id;
    setState((prev) => ({
      ...prev,
      threads: prev.threads.map((t) =>
        t.id === threadId
          ? {
              ...t,
              updatedAt: new Date().toISOString(),
              messages: [...t.messages.slice(0, lastUserIndex + 1), placeholderMsg],
            }
          : t,
      ),
    }));

    await runStreamRequest(threadId, lastUserMsg.content, priorHistory, assistantMsgId);
  };

  const handleToggleStepComplete = (stepId: number) => {
    setState((prev) => {
      const exists = prev.completedSteps.includes(stepId);
      return {
        ...prev,
        completedSteps: exists
          ? prev.completedSteps.filter((id) => id !== stepId)
          : [...prev.completedSteps, stepId],
      };
    });
  };

  const handleToggleDeliverable = (deliverableId: string) => {
    setState((prev) => {
      const exists = prev.checkedDeliverables.includes(deliverableId);
      return {
        ...prev,
        checkedDeliverables: exists
          ? prev.checkedDeliverables.filter((id) => id !== deliverableId)
          : [...prev.checkedDeliverables, deliverableId],
      };
    });
  };

  const markExported = () => {
    setState((prev) => (prev.hasExported ? prev : { ...prev, hasExported: true }));
  };

  const handleTopBarExport = () => {
    const code = generateAppPy({
      persona: activePersona,
      appTitle,
      subtitle,
      systemInstruction,
      mode: 'chat',
    });
    downloadTextFile('app.py', code);
    markExported();
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onExportApp={handleTopBarExport}
      />

      <main
        className={`mx-auto w-full max-w-[1440px] flex-1 ${
          activeTab === 'studio'
            ? 'px-3 py-3 sm:px-5 sm:py-4'
            : 'px-5 py-7 sm:px-8 sm:py-8'
        }`}
      >
        {activeTab === 'studio' && (
          <ChatbotStudio
            activePersona={activePersona}
            appTitle={appTitle}
            subtitle={subtitle}
            systemInstruction={systemInstruction}
            thinkingLevel={state.thinkingLevel}
            threads={state.threads}
            activeThreadId={state.activeThreadId}
            messages={currentMessages}
            isLoading={isLoading}
            lastTrace={lastTrace}
            onSelectPersona={handleSelectPersona}
            onNewChat={handleNewChat}
            onSelectThread={handleSelectThread}
            onDeleteThread={handleDeleteThread}
            onAppTitleChange={handleAppTitleChange}
            onSubtitleChange={handleSubtitleChange}
            onSystemInstructionChange={handleSystemInstructionChange}
            onThinkingLevelChange={handleThinkingLevelChange}
            onRestorePresetPrompt={handleRestorePresetPrompt}
            onSendMessage={handleSendMessage}
            onStopGenerating={handleStopGenerating}
            onRegenerateLast={handleRegenerateLast}
            onInspectTrace={() => setActiveTab('visualizer')}
          />
        )}

        {activeTab === 'guide' && (
          <BuildGuideView
            completedSteps={state.completedSteps}
            checkedDeliverables={state.checkedDeliverables}
            autoProgress={autoProgress}
            onToggleStepComplete={handleToggleStepComplete}
            onToggleDeliverable={handleToggleDeliverable}
            onOpenStudio={() => setActiveTab('studio')}
            onOpenCode={() => setActiveTab('code')}
          />
        )}

        {activeTab === 'visualizer' && (
          <ApiVisualizerView
            activePersona={activePersona}
            systemInstruction={systemInstruction}
            thinkingLevel={state.thinkingLevel}
            lastTrace={lastTrace}
            onOpenStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'code' && (
          <StreamlitCodeView
            activePersona={activePersona}
            appTitle={appTitle}
            subtitle={subtitle}
            systemInstruction={systemInstruction}
            onExported={markExported}
          />
        )}
      </main>
    </div>
  );
}
