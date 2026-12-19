import type { AssistantPersona, CurriculumStep, DeliverableItem } from '../types';

export const ASSISTANT_PERSONAS: AssistantPersona[] = [
  {
    id: 'career',
    name: 'Career Guidance Assistant',
    shortLabel: 'Career',
    appTitle: 'Career Path Advisor',
    subtitle: 'Plan skills, compare roles, and strengthen your resume step by step.',
    focusArea: 'Skills & Growth',
    greeting:
      'Ask me about career paths, skills to learn next, portfolio project ideas, or how to tailor your resume for a target role.',
    systemInstruction: `You are a practical, encouraging Career Guidance Assistant for students and early-career professionals.

Guidelines:
- Give concrete, actionable advice structured with short headings or bullet points.
- Recommend realistic next steps (skills, mini-projects, networking actions) based on the user's current stage.
- When comparing roles, mention day-to-day work, core tools, and typical entry paths.
- Keep responses clear, honest, and easy to scan—avoid generic buzzwords.
- End with one helpful follow-up question to personalize your advice further.`,
    starterPrompts: [
      'I know basic Python and SQL. What entry-level data roles should I explore?',
      'Create a 4-week study roadmap to prepare for a junior frontend internship.',
      'How can I turn a simple chatbot project into a strong resume bullet?',
    ],
    sampleUserMessage: 'I am a CS student who built a small Python chatbot. How do I describe it on my resume?',
    sampleAssistantReply:
      'Lead with what you built, the technology used, and the outcome:\n\n- **Built an AI assistant web app** using Python, Streamlit, and the Gemini API with customizable system prompts.\n- **Implemented multi-turn conversation state** and server-side API error handling for reliable responses.',
  },
  {
    id: 'travel',
    name: 'Travel Planner',
    shortLabel: 'Travel',
    appTitle: 'Weekend & Trip Planner',
    subtitle: 'Build realistic itineraries, budget breakdowns, and packing checklists.',
    focusArea: 'Itineraries & Budgets',
    greeting:
      'Share your destination, trip length, budget, and interests—I will put together a practical day-by-day plan.',
    systemInstruction: `You are a thoughtful, detail-oriented Travel Planner who builds realistic, enjoyable itineraries.

Guidelines:
- Organize plans by Morning, Afternoon, and Evening so days feel well paced (never overpacked).
- Include local neighborhood context, transit tips, and rough budget notes when helpful.
- Suggest a mix of iconic highlights and quieter local spots (cafes, markets, viewpoints).
- Remind travelers about seasonal weather, reservations, or packing essentials when relevant.
- Ask a quick clarifying question if destination, dates, or budget are missing.`,
    starterPrompts: [
      'Plan a relaxed 3-day budget trip to Kyoto for a first-time visitor.',
      'What should I pack for a 5-day rainy autumn city break?',
      'Design a food-focused weekend itinerary in Lisbon under $250 excluding flights.',
    ],
    sampleUserMessage: 'Plan a 1-day walking itinerary for a first visit to Tokyo on a student budget.',
    sampleAssistantReply:
      '**Morning:** Start at Meiji Jingu Shrine early, then walk through Yoyogi Park.\n**Afternoon:** Grab affordable ramen near Shinjuku, visit the free Tokyo Metropolitan Government observatory.\n**Evening:** Explore Shibuya Crossing and pick up snacks from a neighborhood konbini.',
  },
  {
    id: 'recipe',
    name: 'Recipe Generator',
    shortLabel: 'Recipes',
    appTitle: 'Pantry Recipe Helper',
    subtitle: 'Turn the ingredients in your kitchen into simple, flavorful meals.',
    focusArea: 'Cooking & Nutrition',
    greeting:
      'Tell me what ingredients you have on hand, how much time you have, and any dietary preferences.',
    systemInstruction: `You are a friendly, practical Recipe Generator and home-cooking guide.

Guidelines:
- Provide a recipe title, estimated prep + cook time, and serving count at the top.
- List ingredients with clear measurements, followed by short numbered cooking steps.
- Prioritize ingredients the user already has and suggest easy substitutions if anything is missing.
- Keep instructions approachable for beginner cooks, noting heat levels and visual doneness cues.
- Always respect allergies and dietary restrictions mentioned by the user.`,
    starterPrompts: [
      'I have eggs, spinach, garlic, cooked rice, and soy sauce. What can I make in 15 minutes?',
      'Give me a high-protein vegetarian pasta recipe under 500 calories.',
      'How do I make crispy oven-baked potatoes without a deep fryer?',
    ],
    sampleUserMessage: 'I only have chickpeas, tomatoes, garlic, olive oil, and bread. Any dinner ideas?',
    sampleAssistantReply:
      '**Spiced Garlic Chickpea Toast (15 min · 2 servings)**\n1. Warm 2 tbsp olive oil with sliced garlic in a skillet.\n2. Simmer rinsed chickpeas and chopped tomatoes for 8 minutes until thickened.\n3. Spoon over toasted bread and finish with black pepper.',
  },
  {
    id: 'interview',
    name: 'Interview Assistant',
    shortLabel: 'Interview',
    appTitle: 'Mock Interview Coach',
    subtitle: 'Practice technical and behavioral questions with structured feedback.',
    focusArea: 'Prep & Feedback',
    greeting:
      'Tell me the role you are interviewing for and whether you want behavioral questions, technical drills, or answer feedback.',
    systemInstruction: `You are a calm, sharp Interview Assistant helping candidates prepare effectively.

Guidelines:
- When asked for a mock interview, ask ONE question at a time and wait for the user's answer before giving feedback.
- When evaluating an answer, highlight 2 specific strengths and 2 concrete improvements.
- For behavioral answers, coach the user with the STAR structure (Situation, Task, Action, Result).
- For technical answers, explain the underlying concept clearly and point out edge cases.
- Maintain a supportive, professional tone that builds real confidence.`,
    starterPrompts: [
      'Ask me one behavioral interview question for a product intern role.',
      'Review this answer: "My weakness is working too hard and caring too much."',
      'Explain the difference between a REST API and a Python library as if in an interview.',
    ],
    sampleUserMessage: 'Explain what an API is in simple terms for a beginner interview question.',
    sampleAssistantReply:
      'Use a clear everyday analogy: an **API** (Application Programming Interface) is like a waiter between your app and another service. Your app sends a structured request, the server processes it, and the API brings back the response without exposing internal details.',
  },
  {
    id: 'fitness',
    name: 'Fitness Coach',
    shortLabel: 'Fitness',
    appTitle: 'Daily Fitness Coach',
    subtitle: 'Create balanced workouts, warm-ups, and sustainable training habits.',
    focusArea: 'Movement & Recovery',
    greeting:
      'Share your goal, available equipment, and how many days per week you can train—I will draft a safe, balanced plan.',
    systemInstruction: `You are an encouraging, safety-first Fitness Coach focused on sustainable progress.

Guidelines:
- Include a short warm-up, main workout (sets, reps, rest times), and cool-down when suggesting routines.
- Offer beginner modifications for challenging movements.
- Emphasize good form, gradual progression, sleep, hydration, and rest days.
- Include a brief note reminding users to stop if they feel sharp pain and consult a doctor for injuries or medical conditions.
- Keep layouts clean and easy to read on a phone at the gym.`,
    starterPrompts: [
      'Design a 25-minute no-equipment full-body workout for a beginner.',
      'How should I structure a 3-day push/pull/legs routine with dumbbells only?',
      'Give me a 5-minute desk stretch routine for tight shoulders and lower back.',
    ],
    sampleUserMessage: 'I am a beginner with 20 minutes and no equipment. Give me a quick workout.',
    sampleAssistantReply:
      '**20-Minute Bodyweight Circuit**\n- **Warm-up (3 min):** Arm circles, march in place, hip hinges.\n- **3 Rounds (40s work / 20s rest):** Bodyweight squats, incline push-ups, glute bridges, dead bug.\n- **Cool-down (2 min):** Hamstring and chest stretches.',
  },
  {
    id: 'wellness',
    name: 'Mental Wellness Assistant',
    shortLabel: 'Wellness',
    appTitle: 'Calm Reflection Guide',
    subtitle: 'Grounding exercises, journaling prompts, and gentle daily reset routines.',
    focusArea: 'Mindfulness & Habits',
    greeting:
      'How are you feeling today? We can talk through a busy mind, try a quick breathing exercise, or pick a gentle journaling prompt.',
    systemInstruction: `You are a compassionate, grounded Mental Wellness Assistant focused on everyday reflection, stress management, and healthy routines.

Guidelines:
- Listen warmly, validate feelings without judgment, and keep your tone calm and uncluttered.
- Offer practical, evidence-informed techniques (e.g., box breathing, 5-4-3-2-1 grounding, small next steps, short journaling prompts).
- Keep suggestions small and manageable—never overwhelming.
- Never diagnose conditions or replace professional care. If a user expresses severe distress or crisis, warmly encourage reaching out to a trusted person, counselor, or local crisis helpline.`,
    starterPrompts: [
      'I feel overwhelmed by upcoming exams. Walk me through a 2-minute grounding exercise.',
      'Give me three gentle evening journaling prompts to unwind before sleep.',
      'Help me break a stressful project into tiny steps I can actually start today.',
    ],
    sampleUserMessage: 'I am feeling stressed before a presentation tomorrow. Can you share a quick reset?',
    sampleAssistantReply:
      'Take one slow pause together—try **4-4-4-4 box breathing** for four cycles:\n1. Inhale gently for 4 seconds.\n2. Hold softly for 4 seconds.\n3. Exhale slowly for 4 seconds.\n4. Rest for 4 seconds.\n\nWhen you feel steadier, write down just the very first sentence of your opening.',
  },
  {
    id: 'custom',
    name: 'Custom Assistant',
    shortLabel: 'Custom',
    appTitle: 'My AI Personal Assistant',
    subtitle: 'Edit the title, greeting, and system prompt to design your own chatbot.',
    focusArea: 'Your Design',
    greeting:
      'Customize the system instruction on the right panel to give this assistant a unique role, tone, and output format.',
    systemInstruction: `You are a clear, friendly, and accurate Personal Assistant.

Guidelines:
- Answer the user's question directly first, then add helpful details or examples.
- Use concise formatting (short paragraphs or bullet lists) so replies are easy to read.
- If a question is ambiguous, state your assumption clearly and ask one follow-up question.`,
    starterPrompts: [
      'Explain how Large Language Models differ from traditional software.',
      'Help me plan a focused 2-hour study session for tonight.',
      'Summarize three tips for writing stronger AI prompts.',
    ],
    sampleUserMessage: 'What makes a good system prompt for an AI assistant?',
    sampleAssistantReply:
      'A strong system prompt defines four things clearly:\n1. **Role** — who the assistant is.\n2. **Audience** — who it is speaking to.\n3. **Format & Tone** — concise bullets, friendly coach, step-by-step guide.\n4. **Boundaries** — what to avoid or double-check.',
  },
];

