import React, { useRef, useEffect } from 'react';
import { Message } from '../types';
import { MessageItem } from './MessageItem';

interface MessageListProps {
  messages: Message[];
  onEditMessage?: (id: string, content: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, onEditMessage }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (messages.length > 0 && endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6 text-center">
        <div className="max-w-md">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Welcome to CiteAI Search</h3>
          <p className="text-gray-600">
            Answering with sources.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto divide-y divide-gray-200">
      {messages.map((message) => (
        <MessageItem 
          key={message.id} 
          message={message} 
          onEdit={onEditMessage}
        />
      ))}
      <div ref={endOfMessagesRef} />
    </div>
  );
};