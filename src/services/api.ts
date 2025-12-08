// src/services/api.ts
import { Message, Source } from '../types';

const API_URL = '/api';

// Helper to get a fresh MFA code from the user
export async function promptForMFAToken(): Promise<string> {
  // Implement this in your UI: show a modal or prompt for the 6-digit code
  // For demo, use window.prompt (replace with your modal in production)
  let token = '';
  while (!/^\d{6}$/.test(token)) {
    token = window.prompt('Enter your current 6-digit MFA code from your authenticator app:') || '';
    if (token === null) throw new Error('MFA cancelled by user');
  }
  return token;
}

// -- Chat & Search --

// Accepts a token as argument, so you can prompt when needed
export const searchWeb = async (query: string, mfaToken: string): Promise<Source[]> => {
  try {
    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-MFA-Token': mfaToken
      },
      body: JSON.stringify({
        query,
        messages: []
      })
    });

    if (response.status === 401) {
      throw new Error('Invalid or expired MFA token. Please reauthenticate.');
    }

    if (!response.ok) {
      throw new Error('Failed to search web');
    }

    const data = await response.json();
    return extractSourcesFromAnswer(data.answer);
  } catch (error) {
    console.error('Search web error:', error);
    throw error;
  }
};

export const generateAnswer = async (messages: Message[], mfaToken: string): Promise<string> => {
  try {
    const lastMessage = messages[messages.length - 1];

    const response = await fetch(`${API_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-MFA-Token': mfaToken
      },
      body: JSON.stringify({
        query: lastMessage.content,
        messages: messages.map(msg => ({
          role: msg.role,
          content: msg.content
        }))
      })
    });

    if (response.status === 401) {
      throw new Error('Invalid or expired MFA token. Please reauthenticate.');
    }

    if (!response.ok) {
      throw new Error('Failed to generate answer');
    }

    const data = await response.json();
    return data.answer;
  } catch (error) {
    console.error('Generate answer error:', error);
    throw error;
  }
};

// -- MFA Setup & Verification --

export const setupMFA = async (username: string): Promise<{
  secret: string;
  qr_code: string;
  setup_instructions: string[];
}> => {
  try {
    const response = await fetch(`${API_URL}/setup-mfa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to setup MFA');
    }

    return response.json();
  } catch (error) {
    console.error('Setup MFA error:', error);
    throw error;
  }
};

export const verifyMFA = async (token: string, secret: string): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/verify-mfa`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, secret })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to verify MFA token');
    }

    const data = await response.json();
    return data.valid;
  } catch (error) {
    console.error('Verify MFA error:', error);
    throw error;
  }
};

// -- Helper: Extract sources from answer string --

function extractSourcesFromAnswer(answer: string): Source[] {
  const sourceRegex = /Source: (https?:\/\/[^\s]+)/g;
  const sources: Source[] = [];
  let match;

  while ((match = sourceRegex.exec(answer)) !== null) {
    sources.push({
      title: `Source ${sources.length + 1}`,
      snippet: 'Retrieved content',
      url: match[1]
    });
  }

  return sources;
}
