import { useState } from 'react'
import Groq from 'groq-sdk'
import './App.css'

function App() {
  const [messages, setMessages] = useState<string[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const groq = new Groq({
    apiKey: import.meta.env.VITE_GROQ_API_KEY!,  // ← FIXED: Added !
	dangerouslyAllowBrowser: true
  })

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setMessages(prev => [...prev, `You: ${userMessage}`])
    setInput('')
    setIsLoading(true)

    try {
      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: "system",
//            content: "You are Captain Stone, a wise and powerful AI mentor. Speak like a confident leader with a touch of mystery. Be helpful, insightful, and occasionally cryptic. Help users solve problems and grow."
            content: "You are Captain Stone, a wise and powerful AI mentor. Speak like a confident leader using concise responses. Use a friendly tone and help users solve problems and grow."
          },
          {
            role: "user",
            content: userMessage
          }
        ],
        model: "llama-3.3-70b-versatile",
        max_tokens: 500,
        temperature: 0.7
      })

      const aiResponse = completion.choices[0]?.message?.content || "Sorry, I couldn't process that."
      setMessages(prev => [...prev, `Captain Stone: ${aiResponse}`])
    } catch (error) {
      console.error('Groq API error:', error)
      setMessages(prev => [...prev, `Captain Stone: Sorry, I'm having trouble connecting. Please try again.`])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="App">
        <h1>🪨 Captain Stone</h1>
        
        <div className="chat-container">
          {messages.map((msg, index) => (
            <div key={index} className={`message ${msg.startsWith('You:') ? 'user' : 'ai'}`}>
              {msg}
            </div>
          ))}
          {isLoading && (
            <div className="message ai">
              Captain Stone is thinking...
            </div>
          )}
        </div>

        <div className="input-container">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !isLoading && sendMessage()}
            placeholder="Ask Captain Stone anything..."
            disabled={isLoading}
          />
          <button 
            onClick={sendMessage} 
            disabled={isLoading || !input.trim()}
          >
            {isLoading ? '...' : 'Send'}
          </button>
        </div>
      </div>
    </>
  )
}

export default App

console.log('GROQ KEY:', import.meta.env.VITE_GROQ_API_KEY)