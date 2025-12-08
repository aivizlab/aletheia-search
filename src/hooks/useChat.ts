import { useState, useCallback, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Message, ChatState, Source, ChatHistory } from '../types';
import { searchWeb, generateAnswer } from '../services/api';

const extractSources = (content: string): { text: string, sources: Source[] } => {
  const sourceRegex = /Source: (https?:\/\/[^\s]+)/g;
  const sources: Source[] = [];
  const matches = [...content.matchAll(sourceRegex)];
  
  let cleanText = content;
  
  matches.forEach((match, index) => {
    const url = match[1];
    sources.push({
      title: `Source ${index + 1}`,
      snippet: 'Retrieved content',
      url
    });
    
    cleanText = cleanText.replace(`Source: ${url}`, '');
  });
  
  cleanText = cleanText.trim().replace(/\n\n+/g, '\n\n');
  
  return {
    text: cleanText,
    sources
  };
};

export const useChat = () => {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isSearching: false,
    isGenerating: false,
    error: null
  });

  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [currentChatId, setCurrentChatId] = useState<string>(uuidv4());
  
  // Load chat history from localStorage
  useEffect(() => {
    const savedHistory = localStorage.getItem('chatHistory');
    if (savedHistory) {
      try {
        setChatHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Failed to parse chat history:', error);
      }
    }
  }, []);
  
  // Save chat history to localStorage
  useEffect(() => {
    if (chatHistory.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    }
  }, [chatHistory]);
  
  // Save current chat to history
  useEffect(() => {
    if (state.messages.length > 0) {
      const title = state.messages[0].content.slice(0, 50) + '...';
      setChatHistory(prev => {
        const existingIndex = prev.findIndex(chat => chat.id === currentChatId);
        const updatedChat = {
          id: currentChatId,
          title,
          messages: state.messages,
          timestamp: new Date().toISOString()
        };
        
        if (existingIndex >= 0) {
          const newHistory = [...prev];
          newHistory[existingIndex] = updatedChat;
          return newHistory;
        }
        
        return [...prev, updatedChat];
      });
    }
  }, [state.messages, currentChatId]);

  const loadChat = useCallback((chatId: string) => {
    const chat = chatHistory.find(c => c.id === chatId);
    if (chat) {
      setState(prev => ({ ...prev, messages: chat.messages }));
      setCurrentChatId(chatId);
    }
  }, [chatHistory]);

  const deleteChat = useCallback((chatId: string) => {
    setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
    if (chatId === currentChatId) {
      setState({ messages: [], isSearching: false, isGenerating: false, error: null });
      setCurrentChatId(uuidv4());
    }
  }, [currentChatId]);

  const editMessage = useCallback((id: string, newContent: string) => {
    setState(prev => ({
      ...prev,
      messages: prev.messages.map(msg =>
        msg.id === id ? { ...msg, content: newContent } : msg
      )
    }));
  }, []);
  
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;
    
    const userMessage: Message = {
      id: uuidv4(),
      content,
      role: 'user',
      timestamp: new Date()
    };
    
    const assistantMessageId = uuidv4();
    const assistantMessage: Message = {
      id: assistantMessageId,
      content: '',
      role: 'assistant',
      timestamp: new Date(),
      isLoading: true
    };
    
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage, assistantMessage],
      isSearching: true,
      error: null
    }));
    
    try {
      const searchResults = await searchWeb(content);
      
      setState(prev => {
        const updatedMessages = prev.messages.map(msg => 
          msg.id === assistantMessageId
            ? { ...msg, content: 'Generating answer...' }
            : msg
        );
        
        return {
          ...prev,
          messages: updatedMessages,
          isSearching: false,
          isGenerating: true
        };
      });
      
      const rawAnswer = await generateAnswer([...state.messages, userMessage]);
      
      const { text, sources } = extractSources(rawAnswer);
      
      setState(prev => {
        const updatedMessages = prev.messages.map(msg => 
          msg.id === assistantMessageId
            ? { ...msg, content: text, sources, isLoading: false }
            : msg
        );
        
        return {
          ...prev,
          messages: updatedMessages,
          isGenerating: false
        };
      });
    } catch (error) {
      console.error('Error in chat process:', error);
      
      setState(prev => {
        const updatedMessages = prev.messages.map(msg => 
          msg.id === assistantMessageId
            ? { 
                ...msg, 
                content: 'Sorry, an error occurred while processing your request. Please try again.',
                isLoading: false 
              }
            : msg
        );
        
        return {
          ...prev,
          messages: updatedMessages,
          isSearching: false,
          isGenerating: false,
          error: 'Failed to process message'
        };
      });
    }
  }, [state.messages]);
  
  const clearChat = useCallback(() => {
    setState({
      messages: [],
      isSearching: false,
      isGenerating: false,
      error: null
    });
    setCurrentChatId(uuidv4());
  }, []);
  
  return {
    messages: state.messages,
    isSearching: state.isSearching,
    isGenerating: state.isGenerating,
    error: state.error,
    sendMessage,
    clearChat,
    editMessage,
    chatHistory,
    loadChat,
    deleteChat
  };
};