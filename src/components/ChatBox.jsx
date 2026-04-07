import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Copy, ThumbsUp, ThumbsDown, RotateCcw, Zap } from 'lucide-react'
import { chatAPI, MOCK_DELAY } from '../services/api'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const MOCK_RESPONSES = [
  "Based on the documents in your knowledge base, I found several relevant sections. The Q4 Financial Report indicates a **23% increase in revenue** compared to Q3, driven primarily by enterprise sales growth in the APAC region.\n\nKey highlights:\n- Revenue: $4.2M (+23% QoQ)\n- Gross margin: 68% (up from 64%)\n- Enterprise customers: 142 (up from 118)",
  "According to the Product Roadmap document, the following features are planned for Q2 2025:\n\n1. **Multi-modal document support** — images, tables, and diagrams\n2. **Streaming responses** — real-time answer generation\n3. **Custom model fine-tuning** — domain-specific embeddings\n4. **Advanced analytics** — query heatmaps and usage patterns\n\nThe technical specification mentions that multi-modal support will require upgrading the vector database infrastructure.",
  "The Employee Handbook outlines the refund policy as follows:\n\nCustomers may request a full refund within **30 days** of purchase if the service does not meet their requirements. Refunds are processed within 5-7 business days. Enterprise contracts have separate SLA terms defined in their individual agreements.\n\nFor technical issues causing downtime exceeding the SLA threshold (99.9% uptime), customers are eligible for service credits as outlined in Section 8.3.",
  "I've analyzed the compliance requirements from the Legal Contract. Here are the key obligations:\n\n- **GDPR Compliance**: Data must be stored within EU boundaries for EU customers\n- **SOC 2 Type II**: Annual audit required by Q3 each year\n- **Data Retention**: Customer data retained for maximum 7 years\n- **Incident Response**: Security incidents must be reported within 72 hours\n\nWould you like me to elaborate on any specific requirement?",
]

const SUGGESTED_PROMPTS = [
  "Summarize the Q4 financial report",
  "What are the key risks mentioned?",
  "List compliance requirements",
  "What's the product roadmap for 2025?",
]

