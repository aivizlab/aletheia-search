import React, { useState } from 'react';
import { Message } from '../types';
import { SourceCitation } from './SourceCitation';
import { User, Bot, Copy, Check, Edit, Save, X } from 'lucide-react';

interface MessageItemProps {
  message: Message;
  onEdit?: (id: string, content: string) => void;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, onEdit }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedContent, setEditedContent] = useState(message.content);
  const [copied, setCopied] = useState(false);
  const isUser = message.role === 'user';
  
  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSave = () => {
    if (onEdit && editedContent.trim() !== message.content) {
      onEdit(message.id, editedContent);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditedContent(message.content);
    setIsEditing(false);
  };
  
  return (
    <div className={`py-4 ${isUser ? 'bg-white' : 'bg-gray-50'}`}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-3">
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
          ${isUser ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}
        >
          {isUser ? <User size={18} /> : <Bot size={18} />}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div className="font-medium text-sm text-gray-500">
              {isUser ? 'You' : 'CiteAI'}
            </div>
            
            <div className="flex gap-2">
              {isUser && !isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="text-gray-400 hover:text-gray-600"
                  title="Edit message"
                >
                  <Edit size={16} />
                </button>
              )}
              
              <button
                onClick={handleCopy}
                className="text-gray-400 hover:text-gray-600"
                title="Copy message"
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
          
          <div className="mt-1">
            {message.isLoading ? (
              <div className="animate-pulse">
                <div className="flex gap-1 items-center text-gray-400">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                  <span className="ml-1">{message.content || 'Thinking...'}</span>
                </div>
              </div>
            ) : isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editedContent}
                  onChange={(e) => setEditedContent(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows={3}
                />
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="px-3 py-1 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-1"
                  >
                    <Save size={14} />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-3 py-1 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 flex items-center gap-1"
                  >
                    <X size={14} />
                    <span>Cancel</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="whitespace-pre-wrap">{message.content}</div>
            )}
            
            {message.sources && <SourceCitation sources={message.sources} />}
          </div>
        </div>
      </div>
    </div>
  );
};