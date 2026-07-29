export interface ParsedQuery {
  /**
   * Main search keyword sent to Meilisearch
   * Example:
   * "silk saree"
   */
  keyword: string;

  /**
   * Product category
   * Example:
   * saree, kurti, handbag
   */
  category?: string;

  /**
   * Product color
   * Example:
   * red, black, blue
   */
  color?: string;

  /**
   * Fabric
   * Example:
   * cotton, silk, linen
   */
  fabric?: string;

  /**
   * Brand
   * Example:
   * nike, adidas
   */
  brand?: string;

  /**
   * Occasion
   * Example:
   * party, wedding
   */
  occasion?: string;

  /**
   * Gender
   * Example:
   * women, men
   */
  gender?: string;

  /**
   * Size
   * Example:
   * S, M, L, XL
   */
  size?: string;

  /**
   * Sorting preference
   * Example:
   * latest
   * cheapest
   * expensive
   * featured
   */
  sort?: string;

  /**
   * Minimum price
   * Example:
   * above 1000
   */
  minPrice?: number;

  /**
   * Maximum price
   * Example:
   * under 3000
   */
  maxPrice?: number;
}
