<template>
  <div class="container">
    <div class="page-header">
      <h1>MindCare AI Assistant</h1>
      <p>Ask questions about mental health resources, self-care strategies, or how to find support.</p>
    </div>

    <div class="chat-layout">
      <div class="chat-box" role="main">
        <div class="chat-disclaimer" role="note">
          <strong>Important:</strong> This AI assistant provides general information only and is not a substitute for professional mental health care.
          If you are in crisis, call <strong>Lifeline 13 11 14</strong>.
        </div>

        <div
          class="chat-messages"
          ref="messagesEl"
          aria-live="polite"
          aria-label="Chat conversation"
          role="log"
        >
          <div
            v-for="(msg, i) in messages"
            :key="i"
            class="chat-msg"
            :class="msg.role === 'user' ? 'chat-msg-user' : 'chat-msg-ai'"
          >
            <span class="chat-avatar" aria-hidden="true">{{ msg.role === 'user' ? '👤' : '🤖' }}</span>
            <div class="chat-bubble" v-html="sanitize(msg.content)"></div>
          </div>

          <div v-if="thinking" class="chat-msg chat-msg-ai">
            <span class="chat-avatar" aria-hidden="true">🤖</span>
            <div class="chat-bubble chat-thinking" aria-label="AI is thinking">
              <span></span><span></span><span></span>
            </div>
          </div>
        </div>

        <form class="chat-input-row" @submit.prevent="sendMessage" aria-label="Send message">
          <label for="chat-input" class="sr-only">Type your message</label>
          <input
            id="chat-input"
            type="text"
            v-model.trim="inputText"
            placeholder="Ask me about mental health…"
            :disabled="thinking"
            autocomplete="off"
            maxlength="500"
          >
          <button type="submit" class="btn" :disabled="!inputText || thinking" aria-label="Send">
            Send
          </button>
        </form>

        <p class="chat-char-count" aria-live="polite">{{ inputText.length }}/500</p>
      </div>

      <aside class="chat-sidebar">
        <h2>Suggested Topics</h2>
        <ul class="suggestion-list" role="list">
          <li v-for="s in suggestions" :key="s" role="listitem">
            <button class="suggestion-btn" @click="useSuggestion(s)" :disabled="thinking">{{ s }}</button>
          </li>
        </ul>

        <div class="chat-resources">
          <h3>Helpful Resources</h3>
          <ul>
            <li><a href="https://www.beyondblue.org.au" target="_blank" rel="noopener">Beyond Blue</a></li>
            <li><a href="https://www.headspace.com.au" target="_blank" rel="noopener">headspace</a></li>
            <li><a href="https://www.blackdoginstitute.org.au" target="_blank" rel="noopener">Black Dog Institute</a></li>
            <li><a href="https://www.smiling mind.com.au" target="_blank" rel="noopener">Smiling Mind</a></li>
          </ul>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick } from 'vue'

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY
const API_BASE = import.meta.env.VITE_OPENAI_BASE_URL || 'https://api.openai.com'
const API_URL = `${API_BASE}/v1/chat/completions`
const API_MODEL = import.meta.env.VITE_OPENAI_MODEL || 'gpt-3.5-turbo'

const messages = ref([
  {
    role: 'assistant',
    content: "Hello! I'm the MindCare AI assistant. I can help answer questions about mental health, self-care strategies, and how to find support services. How can I help you today?",
  },
])
const inputText = ref('')
const thinking = ref(false)
const messagesEl = ref(null)

const SYSTEM_PROMPT = `You are a compassionate mental health information assistant for MindCare, an Australian mental health charity.
Your role is to provide general information about mental health, coping strategies, and support resources.
Always remind users that you are not a substitute for professional care.
Keep responses concise (2-3 paragraphs max).
If someone expresses crisis or suicidal thoughts, always refer them to Lifeline (13 11 14) immediately.
Focus on Australian resources and context when relevant.`

const suggestions = [
  'What are signs of anxiety?',
  'How can I manage stress?',
  'Tips for better sleep',
  'What is CBT therapy?',
  'How to help a friend with depression',
  'Finding a psychologist in Australia',
]

function sanitize(text) {
  const el = document.createElement('div')
  el.textContent = text
  return el.innerHTML.replace(/\n/g, '<br>')
}

async function sendMessage() {
  if (!inputText.value || thinking.value) return

  const userMsg = inputText.value
  inputText.value = ''
  messages.value.push({ role: 'user', content: userMsg })
  thinking.value = true
  await scrollToBottom()

  try {
    if (!API_KEY) {
      // Demo fallback when API key not configured
      await new Promise(r => setTimeout(r, 800))
      messages.value.push({
        role: 'assistant',
        content: "I'm currently running in demo mode (no Gemini API key configured). In production, I would provide helpful mental health information here. For now, please visit Beyond Blue at beyondblue.org.au or call Lifeline on 13 11 14 for support.",
      })
      return
    }

    const history = messages.value.map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.content,
    }))

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: API_MODEL,
        messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...history],
        max_tokens: 400,
        temperature: 0.7,
      }),
    })

    if (!response.ok) throw new Error('API request failed')
    const data = await response.json()
    const reply = data.choices?.[0]?.message?.content || 'Sorry, I could not generate a response.'
    messages.value.push({ role: 'assistant', content: reply })
  } catch {
    messages.value.push({
      role: 'assistant',
      content: 'Sorry, something went wrong. Please try again, or call Lifeline on 13 11 14 for immediate support.',
    })
  } finally {
    thinking.value = false
    await scrollToBottom()
  }
}

function useSuggestion(text) {
  inputText.value = text
  sendMessage()
}

async function scrollToBottom() {
  await nextTick()
  if (messagesEl.value) {
    messagesEl.value.scrollTop = messagesEl.value.scrollHeight
  }
}
</script>
