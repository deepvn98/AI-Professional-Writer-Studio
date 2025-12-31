
export interface WritingModel {
  id: string;
  name: string;
  instructions: string;
  template: string;
  sampleArticle: string;
  createdAt: number;
  ownerKey: string; // Linked to the license key used for creation
}

export interface GeneratedArticle {
  id: string;
  modelId: string;
  topic: string;
  content: string;
  timestamp: number;
}

export interface License {
  id: string;
  key: string;
  createdAt: number;
  role: 'admin' | 'user';
}

export type UserRole = 'admin' | 'user' | 'none';
