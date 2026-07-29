import api from "../api/axios";

export interface RecommendedProduct {
  id: string;
  name: string;
  slug: string;
  description?: string;
  brand?: string;
  price: number;
  discountPrice?: number | null;
  category?: string | { id?: string; name?: string; slug?: string };
  colors?: any;
  image?: string | null;
  [key: string]: any;
}

export interface RecommendationResponse {
  profile?: any;
  aiRecommendation?: any;
  recommendedProducts: RecommendedProduct[];
}

export const getRecommendations = async (): Promise<RecommendationResponse> => {
  const response = await api.get<RecommendationResponse>("/recommendation");
  return response.data;
};
export const getOutfitRecommendation = async (productId: string) => {
  const { data } = await api.get(`/recommendation/outfit/${productId}`);

  return data;
};
