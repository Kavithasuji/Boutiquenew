import axios from "../api/axios";

export interface ImageSearchResult {
  id: string;
  name: string;
  slug: string;
  price: string;
  description: string;
  imageUrl: string;
  distance: number;
}

export interface AIMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface AIResponse {
  type: 'QUESTION' | 'ANSWER' | 'ERROR';
  message: string;
  data?: any;
  timestamp: string;
}

export const searchByImage = async (file: File): Promise<ImageSearchResult[]> => {
  const formData = new FormData();
  formData.append("image", file);

  const response = await axios.post("/ai/search-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const sendAIMessage = async (message: string, sessionId: string): Promise<AIResponse> => {
  const response = await axios.post("/ai-agent/chat", {
    message,
    sessionId,
  });

  return response.data;
};

export const clearAISession = async (sessionId: string): Promise<void> => {
  await axios.delete(`/ai-agent/session/${sessionId}`);
};

export const getAISessionHistory = async (sessionId: string): Promise<AIMessage[]> => {
  const response = await axios.get(`/ai-agent/session/${sessionId}/history`);
  return response.data;
};