export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  content: string;
  role: Role;
  timestamp: Date;
  sources?: Source[];
  isLoading?: boolean;
}

export interface Source {
  title: string;
  snippet: string;
  url: string;
}

export interface ChatState {
  messages: Message[];
  isSearching: boolean;
  isGenerating: boolean;
  error: string | null;
}

export interface ChatHistory {
  id: string;
  title: string;
  messages: Message[];
  timestamp: string;
}