import OpenAI from 'openai';

let openaiInstance: OpenAI | null = null;

export const openai = {
  get client() {
    if (!openaiInstance) {
      if (!process.env.OPENAI_API_KEY) {
        throw new Error('Missing OPENAI_API_KEY environment variable');
      }
      openaiInstance = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
      });
    }
    return openaiInstance;
  },
  
  // Proxy all OpenAI methods
  get chat() {
    return this.client.chat;
  },
  
  get completions() {
    return this.client.completions;
  }
};
