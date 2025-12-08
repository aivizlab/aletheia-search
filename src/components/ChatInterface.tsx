import React, { useState } from 'react';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';
import { MFASetup } from './MFASetup';
import { useChat } from '../hooks/useChat';
import { Search, Database, Zap, History, X, Shield } from 'lucide-react';

export const ChatInterface: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showMFASetup, setShowMFASetup] = useState(false);
  const { 
    messages, 
    isSearching, 
    isGenerating, 
    sendMessage, 
    clearChat,
    editMessage,
    chatHistory,
    loadChat,
    deleteChat
  } = useChat();
  
  const isProcessing = isSearching || isGenerating;
  
  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} w-64 bg-white border-r border-gray-200 transition-transform duration-200 ease-in-out z-30`}>
        <div className="h-full flex flex-col">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <History size={20} />
              Chat History
            </h2>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {chatHistory.map((chat) => (
              <div
                key={chat.id}
                className="p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer group"
              >
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => loadChat(chat.id)}
                    className="flex-1 text-left text-sm font-medium text-gray-900 truncate"
                  >
                    {chat.title || 'Untitled Chat'}
                  </button>
                  <button
                    onClick={() => deleteChat(chat.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-opacity"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1 truncate">
                  {new Date(chat.timestamp).toLocaleDateString()}
                </p>
              </div>
            ))}
            
            {chatHistory.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                No saved chats yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        <header className="bg-gradient-to-r from-blue-600 to-purple-600 shadow-md">
          <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="mr-3 text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                >
                  <History size={20} />
                </button>
                <div className="bg-white/10 rounded-full p-2">
                  <Zap size={24} className="text-white" />
                </div>
                <h1 className="ml-3 text-white text-xl font-bold">Research Portal</h1>
              </div>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setShowMFASetup(true)}
                  className="bg-white/10 text-white rounded-full px-3 py-1 text-sm flex items-center gap-1 hover:bg-white/20 transition-colors"
                >
                  <Shield size={14} />
                  <span>Setup 2FA</span>
                </button>
                
                {isSearching && (
                  <div className="bg-white/10 text-white rounded-full px-3 py-1 text-sm flex items-center">
                    <Search size={14} className="mr-1" />
                    <span>Searching...</span>
                  </div>
                )}
                
                {isGenerating && (
                  <div className="bg-white/10 text-white rounded-full px-3 py-1 text-sm flex items-center">
                    <Database size={14} className="mr-1" />
                    <span>Generating...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
        
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          {showMFASetup ? (
            <div className="flex-1 flex items-center justify-center bg-gray-50">
              <MFASetup onComplete={() => setShowMFASetup(false)} />
            </div>
          ) : (
            <MessageList 
              messages={messages} 
              onEditMessage={editMessage}
            />
          )}
        </div>
        
        <ChatInput 
          onSendMessage={sendMessage} 
          onClearChat={clearChat}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
};