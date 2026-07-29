// src/ai-search/constants/keywords.ts

/**
 * Actual category slugs stored in Meilisearch
 */
export const CATEGORIES = [
  'sarees',
  'kurtis',
  'lehengaa',
  'bags',
  'lipsticks',
  'sandals',
];

/**
 * Maps user input to category slugs.
 * These values MUST match what is indexed in Meilisearch.
 */
export const CATEGORY_MAP: Record<string, string> = {
  // Sarees
  saree: 'sarees',
  sarees: 'sarees',
  sari: 'sarees',
  sare: 'sarees',

  // Kurtis
  kurti: 'kurtis',
  kurtis: 'kurtis',
  kurta: 'kurtis',
  kurtha: 'kurtis',

  // Lehenga
  lehenga: 'lehengaa',
  lehengaa: 'lehengaa',

  // Bags
  bag: 'bags',
  bags: 'bags',
  handbag: 'bags',
  handbags: 'bags',
  purse: 'bags',
  clutch: 'bags',
  backpack: 'bags',

  // Lipsticks
  lipstick: 'lipsticks',
  lipsticks: 'lipsticks',

  // Sandals
  sandal: 'sandals',
  sandals: 'sandals',
};

/**
 * Colors
 */
export const COLORS = [
  'red',
  'black',
  'white',
  'blue',
  'green',
  'yellow',
  'orange',
  'pink',
  'purple',
  'brown',
  'grey',
  'gray',
  'maroon',
  'gold',
  'golden',
  'silver',
  'beige',
  'cream',
  'peach',
  'navy',
  'sky blue',
  'olive',
  'mint',
  'teal',
];

/**
 * Fabrics
 */
export const FABRICS = [
  'cotton',
  'silk',
  'linen',
  'chiffon',
  'georgette',
  'rayon',
  'velvet',
  'wool',
  'denim',
  'net',
  'organza',
  'crepe',
  'satin',
  'khadi',
];

/**
 * Brands
 */
export const BRANDS = [
  'nike',
  'adidas',
  'puma',
  'zara',
  'hm',
  'gucci',
  'lv',
  'louis vuitton',
  'prada',
  'chanel',
  'maybelline',
  'lakmé',
  'lakme',
  'lavie',
  'caprese',
  'baggit',
  'allen solly',
  'hidesign',
  'bata',
  'cupidanza',
];

/**
 * Occasions
 */
export const OCCASIONS = [
  'party',
  'wedding',
  'bridal',
  'festival',
  'casual',
  'office',
  'formal',
  'traditional',
  'ethnic',
  'daily wear',
  'college',
  'engagement',
  'reception',
  'birthday',
];

/**
 * Gender
 */
export const GENDERS = [
  'women',
  'woman',
  'ladies',
  'girls',
  'men',
  'man',
  'boys',
  'kids',
];

/**
 * Price keywords
 */
export const PRICE_KEYWORDS = [
  'under',
  'below',
  'less than',
  'above',
  'over',
  'greater than',
  'between',
];

/**
 * Sizes
 */
export const SIZES = [
  'xs',
  's',
  'm',
  'l',
  'xl',
  'xxl',
  '3xl',
  '4xl',
  'free size',
];

/**
 * Sorting keywords
 */
export const SORT_KEYWORDS = [
  'latest',
  'new',
  'newest',
  'popular',
  'trending',
  'featured',
  'cheapest',
  'expensive',
  'low to high',
  'high to low',
];

/**
 * Query synonyms
 */
export const QUERY_SYNONYMS: Record<string, string> = {
  sari: 'saree',
  sare: 'saree',

  kurta: 'kurti',
  kurtha: 'kurti',

  purse: 'bag',
  handbag: 'bag',

  heel: 'heels',
  slipper: 'slippers',

  tshirt: 't-shirt',
  tee: 't-shirt',

  lipcolour: 'lipstick',
  'lip color': 'lipstick',

  cotn: 'cotton',
  slk: 'silk',
};

/**
 * Combined vocabulary
 */
export const VOCABULARY = [
  ...Object.keys(CATEGORY_MAP),
  ...COLORS,
  ...FABRICS,
  ...BRANDS,
  ...OCCASIONS,
  ...GENDERS,
  ...SIZES,
];
