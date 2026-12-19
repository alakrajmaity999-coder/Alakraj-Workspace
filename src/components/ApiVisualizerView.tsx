import { useEffect, useState } from 'react';
import { ArrowRight, Pause, Play, RotateCcw, StepForward } from 'lucide-react';
import type { ApiTrace, AssistantPersona, ThinkingLevel } from '../types';

interface ApiVisualizerViewProps {
  activePersona: AssistantPersona;
  systemInstruction: string;
  thinkingLevel: ThinkingLevel;
  lastTrace: ApiTrace | null;
  onOpenStudio: () => void;
}

interface FlowStage {
  id: number;
  actor: string;
  title: string;
  description: string;
  detail: string;
}

const FLOW_STAGES: FlowStage[] = [
  {
    id: 0,
    actor: '1. User Input',
    title: 'You ask a question in the UI',
    description:
      'The user types a question into the text box and clicks Send. On its own, the interface does not generate AI answers.',
    detail: 'Captured in React state (or st.text_input / st.chat_input in Streamlit).',
  },
  {
    id: 1,
    actor: '2. Backend Server',
    title: 'App packages prompt & system instruction',
    description:
      'Your server combines the user message, recent chat history, and your custom System Instruction into a structured JSON request.',
    detail: 'The API key stays strictly on the server via process.env / .env.',
  },
  {
    id: 2,
    actor: '3. Gemini API',
    title: 'Model generates the response',
    description:
      'Google’s hosted model reads the system prompt first (setting persona & rules), processes the conversation, and predicts the reply tokens.',
    detail: 'No model training happens on your computer—only a fast HTTPS call.',
  },
  {
    id: 3,
    actor: '4. Displayed Reply',
    title: 'App parses JSON & renders Markdown',
    description:
      'The server returns the reply text to the browser. The UI stops the spinner and formats headings, bullet points, and code cleanly.',
    detail: 'Stored in conversation history so the next turn remembers context.',
  },
];

export function ApiVisualizerView({
  activePersona,
  systemInstruction,
  thinkingLevel,
  lastTrace,
  onOpenStudio,
}: ApiVisualizerViewProps) {
  const [activeStage, setActiveStage] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => {
        if (prev >= FLOW_STAGES.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const handleTogglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
    } else {
      if (activeStage >= FLOW_STAGES.length - 1) {
        setActiveStage(0);
      }
      setIsPlaying(true);
    }
  };

  const handleNext = () => {
    setIsPlaying(false);
    setActiveStage((prev) => (prev + 1) % FLOW_STAGES.length);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setActiveStage(0);
  };

  const requestJson = lastTrace
    ? JSON.stringify(lastTrace.requestPayloadPreview, null, 2)
    : JSON.stringify(
        {
          model: 'gemini-helium',
          system_instruction: systemInstruction.trim(),
          generation_config: {
            thinking_level: thinkingLevel,
          },
          store: false,
          input_turns: 1,
          latest_user_message: activePersona.sampleUserMessage,
        },
        null,
        2,
      );

  const responseJson = lastTrace
    ? JSON.stringify(lastTrace.responsePayloadPreview, null, 2)
    : JSON.stringify(
        {
          status: 'sample_preview',
          output_text_length: activePersona.sampleAssistantReply.length,
          output_steps: 1,
          output_preview: activePersona.sampleAssistantReply,
        },
        null,
        2,
      );

  const stage = FLOW_STAGES[activeStage];

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            API Communication · {lastTrace ? `Showing live trace from ${lastTrace.personaName}` : 'Showing interactive sample trace'}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F172A]">
            How your chatbot talks to Gemini
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenStudio}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] hover:text-[#0369A1] whitespace-nowrap shrink-0"
        >
          {lastTrace ? 'Send another message' : 'Send a live message to capture trace'}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Interactive 4-Stage Pipeline Canvas */}
      <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              Request–response pipeline
            </h2>
            <p className="text-sm text-[#64748B]">
              Step through each hop to see why you never need to train a model from scratch.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0284C7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {isPlaying ? 'Pause' : 'Play Flow'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2 text-sm font-medium text-[#0F172A] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
            >
              <StepForward className="h-4 w-4" />
              Next
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset flow"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-sm font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </div>

        {/* Visual Pipeline Nodes */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4 md:gap-4">
          {FLOW_STAGES.map((item, idx) => {
            const isCurrent = idx === activeStage;
            const isPassed = idx < activeStage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStage(idx);
                }}
                className={`relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                  isCurrent
                    ? 'border-[#0284C7] bg-[#F0F9FF]'
                    : isPassed
                      ? 'border-[#CBD5E1] bg-[#F8FAFC]'
                      : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold ${
                        isCurrent ? 'text-[#0284C7]' : isPassed ? 'text-[#059669]' : 'text-[#64748B]'
                      }`}
                    >
                      {item.actor}
                    </span>
                    <span className="text-[11px] text-[#64748B] tabular-nums">
                      {isCurrent ? 'Active' : isPassed ? 'Done' : 'Waiting'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#0F172A] leading-snug">
                    {item.title}
                  </p>
                </div>

                {/* Directional progress bar on bottom edge */}
                <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isCurrent
                        ? 'w-full bg-[#0284C7]'
                        : isPassed
                          ? 'w-full bg-[#059669]'
                          : 'w-0'
                    }`}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Stage Annotation */}
        <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:flex sm:items-start sm:justify-between sm:gap-8">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs font-medium text-[#0284C7]">{stage.actor}</p>
            <h3 className="font-display text-lg font-semibold text-[#0F172A]">{stage.title}</h3>
            <p className="text-sm leading-relaxed text-[#334155]">{stage.description}</p>
          </div>
          <div className="mt-3 sm:mt-0 sm:max-w-xs border-t border-[#E2E8F0] pt-3 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-6">
            <p className="text-xs font-medium text-[#64748B]">Implementation note</p>
            <p className="mt-1 font-mono text-xs leading-relaxed text-[#334155]">{stage.detail}</p>
          </div>
        </div>
      </section>

      {/* Side-by-Side JSON Inspector */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] text-[#F8FAFC]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-[#CBD5E1]">
            <span className="font-semibold text-white">Request Payload (Sent to API)</span>
            <span className="font-mono text-[#94A3B8]">
              {lastTrace ? `${lastTrace.endpoint}` : 'Sample structure'}
            </span>
          </div>
          <pre className="flex-1 overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed studio-scroll">
            <code>{requestJson}</code>
          </pre>
        </section>

        <section className="flex flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] text-[#F8FAFC]">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3 text-xs text-[#CBD5E1]">
            <span className="font-semibold text-white">Response Payload (Received from API)</span>
            <span className="font-mono text-[#94A3B8] tabular-nums">
              {lastTrace
                ? `${lastTrace.status} OK · ${(lastTrace.latencyMs / 1000).toFixed(2)}s`
                : 'Preview only'}
            </span>
          </div>
          <pre className="flex-1 overflow-x-auto p-5 font-mono text-[12.5px] leading-relaxed studio-scroll">
            <code>{responseJson}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
