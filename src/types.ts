export type WorkspaceTab = 'studio' | 'guide' | 'visualizer' | 'code';

export type ThinkingLevel = 'minimal' | 'low' | 'medium' | 'high';

export type PersonaId =
  | 'career'
  | 'travel'
  | 'recipe'
  | 'interview'
  | 'fitness'
  | 'wellness'
  | 'custom';

export interface AssistantPersona {
  id: PersonaId;
  name: string;
  shortLabel: string;
  appTitle: string;
  subtitle: string;
  focusArea: string;
  greeting: string;
  systemInstruction: string;
  starterPrompts: string[];
  sampleUserMessage: string;
  sampleAssistantReply: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
  error?: boolean;
}

export interface ChatThread {
  id: string;
  personaId: PersonaId;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ApiTrace {
  id: string;
  timestamp: string;
  personaName: string;
  endpoint: string;
  model: string;
  status: number;
  latencyMs: number;
  historyTurns: number;
  thinkingLevel: ThinkingLevel;
  requestPayloadPreview: {
    model: string;
    system_instruction: string;
    generation_config: {
      thinking_level: ThinkingLevel;
    };
    store: boolean;
    input_turns: number;
    latest_user_message: string;
  };
  responsePayloadPreview: {
    status: string;
    output_text_length: number;
    output_steps: number;
    output_preview: string;
  };
}

export interface CurriculumStep {
  id: number;
  shortTitle: string;
  title: string;
  objective: string;
  summary: string;
  bullets: string[];
  keyConcepts?: Array<{ question: string; answer: string }>;
  commandBlock?: {
    label: string;
    commands: string;
  };
  codeSnippet?: {
    filename: string;
    code: string;
    note: string;
  };
  checkpoint: string;
}

export interface DeliverableItem {
  id: string;
  label: string;
  description: string;
  autoCheckKey?: 'hasChat' | 'hasCustomPrompt' | 'hasExported';
}
