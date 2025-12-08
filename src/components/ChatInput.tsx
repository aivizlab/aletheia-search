import React, { useState, useRef, useEffect } from 'react';
import { Send, RefreshCw } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  onClearChat: () => void;
  isProcessing: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  onClearChat,
  isProcessing 
}) => {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea as content grows
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isProcessing) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Submit on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit} className="relative">
          <div className="flex justify-end mb-2">
            <button
              type="button"
              onClick={onClearChat}
              className="text-gray-500 hover:text-gray-700 text-sm flex items-center gap-1"
            >
              <RefreshCw size={14} />
              <span>Clear chat</span>
            </button>
          </div>
          
          <div className="relative border border-gray-300 rounded-lg shadow-sm">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              rows={1}
              className="block w-full resize-none bg-transparent border-0 py-3 px-4 focus:ring-0 sm:text-sm"
              disabled={isProcessing}
            />
            <div className="absolute right-2 bottom-2">
              <button
                type="submit"
                disabled={!input.trim() || isProcessing}
                className={`inline-flex items-center rounded-full p-2 
                  ${input.trim() && !isProcessing
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
          
          {isProcessing && (
            <div className="mt-2 text-sm text-gray-500 flex items-center gap-2">
              <div className="animate-spin h-4 w-4 border-2 border-gray-500 border-t-transparent rounded-full"></div>
              <span>{input ? 'Processing your question...' : 'Processing...'}</span>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};