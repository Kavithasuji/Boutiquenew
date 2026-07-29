export interface SearchProduct {
  id: string;
  name: string;
  slug: string;
  price: string;

  category: {
    id: string;
    name: string;
    slug: string;
  };

  colors: {
    imageUrl: string;
  }[];
}

export interface HybridSearchResult {
  keywordMatches: SearchProduct[];
  aiRecommendations: SearchProduct[];
  total: number;
  query: string;
}