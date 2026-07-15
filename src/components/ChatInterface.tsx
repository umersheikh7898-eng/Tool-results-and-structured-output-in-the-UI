'use client';

import React, { useRef, useState, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { Send, Square, RotateCcw, ChevronDown } from 'lucide-react';
import MessageItem from './MessageItem';
import QualificationProgress from './QualificationProgress';
import { parseIncrementalMetadata, getMessageText } from '@/lib/metadata-parser';

export default function ChatInterface() {
  const [input, setInput] = useState('');
  const [hasLoadedPersisted, setHasLoadedPersisted] = useState(false);
  const [shouldPinToBottom, setShouldPinToBottom] = useState(true);
  
  const viewportRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // useChat in this version is configured with a specific ChatTransport
  const {
    messages,
    setMessages,
    sendMessage,
    stop,
    status,
  } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    onError: (error) => {
      console.error('Chat error:', error);
    },
  });

  // Calculate loading status based on the ChatStatus type
  const isLoading = status === 'submitted' || status === 'streaming';

  // Load chat history from localStorage on initial mount
  useEffect(() => {
    const saved = localStorage.getItem('aeroqual_chat_messages');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      } catch (err) {
        console.error('Failed to load persisted messages:', err);
      }
    }
    setHasLoadedPersisted(true);
  }, [setMessages]);

  // Persist chat history to localStorage whenever messages change
  useEffect(() => {
    if (hasLoadedPersisted) {
      localStorage.setItem('aeroqual_chat_messages', JSON.stringify(messages));
    }
  }, [messages, hasLoadedPersisted]);

  // Scroll to bottom helper
  const scrollToBottom = () => {
    if (viewportRef.current) {
      viewportRef.current.scrollTop = viewportRef.current.scrollHeight;
    }
  };

  // Perform scroll anchoring lock
  useEffect(() => {
    if (shouldPinToBottom) {
      scrollToBottom();
    }
  }, [messages, shouldPinToBottom]);

  // Scroll event handler to check if user has scrolled away from bottom
  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const { scrollTop, scrollHeight, clientHeight } = viewport;
    // 35px buffer to account for rounding or sub-pixel scrolls
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 35;
    
    if (isAtBottom !== shouldPinToBottom) {
      setShouldPinToBottom(isAtBottom);
    }
  };

  // Force scroll to bottom and re-engage anchoring lock
  const handleJumpToLatest = () => {
    setShouldPinToBottom(true);
    scrollToBottom();
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  // Clear chat logs and reset conversation
  const handleResetChat = () => {
    if (confirm('Are you sure you want to reset this qualification session? This will clear all progress.')) {
      setMessages([]);
      setInput('');
      localStorage.removeItem('aeroqual_chat_messages');
      setShouldPinToBottom(true);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  // Submit form handler
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const textToSend = input;
    setInput(''); // Clear input box

    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    try {
      await sendMessage({ text: textToSend });
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  // Auto-resize the input text area during typing
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(120, e.target.scrollHeight)}px`;
  };

  // Listen to keyboard enter to submit (Shift+Enter to newline)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !isLoading) {
        handleFormSubmit(e as any);
      }
    }
  };

  // Determine current qualification progress stats from last AI message
  const lastAssistantMsg = [...messages].reverse().find((m) => m.role === 'assistant');
  const qualificationStats = lastAssistantMsg
    ? parseIncrementalMetadata(getMessageText(lastAssistantMsg), 10)
    : { status: 'Awaiting your introduction...', percent: 10 };

  return (
    <div className="app-container">
      {/* Top Banner */}
      <header className="header-banner">
        <div className="logo-section">
          <div className="logo-icon-orb" />
          <div className="logo-text-wrapper">
            <h1 className="logo-text">AeroQual AI</h1>
            <span className="logo-subtitle">FRONTEND ASSESSMENT 2026</span>
          </div>
        </div>
        
        {messages.length > 0 && (
          <button onClick={handleResetChat} className="clear-btn" title="Reset interview">
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        )}
      </header>

      {/* Progress Dashboard */}
      <QualificationProgress 
        status={qualificationStats.status} 
        percent={qualificationStats.percent} 
      />

      {/* Chat Workspace */}
      <main className="chat-workspace">
        <div 
          ref={viewportRef} 
          onScroll={handleScroll}
          className="message-viewport custom-scrollbar"
        >
          {messages.length === 0 ? (
            <div className="welcome-overlay">
              <div className="welcome-icon-wrapper">
                <div className="welcome-pulse-ring" />
                <div className="welcome-orb" />
              </div>
              <h2 className="welcome-title">Qualify for Senior Frontend Roles</h2>
              <p className="welcome-desc">
                Welcome. I am AeroQual, your AI technical evaluator. I will assess your knowledge in CSS styling, React architecture, design systems, and frontend optimization.
              </p>
              <div className="welcome-hints">
                <div className="hint-card">
                  <span className="hint-number">1</span>
                  <span>Say hello and tell me about your background & favorite stack.</span>
                </div>
                <div className="hint-card">
                  <span className="hint-number">2</span>
                  <span>Answer my questions technically, with code snippets if needed.</span>
                </div>
              </div>
            </div>
          ) : (
            messages.map((msg, index) => {
              const isLastMessage = index === messages.length - 1;
              return (
                <MessageItem 
                  key={msg.id || index} 
                  message={msg} 
                  isStreaming={isLastMessage && isLoading}
                />
              );
            })
          )}
        </div>

        {/* Floating Scroll Pin Button */}
        {!shouldPinToBottom && messages.length > 0 && (
          <div className="jump-to-latest-container">
            <button onClick={handleJumpToLatest} className="jump-to-latest-btn">
              <ChevronDown size={14} />
              <span>Jump to latest</span>
            </button>
          </div>
        )}

        {/* Input Area */}
        <section className="chat-input-area">
          <form 
            onSubmit={handleFormSubmit}
            className="input-form"
          >
            <div className="input-textarea-wrapper">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={handleTextareaChange}
                onKeyDown={handleKeyDown}
                placeholder="Type your response to AeroQual AI..."
                className="input-textarea custom-scrollbar"
                rows={1}
                disabled={false} // Text area remains enabled even if waiting, so user can type ahead
              />
            </div>

            <div className="input-actions">
              {isLoading ? (
                <button 
                  type="button" 
                  onClick={stop} 
                  className="action-btn stop" 
                  title="Stop generating"
                >
                  <Square size={16} fill="currentColor" />
                </button>
              ) : (
                <button 
                  type="submit" 
                  disabled={!input.trim()} 
                  className="action-btn send" 
                  title="Send message"
                >
                  <Send size={16} />
                </button>
              )}
            </div>
          </form>
          
          <div className="system-status-indicator">
            {isLoading ? (
              <span style={{ color: 'var(--accent-cyan)' }}>AeroQual AI is typing...</span>
            ) : (
              <span>Ready. Press Enter to Send, Shift+Enter for new line.</span>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