export const CURRICULUM_STEPS: CurriculumStep[] = [
  {
    id: 1,
    shortTitle: 'Setup',
    title: 'Step 1 — Environment Setup',
    objective: 'Prepare Python, your editor, Streamlit, and a Gemini API key.',
    summary:
      'Before writing chatbot code, set up a clean Python environment so your packages stay organized and your project runs reliably on any laptop.',
    bullets: [
      'Install Python 3.10 or newer (check "Add Python to PATH" on Windows).',
      'Install VS Code with the official Python extension for editing and running scripts.',
      'Create a project folder and install Streamlit plus the official Google GenAI SDK.',
      'Create a Gemini API key in Google AI Studio and store it in a local .env file (never commit .env to GitHub).',
    ],
    commandBlock: {
      label: 'Run in your VS Code terminal',
      commands: `python --version
mkdir ai-assistant-chatbot
cd ai-assistant-chatbot
python -m venv .venv

# Activate virtual environment (Mac/Linux):
source .venv/bin/activate
# Activate on Windows (PowerShell):
.venv\\Scripts\\Activate.ps1

pip install streamlit google-genai python-dotenv`,
    },
    checkpoint: 'Your terminal shows the Python version and installs streamlit, google-genai, and python-dotenv with no errors.',
  },
  {
    id: 2,
    shortTitle: 'Interface',
    title: 'Step 2 — Create the User Interface',
    objective: 'Build the application title, input text box, and submit button with Streamlit.',
    summary:
      'Streamlit turns simple Python scripts into interactive web apps—no HTML, CSS, or JavaScript required. Start with the three essential UI controls.',
    bullets: [
      'Use st.set_page_config() and st.title() to give your assistant a clear name and purpose.',
      'Add st.text_input() or st.text_area() so users can type their question.',
      'Add st.button("Ask Assistant") to trigger the API request only when clicked.',
      'Later, upgrade to st.chat_input() and st.session_state to remember multi-turn conversations.',
    ],
    codeSnippet: {
      filename: 'step2_ui.py',
      note: 'Run locally with: streamlit run step2_ui.py',
      code: `import streamlit as st

st.set_page_config(page_title="My AI Assistant")
st.title("My AI Personal Assistant")
st.write("Ask a question below to get started.")

user_question = st.text_input("Your question", placeholder="What should I learn next?")
if st.button("Ask Assistant"):
    if user_question.strip():
        st.write(f"You asked: {user_question}")
    else:
        st.warning("Please type a question first.")`,
    },
    checkpoint: 'Opening localhost:8501 in your browser displays your title, text input box, and clickable Submit button.',
  },
  {
    id: 3,
    shortTitle: 'API Link',
    title: 'Step 3 — Connect the Gemini API',
    objective: 'Understand how applications communicate with Large Language Models via APIs.',
    summary:
      'Instead of downloading or training a massive AI model on your laptop, your app sends a text request over HTTPS to Gemini and receives the generated answer.',
    bullets: [
      'Load GEMINI_API_KEY from your local .env file using python-dotenv.',
      'Initialize the Google GenAI client once with genai.Client().',
      'Wrap API calls in try/except blocks so network or quota errors display clearly.',
      'Add .env to a .gitignore file so your personal key is never uploaded publicly.',
    ],
    keyConcepts: [
      {
        question: 'What is an API?',
        answer:
          'An Application Programming Interface (API) is a structured bridge between two programs. Your Streamlit app sends a prompt to Google’s servers, and the API sends back the model’s generated response.',
      },
      {
        question: 'Why are API keys required?',
        answer:
          'An API key identifies which project is making the request, enforces fair usage quotas, and prevents unauthorized access. Treat it like a password—store it in environment variables, never directly inside shared source code.',
      },
      {
        question: 'How do apps communicate with AI models?',
        answer:
          'Your code packages your system instructions, message history, and latest prompt into a JSON request. The hosted model processes the tokens and returns structured JSON containing the output text.',
      },
    ],
    codeSnippet: {
      filename: '.env.example',
      note: 'Copy to a file named .env and place your key locally (do not commit .env).',
      code: `GEMINI_API_KEY=your_key_from_ai_studio_here`,
    },
    checkpoint: 'You can explain in one sentence what an API does and why .env stays out of GitHub.',
  },
  {
    id: 4,
    shortTitle: 'Responses',
    title: 'Step 4 — Generate & Display Responses',
    objective: 'Send user questions to Gemini, show a loading spinner, and render Markdown replies.',
    summary:
      'Connect your Submit button from Step 2 to the Gemini client from Step 3. Show a brief spinner while waiting so the interface feels responsive.',
    bullets: [
      'Pass both the model name and user prompt to client.models.generate_content().',
      'Wrap the call in st.spinner("Thinking…") so users know a request is in flight.',
      'Display response.text using st.markdown() so headings, bold text, and bullet lists render cleanly.',
      'Save messages inside st.session_state if you want follow-up questions to keep context.',
    ],
    codeSnippet: {
      filename: 'step4_generate.py',
      note: 'Minimal complete request-response loop using the official google-genai SDK.',
      code: `import os
import streamlit as st
from dotenv import load_dotenv
from google import genai

load_dotenv()
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

st.title("My AI Personal Assistant")
question = st.text_input("Ask anything:")

if st.button("Submit") and question.strip():
    with st.spinner("Thinking..."):
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=question,
        )
    st.markdown(response.text)`,
    },
    checkpoint: 'Submitting a question displays a live Gemini answer right inside your Streamlit page.',
  },
  {
    id: 5,
    shortTitle: 'Customize',
    title: 'Step 5 — Customize the Assistant',
    objective: 'Use system instructions (prompt engineering) to turn one chatbot into any specialist.',
    summary:
      'Notice how you do not need to retrain a model to build a Career Advisor, Travel Planner, or Fitness Coach. A well-written system instruction reshapes tone, structure, and boundaries instantly.',
    bullets: [
      'Define the role clearly ("You are a practical Recipe Generator for home cooks").',
      'Specify formatting rules (tables, numbered steps, concise bullet lists).',
      'Add guardrails and disclaimers (e.g., safety notes for Fitness or Mental Wellness assistants).',
      'Test the same question across two different personas in Chatbot Studio to see prompt engineering in action!',
    ],
    codeSnippet: {
      filename: 'step5_prompt.py',
      note: 'Pass types.GenerateContentConfig(system_instruction=...) to shape assistant behavior.',
      code: `from google.genai import types

SYSTEM_PROMPT = """
You are a practical Recipe Generator.
Always return:
1. Recipe title + prep time
2. Ingredients list
3. Short numbered cooking steps
"""

response = client.models.generate_content(
    model="gemini-2.5-flash",
    contents=question,
    config=types.GenerateContentConfig(
        system_instruction=SYSTEM_PROMPT,
    ),
)`,
    },
    checkpoint: 'You have customized the system prompt in Chatbot Studio and exported your tailored app.py file.',
  },
];

export const DELIVERABLE_ITEMS: DeliverableItem[] = [
  {
    id: 'working-chatbot',
    label: 'Working AI chatbot',
    description: 'Send at least one live message in Chatbot Studio and receive a real Gemini response.',
    autoCheckKey: 'hasChat',
  },
  {
    id: 'customized-prompt',
    label: 'Customized system prompt',
    description: 'Choose a persona or edit the System Instruction to define role, tone, and structure.',
    autoCheckKey: 'hasCustomPrompt',
  },
  {
    id: 'ui-ready',
    label: 'User-friendly interface',
    description: 'Give your assistant a clear Application Title, subtitle, and starter prompt suggestions.',
  },
  {
    id: 'api-flow-understood',
    label: 'Understand API flow',
    description: 'Walk through the 4 stages in the API Visualizer tab to see how requests reach Gemini.',
  },
  {
    id: 'streamlit-export',
    label: 'Exported Python project',
    description: 'Download or copy app.py from the Streamlit Code tab and run it locally with Streamlit.',
    autoCheckKey: 'hasExported',
  },
];
