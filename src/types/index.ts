export interface Profile {
  id: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface Listing {
  id: string;
  title: string;
  price: number;
  community: string;
  specs: {
    bedrooms?: number;
    bathrooms?: number;
    sqft?: number;
    year_built?: number;
  };
  description: string;
  image_url: string;
  risk_notes: string;
  status: 'active' | 'sold' | 'pending';
  is_featured: boolean;
  is_recommended: boolean;
  created_at: string;
  updated_at: string;
}

export interface FAQ {
  id: string;
  category: string;
  question: string;
  answer: string;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  _id: string;
  name: string;
  role: string; // e.g., Buyer, Seller, Investor
  content: string;
  rating: number; // 1-5
  date: string;
  image_url?: string;
}

export interface Blog {
  id: string;
  title: string;
  slug: string;
  content: string;
  schema_question?: string;
  schema_answer?: string;
  image_url?: string;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface Lead {
  id: string;
  email: string;
  phone: string;
  chat_summary: string;
  classification_tag: 'hot_lead' | 'renter' | 'buyer' | 'investor' | 'unclassified';
  created_at: string;
  updated_at: string;
}

export interface AuthUser {
  id: string;
  email?: string;
  created_at?: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  listing_id: string;
  created_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string;
  author: string;
  published_at: string;
  tags: string[];
  status: 'draft' | 'published';
}
