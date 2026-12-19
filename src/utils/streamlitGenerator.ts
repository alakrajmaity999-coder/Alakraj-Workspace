import type { AssistantPersona } from '../types';

export type StreamlitTemplateMode = 'chat' | 'form';

interface GeneratorOptions {
  persona: AssistantPersona;
  appTitle: string;
  subtitle: string;
  systemInstruction: string;
  mode: StreamlitTemplateMode;
}

function escapePythonTripleQuotes(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"""/g, '\\"\\"\\"');
}

function escapePythonDoubleQuotes(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
}

export function generateAppPy(options: GeneratorOptions): string {
  const title = escapePythonDoubleQuotes(options.appTitle.trim() || options.persona.appTitle);
  const subtitle = escapePythonDoubleQuotes(options.subtitle.trim() || options.persona.subtitle);
  const greeting = escapePythonDoubleQuotes(options.persona.greeting);
  const systemPrompt = escapePythonTripleQuotes(options.systemInstruction.trim());
  const starterSample = escapePythonDoubleQuotes(options.persona.starterPrompts[0] || 'How can you help me today?');

  if (options.mode === 'form') {
    return `"""
${title} — Beginner Form Version (Steps 1–5)
Run with: streamlit run app.py
"""

import os
import streamlit as st
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Step 3: Load your Gemini API key from the local .env file
load_dotenv()
API_KEY = os.environ.get("GEMINI_API_KEY")

# Step 5: Customized System Instruction (Prompt Engineering)
SYSTEM_PROMPT = """${systemPrompt}"""

# Step 2: Create the User Interface
st.set_page_config(page_title="${title}", page_icon="💬", layout="centered")
st.title("${title}")
st.caption("${subtitle}")

if not API_KEY:
    st.error("Missing GEMINI_API_KEY. Create a .env file and add your key from Google AI Studio.")
    st.stop()

client = genai.Client(api_key=API_KEY)

user_question = st.text_area(
    "Ask your assistant",
    placeholder="${starterSample}",
    height=110,
)

if st.button("Ask Assistant", type="primary"):
    if not user_question.strip():
        st.warning("Please enter a question before submitting.")
    else:
        # Step 4: Send prompt to Gemini and display the response
        try:
            with st.spinner("Generating response..."):
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=user_question.strip(),
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_PROMPT,
                    ),
                )
            st.subheader("Assistant Response")
            st.markdown(response.text or "No response text returned.")
        except Exception as exc:
            st.error(f"Could not reach Gemini API: {exc}")
`;
  }

  return `"""
${title} — Multi-Turn Chat Version
Run with: streamlit run app.py
"""

import os
import streamlit as st
from dotenv import load_dotenv
from google import genai
from google.genai import types

# Load environment variables from your local .env file
load_dotenv()
API_KEY = os.environ.get("GEMINI_API_KEY")

# Customized System Instruction (defines role, tone, and boundaries)
SYSTEM_PROMPT = """${systemPrompt}"""

st.set_page_config(page_title="${title}", page_icon="💬", layout="centered")
st.title("${title}")
st.caption("${subtitle}")

if not API_KEY:
    st.error("Missing GEMINI_API_KEY. Create a .env file with GEMINI_API_KEY=your_key and restart Streamlit.")
    st.stop()

# Initialize Gemini client once
@st.cache_resource
def get_client(key: str) -> genai.Client:
    return genai.Client(api_key=key)

client = get_client(API_KEY)

# Keep conversation history inside Streamlit session state
if "messages" not in st.session_state:
    st.session_state.messages = [
        {"role": "assistant", "content": "${greeting}"}
    ]

with st.sidebar:
    st.subheader("Controls")
    st.write("Persona: ${escapePythonDoubleQuotes(options.persona.name)}")
    if st.button("Clear Conversation"):
        st.session_state.messages = [
            {"role": "assistant", "content": "${greeting}"}
        ]
        st.rerun()

# Render previous chat messages
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# Wait for user input
prompt = st.chat_input("${starterSample}")
if prompt:
    st.session_state.messages.append({"role": "user", "content": prompt})
    with st.chat_message("user"):
        st.markdown(prompt)

    # Convert history to Gemini Content format for multi-turn memory
    history_contents = [
        types.Content(
            role="model" if msg["role"] == "assistant" else "user",
            parts=[types.Part.from_text(text=msg["content"])],
        )
        for msg in st.session_state.messages
    ]

    with st.chat_message("assistant"):
        try:
            with st.spinner("Thinking..."):
                response = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=history_contents,
                    config=types.GenerateContentConfig(
                        system_instruction=SYSTEM_PROMPT,
                    ),
                )
            reply_text = response.text or "I could not generate a reply. Please try rephrasing."
            st.markdown(reply_text)
            st.session_state.messages.append({"role": "assistant", "content": reply_text})
        except Exception as exc:
            st.error(f"API error: {exc}")
`;
}

export function generateRequirementsTxt(): string {
  return `streamlit>=1.40.0
google-genai>=1.0.0
python-dotenv>=1.0.0
`;
}

export function generateEnvExample(): string {
  return `# Copy this file to ".env" and insert your key from Google AI Studio.
# Never commit your real .env file to GitHub.
GEMINI_API_KEY=your_gemini_api_key_here
`;
}

export function generateReadmeMd(options: GeneratorOptions): string {
  return `# ${options.appTitle}

${options.subtitle}

Built for **Project 1 — AI Personal Assistant Chatbot** using **Python**, **Streamlit**, and the **Gemini API**.

## Active Persona
- **Role:** ${options.persona.name}
- **Focus:** ${options.persona.focusArea}

## Quick Start

1. **Create and activate a virtual environment**
   \`\`\`bash
   python -m venv .venv
   # Mac / Linux:
   source .venv/bin/activate
   # Windows PowerShell:
   .venv\\Scripts\\Activate.ps1
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

3. **Configure your API key**
   - Copy \`.env.example\` to \`.env\`.
   - Create a Gemini API key in Google AI Studio and paste it after \`GEMINI_API_KEY=\`.
   - Keep \`.env\` out of version control by adding \`.env\` to \`.gitignore\`.

4. **Launch the app**
   \`\`\`bash
   streamlit run app.py
   \`\`\`

## Customizing Your Assistant
Open \`app.py\` and edit the \`SYSTEM_PROMPT\` string to adjust tone, formatting, domain rules, or safety boundaries—no model retraining needed.
`;
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
