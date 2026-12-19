import { useState } from 'react';
import { ArrowRight, Check, CheckSquare, Copy, Square, Terminal } from 'lucide-react';
import { CURRICULUM_STEPS, DELIVERABLE_ITEMS } from '../data/projectData';

interface BuildGuideViewProps {
  completedSteps: number[];
  checkedDeliverables: string[];
  autoProgress: {
    hasChat: boolean;
    hasCustomPrompt: boolean;
    hasExported: boolean;
  };
  onToggleStepComplete: (stepId: number) => void;
  onToggleDeliverable: (deliverableId: string) => void;
  onOpenStudio: () => void;
  onOpenCode: () => void;
}

function CopyableCodePanel({
  label,
  code,
  note,
  isTerminal,
}: {
  label: string;
  code: string;
  note?: string;
  isTerminal?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] text-[#F8FAFC]">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5 text-xs text-[#CBD5E1]">
        <span className="inline-flex items-center gap-2 font-mono">
          {isTerminal && <Terminal className="h-3.5 w-3.5 text-[#38BDF8]" />}
          {label}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs font-medium text-[#E2E8F0] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#34D399]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed studio-scroll">
        <code>{code}</code>
      </pre>
      {note && (
        <div className="border-t border-white/10 px-4 py-2 text-xs text-[#94A3B8]">
          {note}
        </div>
      )}
    </div>
  );
}

export function BuildGuideView({
  completedSteps,
  checkedDeliverables,
  autoProgress,
  onToggleStepComplete,
  onToggleDeliverable,
  onOpenStudio,
  onOpenCode,
}: BuildGuideViewProps) {
  const [selectedStepId, setSelectedStepId] = useState<number>(1);
  const currentStep = CURRICULUM_STEPS.find((s) => s.id === selectedStepId) ?? CURRICULUM_STEPS[0];
  const isCurrentDone = completedSteps.includes(currentStep.id);

  const totalDeliverablesDone = DELIVERABLE_ITEMS.filter((item) => {
    if (item.autoCheckKey && autoProgress[item.autoCheckKey]) return true;
    return checkedDeliverables.includes(item.id);
  }).length;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            Project Workflow · {completedSteps.length} of {CURRICULUM_STEPS.length} steps completed
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F172A]">
            How to build this project step by step
          </h1>
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={onOpenStudio}
            className="text-sm font-medium text-[#475569] hover:text-[#0F172A] whitespace-nowrap"
          >
            Test live chatbot
          </button>
          <button
            type="button"
            onClick={onOpenCode}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0284C7] hover:text-[#0369A1] whitespace-nowrap"
          >
            Open Streamlit code
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Step Selector Bar */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {CURRICULUM_STEPS.map((step) => {
          const isSelected = step.id === currentStep.id;
          const isDone = completedSteps.includes(step.id);
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => setSelectedStepId(step.id)}
              className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                isSelected
                  ? 'border-[#0284C7] bg-[#F0F9FF]'
                  : 'border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#64748B] tabular-nums">
                  Step {step.id}
                </span>
                {isDone && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669]">
                    <Check className="h-3.5 w-3.5" />
                    Done
                  </span>
                )}
              </div>
              <span
                className={`mt-1 text-sm font-semibold ${
                  isSelected ? 'text-[#0369A1]' : 'text-[#0F172A]'
                }`}
              >
                {step.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Step Content + Deliverables Sidebar */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <article className="space-y-6 rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 lg:col-span-8">
          <div className="space-y-2 border-b border-[#F1F5F9] pb-5">
            <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
              {currentStep.title}
            </h2>
            <p className="text-[15px] font-medium text-[#0284C7]">{currentStep.objective}</p>
            <p className="pt-1 text-[15px] leading-relaxed text-[#475569]">{currentStep.summary}</p>
          </div>

          {/* Action Checklist */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-semibold text-[#0F172A]">
              What you will do
            </h3>
            <ul className="space-y-2.5 text-[15px] leading-relaxed text-[#334155]">
              {currentStep.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-1 font-mono text-xs font-medium text-[#64748B] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Key Concept Q&A (Step 3) */}
          {currentStep.keyConcepts && (
            <div className="space-y-4 border-t border-[#F1F5F9] pt-6">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                Core concepts to understand
              </h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {currentStep.keyConcepts.map((item) => (
                  <div
                    key={item.question}
                    className="space-y-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                  >
                    <h4 className="text-sm font-semibold text-[#0F172A]">{item.question}</h4>
                    <p className="text-[13.5px] leading-relaxed text-[#475569]">{item.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Terminal Commands */}
          {currentStep.commandBlock && (
            <CopyableCodePanel
              label={currentStep.commandBlock.label}
              code={currentStep.commandBlock.commands}
              isTerminal
            />
          )}

          {/* Code Snippet */}
          {currentStep.codeSnippet && (
            <CopyableCodePanel
              label={currentStep.codeSnippet.filename}
              code={currentStep.codeSnippet.code}
              note={currentStep.codeSnippet.note}
            />
          )}

          {/* Step Checkpoint & Navigation */}
          <div className="flex flex-col gap-4 border-t border-[#F1F5F9] pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 max-w-md">
              <p className="text-xs font-medium text-[#64748B]">Checkpoint</p>
              <p className="text-sm text-[#334155]">{currentStep.checkpoint}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onToggleStepComplete(currentStep.id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                  isCurrentDone
                    ? 'border-[#059669]/40 bg-[#ECFDF5] text-[#047857]'
                    : 'border-[#CBD5E1] bg-white text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Check className="h-4 w-4" />
                {isCurrentDone ? 'Completed' : 'Mark Complete'}
              </button>
              {currentStep.id < CURRICULUM_STEPS.length && (
                <button
                  type="button"
                  onClick={() => setSelectedStepId(currentStep.id + 1)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0284C7] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                >
                  Next Step
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </article>

        {/* Right Sidebar: Deliverables Checklist + Skills Summary */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-5">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#F1F5F9] pb-3.5">
              <h2 className="font-display text-lg font-semibold text-[#0F172A]">Deliverables</h2>
              <span className="text-xs font-medium text-[#64748B] tabular-nums">
                {totalDeliverablesDone} / {DELIVERABLE_ITEMS.length} ready
              </span>
            </div>

            <div className="space-y-3">
              {DELIVERABLE_ITEMS.map((item) => {
                const isAuto = Boolean(item.autoCheckKey && autoProgress[item.autoCheckKey]);
                const isChecked = isAuto || checkedDeliverables.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleDeliverable(item.id)}
                    className="flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-[#0284C7]"
                  >
                    {isChecked ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8]" />
                    )}
                    <div className="space-y-0.5">
                      <p
                        className={`text-sm font-medium ${
                          isChecked ? 'text-[#0F172A]' : 'text-[#334155]'
                        }`}
                      >
                        {item.label}
                        {isAuto && (
                          <span className="ml-2 text-xs font-normal text-[#059669]">
                            Verified
                          </span>
                        )}
                      </p>
                      <p className="text-xs leading-relaxed text-[#64748B]">{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-[#E2E8F0] bg-white p-6 space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#0F172A]">
              Learning Outcomes
            </h2>
            <p className="text-xs leading-relaxed text-[#64748B]">
              After finishing these five steps, you will know how to:
            </p>
            <ul className="space-y-2 text-sm text-[#334155]">
              <li>Connect a hosted AI model to your own web app.</li>
              <li>Structure and send prompts securely through an API.</li>
              <li>Render formatted AI responses with loading and error states.</li>
              <li>Customize chatbot behavior using system instructions.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
