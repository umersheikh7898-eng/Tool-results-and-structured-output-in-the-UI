'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Sparkles } from 'lucide-react';
import { UIMessage } from 'ai';
import { cleanMessageText, getMessageText } from '@/lib/metadata-parser';
import ToolRenderer from './ToolRenderer';

interface MessageItemProps {
  message: any;
  isStreaming: boolean;
}

export default function MessageItem({ message, isStreaming }: MessageItemProps) {
  const { role } = message;
  const content = getMessageText(message);
  
  // Clean XML metadata from display text
  const cleanedContent = role === 'assistant' ? cleanMessageText(content) : content;
  
  const hasToolInvocations = message.toolInvocations && message.toolInvocations.length > 0;

  // Thinking is true if assistant role, cleaned text has no content yet, and there are no tool calls active
  const isThinking = role === 'assistant' && cleanedContent.length === 0 && !hasToolInvocations;

  return (
    <div className={`message-row ${role} animate-fade-in`}>
      {role === 'assistant' && (
        <div className="message-avatar ai">
          <Sparkles size={16} />
        </div>
      )}
      
      <div className="message-bubble">
        {isThinking ? (
          <div className="thinking-container">
            <div className="thinking-dot" />
            <div className="thinking-dot" />
            <div className="thinking-dot" />
          </div>
        ) : (
          <div className="message-content-wrapper">
            {cleanedContent.length > 0 && (
              <div className="markdown-content">
                {role === 'assistant' ? (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {cleanedContent}
                  </ReactMarkdown>
                ) : (
                  <p style={{ whiteSpace: 'pre-wrap' }}>{cleanedContent}</p>
                )}
                
                {/* Render streaming cursor at the very end of the text if currently streaming */}
                {isStreaming && role === 'assistant' && !hasToolInvocations && (
                  <span className="stream-cursor" />
                )}
              </div>
            )}

            {/* Render tool invocations if present */}
            {hasToolInvocations && (
              <div className="tool-invocations-container" style={{ marginTop: cleanedContent.length > 0 ? '0.75rem' : '0' }}>
                {message.toolInvocations!.map((toolInvocation: any) => (
                  <ToolRenderer
                    key={toolInvocation.toolCallId}
                    toolInvocation={toolInvocation}
                    isStreaming={isStreaming}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {role === 'user' && (
        <div className="message-avatar user" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#a78bfa', borderColor: 'rgba(139, 92, 246, 0.3)' }}>
          <User size={16} />
        </div>
      )}
    </div>
  );
}

