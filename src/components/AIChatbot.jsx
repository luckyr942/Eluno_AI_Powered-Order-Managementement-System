// src/components/AIChatbot.jsx
import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { askAIChatbot } from '../utils/gemini';

export default function AIChatbot({ orders, inventory }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your Eluno AI operations assistant. You can ask me questions about active orders at risk, track specific orders (e.g., "status of EL-1002"), or check inventory stock levels!' }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  
  const messagesEndRef = useRef(null);

  const shortcutChips = [
    "Which orders are at risk?",
    "Check lens stock levels",
    "Track order EL-1002"
  ];

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;

    // Add user message
    const userMsg = { sender: 'user', text: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Get AI response
      const botResponseText = await askAIChatbot(textToSend, { orders, inventory });
      setMessages(prev => [...prev, { sender: 'bot', text: botResponseText }]);
    } catch (e) {
      console.error("AI response error", e);
      setMessages(prev => [...prev, { sender: 'bot', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  return (
    <div style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="btn btn-primary"
          style={{
            width: '60px', height: '60px', borderRadius: '50%',
            boxShadow: '0 8px 32px 0 rgba(99, 102, 241, 0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 0
          }}
        >
          <MessageSquare size={24} />
        </button>
      )}

      {/* Floating Chat Window */}
      {isOpen && (
        <div 
          className="glass-panel"
          style={{
            width: '380px', height: '500px',
            display: 'flex', flexDirection: 'column',
            overflow: 'hidden', background: 'var(--bg-secondary)',
            boxShadow: '0 12px 40px 0 rgba(0, 0, 0, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.12)'
          }}
        >
          {/* Header */}
          <div 
            className="flex-between"
            style={{
              padding: '1rem',
              borderBottom: '1px solid var(--border-color)',
              background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1))'
            }}
          >
            <div className="flex-align">
              <Bot size={20} style={{ color: 'var(--primary)' }} />
              <div>
                <strong style={{ fontSize: '0.85rem' }}>Eluno AI Assistant</strong>
                <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--status-safe)' }}>🟢 Online & ready</span>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="btn btn-secondary"
              style={{ padding: '0.25rem', borderRadius: '50%', border: 'none', background: 'transparent' }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages list */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {messages.map((m, i) => {
              const isBot = m.sender === 'bot';
              return (
                <div 
                  key={i} 
                  style={{
                    display: 'flex', gap: '0.5rem',
                    alignSelf: isBot ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    flexDirection: isBot ? 'row' : 'row-reverse'
                  }}
                >
                  <div style={{
                    width: '28px', height: '28px', borderRadius: '50%',
                    background: isBot ? 'rgba(99, 102, 241, 0.1)' : 'rgba(139, 92, 246, 0.1)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    {isBot ? <Bot size={14} style={{ color: 'var(--primary)' }} /> : <User size={14} style={{ color: 'var(--accent)' }} />}
                  </div>
                  <div style={{
                    padding: '0.6rem 0.8rem',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    background: isBot ? '#f1f5f9' : 'var(--primary)',
                    color: isBot ? 'var(--text-primary)' : 'white',
                    border: isBot ? '1px solid var(--border-color)' : 'none',
                    textAlign: 'left',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {m.text}
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div style={{ display: 'flex', gap: '0.5rem', alignSelf: 'flex-start' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '50%',
                  background: 'rgba(99, 102, 241, 0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Bot size={14} style={{ color: 'var(--primary)' }} />
                </div>
                <div style={{ padding: '0.6rem 0.8rem', borderRadius: '12px', background: '#f1f5f9', border: '1px solid var(--border-color)', display: 'flex', gap: '0.2rem' }}>
                  <div className="loader" style={{ width: '8px', height: '8px', borderWidth: '1px' }}></div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI typing...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Shortcut Chips */}
          <div style={{ padding: '0.5rem 1rem', display: 'flex', gap: '0.4rem', overflowX: 'auto', borderTop: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
            {shortcutChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="btn btn-secondary"
                style={{ fontSize: '0.7rem', padding: '0.25rem 0.5rem', borderRadius: '20px', flexShrink: 0 }}
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form onSubmit={handleSubmit} style={{ padding: '0.75rem 1rem', borderTop: '1px solid var(--border-color)', display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              placeholder="Ask anything..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="form-input"
              style={{ borderRadius: '20px' }}
              disabled={isTyping}
            />
            <button 
              type="submit" 
              className="btn btn-primary"
              style={{ width: '36px', height: '36px', borderRadius: '50%', padding: 0, flexShrink: 0 }}
              disabled={isTyping}
            >
              <Send size={14} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
