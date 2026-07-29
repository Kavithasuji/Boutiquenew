import axios from "../api/axios";
import type { HybridSearchResult } from "../types/search";

export const searchProducts = async (keyword: string) => {
  const response = await axios.get("/search", {
    params: {
      q: keyword,
    },
  });

  return response.data;
};

export const hybridSearch = async (query: string, signal?: AbortSignal): Promise<HybridSearchResult> => {
  const response = await axios.get("/search/hybrid", {
    params: {
      q: query,
    },
    signal,
  });

  return response.data;
};

export const aiChatSearch = async (message: string) => {
  const response = await axios.post("/ai/chat", {
    message,
  });

  return response.data;
};

export const getSearchHistory = async () => {
  const response = await axios.get("/search-history");
  return response.data;
};

export const deleteSearchHistory = async (id: string) => {
  const response = await axios.delete(`/search-history/${id}`);
  return response.data;
};
export const saveSearchHistory = async (query: string) => {
  const response = await axios.post("/search-history", {
    query,
  });

  return response.data;
};