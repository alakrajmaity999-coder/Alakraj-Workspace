import { useMemo, useState } from 'react';
import { Check, Copy, Download, Terminal } from 'lucide-react';
import type { AssistantPersona } from '../types';
import {
  downloadTextFile,
  generateAppPy,
  generateEnvExample,
  generateReadmeMd,
  generateRequirementsTxt,
  type StreamlitTemplateMode,
} from '../utils/streamlitGenerator';

interface StreamlitCodeViewProps {
  activePersona: AssistantPersona;
  appTitle: string;
  subtitle: string;
  systemInstruction: string;
  onExported: () => void;
}

type FileKey = 'app.py' | 'requirements.txt' | '.env.example' | 'README.md';

export function StreamlitCodeView({
  activePersona,
  appTitle,
  subtitle,
  systemInstruction,
  onExported,
}: StreamlitCodeViewProps) {
  const [mode, setMode] = useState<StreamlitTemplateMode>('chat');
  const [selectedFile, setSelectedFile] = useState<FileKey>('app.py');
  const [copied, setCopied] = useState(false);

  const files = useMemo<Record<FileKey, string>>(() => {
    const opts = {
      persona: activePersona,
      appTitle,
      subtitle,
      systemInstruction,
      mode,
    };
    return {
      'app.py': generateAppPy(opts),
      'requirements.txt': generateRequirementsTxt(),
      '.env.example': generateEnvExample(),
      'README.md': generateReadmeMd(opts),
    };
  }, [activePersona, appTitle, subtitle, systemInstruction, mode]);

  const activeContent = files[selectedFile];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      onExported();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    downloadTextFile(selectedFile, activeContent);
    onExported();
  };

  const fileList: Array<{ key: FileKey; note: string }> = [
    { key: 'app.py', note: 'Main Streamlit app' },
    { key: 'requirements.txt', note: 'Python packages' },
    { key: '.env.example', note: 'API key template' },
    { key: 'README.md', note: 'Setup instructions' },
  ];

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-[#64748B]">
            Synced with {appTitle.trim() || activePersona.appTitle} · {activePersona.name}
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-[#0F172A]">
            Ready-to-run Streamlit project files
          </h1>
        </div>

        {/* Version Mode Toggle */}
        <div className="flex items-center gap-1 rounded-lg bg-[#E2E8F0]/70 p-1 shrink-0 w-fit">
          <button
            type="button"
            onClick={() => setMode('chat')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
              mode === 'chat'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Full Chat UI
          </button>
          <button
            type="button"
            onClick={() => setMode('form')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
              mode === 'form'
                ? 'bg-white text-[#0F172A] shadow-xs'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Beginner Form UI
          </button>
        </div>
      </div>

      {/* Main Code Explorer */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left File List + Run Guide */}
        <div className="space-y-5 lg:col-span-3">
          <div className="rounded-xl border border-[#E2E8F0] bg-white p-3 space-y-1">
            {fileList.map((file) => {
              const isSelected = selectedFile === file.key;
              return (
                <button
                  key={file.key}
                  type="button"
                  onClick={() => setSelectedFile(file.key)}
                  className={`flex w-full flex-col items-start rounded-lg px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#0284C7] ${
                    isSelected
                      ? 'bg-[#F0F9FF] text-[#0369A1]'
                      : 'text-[#334155] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span className="font-mono text-sm font-medium">{file.key}</span>
                  <span className="text-xs text-[#64748B]">{file.note}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
              <Terminal className="h-4 w-4 text-[#0284C7]" />
              Run in VS Code
            </div>
            <ol className="space-y-2 text-xs leading-relaxed text-[#475569]">
              <li>1. Save all four files into a new project folder.</li>
              <li>2. Run <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[#0F172A]">pip install -r requirements.txt</code>.</li>
              <li>3. Copy <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[#0F172A]">.env.example</code> to <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[#0F172A]">.env</code> and add your key locally.</li>
              <li>4. Launch with <code className="rounded bg-[#F1F5F9] px-1 py-0.5 font-mono text-[#0F172A]">streamlit run app.py</code>.</li>
            </ol>
          </div>
        </div>

        {/* Right Code Viewer */}
        <section className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] text-[#F8FAFC] lg:col-span-9">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm font-medium text-white">{selectedFile}</span>
              <span className="hidden sm:inline text-xs text-[#94A3B8] tabular-nums">
                {activeContent.split('\n').length} lines
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#F8FAFC] transition-colors hover:bg-white/10 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[#34D399]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copied ? 'Copied' : 'Copy Code'}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0284C7] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#0369A1] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#38BDF8]"
              >
                <Download className="h-3.5 w-3.5" />
                Download {selectedFile}
              </button>
            </div>
          </div>
          <pre className="max-h-[620px] overflow-auto p-5 font-mono text-[13px] leading-relaxed studio-scroll">
            <code>{activeContent}</code>
          </pre>
        </section>
      </div>
    </div>
  );
}
