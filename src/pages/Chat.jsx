import React, { useState, useEffect } from 'react'
import ChatBox from '../components/ChatBox'
import { FileText, Settings2, ChevronDown, ChevronUp, Zap } from 'lucide-react'
import { mockData, MOCK_DELAY } from '../services/api'

export default function Chat() {
  const [docs, setDocs] = useState([])
  const [selectedDocs, setSelectedDocs] = useState([])
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [temperature, setTemperature] = useState(0.3)
  const [maxTokens, setMaxTokens] = useState(512)

  useEffect(() => {
    MOCK_DELAY(400).then(() => {
      const indexed = mockData.documents.filter(d => d.status === 'indexed')
      setDocs(indexed)
      setSelectedDocs(indexed.map(d => d.id))
    })
  }, [])

  const toggleDoc = (id) => {
    setSelectedDocs(prev =>
      prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id]
    )
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-5 max-w-7xl animate-fade-in">
      {/* Chat panel */}
      <div className="flex-1 card !p-0 flex flex-col overflow-hidden min-w-0">
        {/* Chat header */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-ink-700/40 flex-shrink-0">
          <div className="w-8 h-8 rounded-xl bg-volt-400/15 border border-volt-400/20 flex items-center justify-center">
            <Zap size={15} className="text-volt-400" fill="currentColor" />
          </div>
          <div>
            <p className="text-ink-100 font-display font-semibold text-sm">NeuralBase AI</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-volt-400 animate-pulse" />
              <p className="text-ink-500 text-xs">
                {selectedDocs.length} of {docs.length} documents active
              </p>
            </div>
          </div>
          <div className="ml-auto">
            <span className="tag bg-ink-800 text-ink-500 font-mono text-[10px]">RAG · GPT-4o</span>
          </div>
        </div>

        <ChatBox selectedDocs={selectedDocs} />
      </div>

      {/* Right panel */}
      <div className="w-64 flex-shrink-0 hidden lg:flex flex-col gap-4">
        {/* Document selector */}
        <div className="card flex-1 overflow-hidden flex flex-col">
          <h3 className="font-display font-semibold text-ink-100 text-sm mb-3">Knowledge Sources</h3>
          <div className="flex-1 overflow-y-auto space-y-1.5 -mx-1 px-1">
            {docs.length === 0 ? (
              <div className="text-center py-6">
                <FileText size={20} className="text-ink-600 mx-auto mb-2" />
                <p className="text-ink-600 text-xs">No indexed documents</p>
              </div>
            ) : docs.map(doc => {
              const active = selectedDocs.includes(doc.id)
              return (
                <button
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className={`w-full flex items-start gap-2.5 p-2.5 rounded-xl text-left transition-all ${
                    active ? 'bg-volt-400/10 border border-volt-400/20' : 'hover:bg-ink-800/50 border border-transparent'
                  }`}
                >
                  <div className={`w-4 h-4 rounded mt-0.5 flex-shrink-0 flex items-center justify-center border transition-all ${
                    active ? 'bg-volt-400 border-volt-400' : 'border-ink-600'
                  }`}>
                    {active && (
                      <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                        <path d="M1 3L3 5L7 1" stroke="#0a0a18" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-xs font-medium truncate ${active ? 'text-volt-300' : 'text-ink-400'}`}>
                      {doc.name}
                    </p>
                    <p className="text-ink-600 text-[10px] font-mono mt-0.5">{doc.chunks} chunks</p>
                  </div>
                </button>
              )
            })}
          </div>
          <div className="mt-3 pt-3 border-t border-ink-700/40 flex gap-2">
            <button onClick={() => setSelectedDocs(docs.map(d => d.id))} className="flex-1 text-xs text-volt-400 hover:text-volt-300 transition-colors">All</button>
            <div className="w-px bg-ink-700" />
            <button onClick={() => setSelectedDocs([])} className="flex-1 text-xs text-ink-500 hover:text-ink-300 transition-colors">None</button>
          </div>
        </div>

        {/* Settings */}
        <div className="card">
          <button
            onClick={() => setSettingsOpen(p => !p)}
            className="w-full flex items-center gap-2 text-ink-300 hover:text-ink-100 transition-colors"
          >
            <Settings2 size={14} />
            <span className="font-display font-semibold text-sm flex-1 text-left">Model Settings</span>
            {settingsOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {settingsOpen && (
            <div className="mt-4 space-y-4 animate-fade-in">
              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label className="text-ink-400">Temperature</label>
                  <span className="text-volt-400 font-mono">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0" max="1" step="0.1"
                  value={temperature}
                  onChange={e => setTemperature(parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-[10px] text-ink-600 mt-1">
                  <span>Precise</span>
                  <span>Creative</span>
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-2">
                  <label className="text-ink-400">Max Tokens</label>
                  <span className="text-volt-400 font-mono">{maxTokens}</span>
                </div>
                <input
                  type="range"
                  min="128" max="2048" step="128"
                  value={maxTokens}
                  onChange={e => setMaxTokens(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              <div>
                <label className="text-ink-400 text-xs block mb-2">Model</label>
                <select className="input-field py-2 text-xs">
                  <option>GPT-4o (Recommended)</option>
                  <option>GPT-4o Mini</option>
                  <option>Claude 3.5 Sonnet</option>
                </select>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