function MessageBubble({ msg, isUser }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.content)
    setCopied(true)
    toast.success('Copied to clipboard')
    setTimeout(() => setCopied(false), 2000)
  }

  const formatContent = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-volt-300">$1</strong>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n/g, '<br/>')
      .replace(/^(\d+\.) /gm, '<span class="text-volt-400">$1</span> ')
      .replace(/^- /gm, '<span class="text-volt-400">•</span> ')
  }

  return (
    <div className={`flex gap-3 group ${isUser ? 'flex-row-reverse' : ''} chat-message-${isUser ? 'user' : 'bot'}`}>
      <div className={`w-8 h-8 rounded-xl flex-shrink-0 flex items-center justify-center ${
        isUser
          ? 'bg-gradient-to-br from-volt-400/30 to-aurora-blue/30 border border-volt-400/20'
          : 'bg-ink-800 border border-ink-700'
      }`}>
        {isUser
          ? <User size={14} className="text-volt-300" />
          : <Zap size={14} className="text-volt-400" fill="currentColor" />
        }
      </div>

      <div className={`flex flex-col gap-1 max-w-[75%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
          isUser
            ? 'bg-volt-400/15 border border-volt-400/20 text-ink-100 rounded-tr-sm'
            : 'bg-ink-800/80 border border-ink-700/60 text-ink-200 rounded-tl-sm'
        }`}>
          {isUser ? (
            <p>{msg.content}</p>
          ) : (
            <div
              dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
              className="prose-invert"
            />
          )}
        </div>

        <div className={`flex items-center gap-2 px-1 ${isUser ? 'flex-row-reverse' : ''}`}>
          <span className="text-ink-600 text-[10px] font-mono">
            {format(new Date(msg.timestamp), 'HH:mm')}
          </span>
          {!isUser && (
            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={handleCopy} className="w-6 h-6 rounded-md flex items-center justify-center text-ink-500 hover:text-ink-300 hover:bg-ink-700 transition-all" title="Copy">
                <Copy size={11} />
              </button>
              <button className="w-6 h-6 rounded-md flex items-center justify-center text-ink-500 hover:text-volt-400 hover:bg-ink-700 transition-all" title="Good response">
                <ThumbsUp size={11} />
              </button>
              <button className="w-6 h-6 rounded-md flex items-center justify-center text-ink-500 hover:text-red-400 hover:bg-ink-700 transition-all" title="Bad response">
                <ThumbsDown size={11} />
              </button>
            </div>
          )}
        </div>

        {msg.sources?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1">
            {msg.sources.map((src, i) => (
              <span key={i} className="tag bg-ink-800 text-ink-400 border border-ink-700/50">
                <span className="w-1.5 h-1.5 rounded-full bg-volt-400 inline-block" />
                {src}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-xl bg-ink-800 border border-ink-700 flex items-center justify-center flex-shrink-0">
        <Zap size={14} className="text-volt-400 animate-pulse-slow" fill="currentColor" />
      </div>
      <div className="bg-ink-800/80 border border-ink-700/60 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center h-4">
          {[0,1,2].map(i => (
            <div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-volt-400"
              style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default function ChatBox() {
  const { user } = useAuth()
  const [messages, setMessages] = useState([
    {
      id: '0',
      role: 'assistant',
      content: "Hello! I'm NeuralBase AI. I can answer questions based on your uploaded documents. What would you like to know?",
      timestamp: new Date().toISOString(),
      sources: [],
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedDocs, setSelectedDocs] = useState([])
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const sendMessage = async (content = input.trim()) => {
    if (!content || loading) return
    setInput('')

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      await MOCK_DELAY(1200 + Math.random() * 800)
      // Real: const res = await chatAPI.ask({ query: content, document_ids: selectedDocs })
      const mockContent = MOCK_RESPONSES[Math.floor(Math.random() * MOCK_RESPONSES.length)]
      const botMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: mockContent,
        timestamp: new Date().toISOString(),
        sources: ['Q4-Financial-Report.pdf', 'Product-Roadmap-2025.docx'].slice(0, Math.ceil(Math.random() * 2)),
      }
      setMessages(prev => [...prev, botMsg])
    } catch (err) {
      toast.error('Failed to get response. Please try again.')
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([{
      id: '0',
      role: 'assistant',
      content: "Hello! I'm NeuralBase AI. I can answer questions based on your uploaded documents. What would you like to know?",
      timestamp: new Date().toISOString(),
      sources: [],
    }])
  }

  return (
    <div className="flex flex-col h-full">
      {/* Chat window */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
        {messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} isUser={msg.role === 'user'} />
        ))}
        {loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Suggested prompts — shown when only 1 message */}
      {messages.length === 1 && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-2">
          {SUGGESTED_PROMPTS.map(prompt => (
            <button
              key={prompt}
              onClick={() => sendMessage(prompt)}
              className="text-left p-3 rounded-xl bg-ink-800/60 border border-ink-700/50 hover:border-volt-400/30 hover:bg-ink-800 text-ink-400 hover:text-ink-200 text-xs transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="px-4 pb-4">
        <div className="flex items-end gap-2 bg-ink-800/80 border border-ink-700/60 hover:border-ink-600 focus-within:border-volt-400/50 rounded-2xl p-2 transition-all">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything about your documents…"
            rows={1}
            disabled={loading}
            className="flex-1 bg-transparent text-ink-100 placeholder-ink-500 text-sm resize-none outline-none px-2 py-1.5 max-h-36 disabled:opacity-50"
            style={{ lineHeight: '1.5' }}
          />
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {messages.length > 1 && (
              <button
                onClick={clearChat}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-ink-500 hover:text-ink-300 hover:bg-ink-700 transition-all"
                title="Clear chat"
              >
                <RotateCcw size={15} />
              </button>
            )}
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-xl bg-volt-400 flex items-center justify-center text-ink-950 hover:bg-volt-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-glow active:scale-95"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </div>
        <p className="text-ink-600 text-[10px] text-center mt-2">
          Press <kbd className="font-mono bg-ink-800 px-1 rounded">Enter</kbd> to send · <kbd className="font-mono bg-ink-800 px-1 rounded">Shift+Enter</kbd> for new line
        </p>
      </div>
    </div>
  )
}
