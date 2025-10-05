export type UrgencyLevel = "high" | "medium" | "low" | "none";
export type Sentiment = "professional" | "frustrated" | "grateful" | "neutral";

export interface EmailSummary {
  summaryLine: string;
  keyPoints: string[];
  actionRequired: boolean;
  urgency: UrgencyLevel;
  deadline?: string;
  sentiment: Sentiment;
}

export interface EmailItem {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  preview: string;
  body: string;
  timestampIso: string;
  unread: boolean;
  priority: UrgencyLevel;
  avatarUrl?: string;
  categoryId?: string;
  subCategoryId?: string;
  summary?: EmailSummary;
}

export interface SubCategory {
  id: string;
  name: string;
  parentId: string; // category id
  description?: string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  urgency: UrgencyLevel;
  icon: string; // emoji
  position: { x: number; y: number };
  subCategories?: SubCategory[];
}

export interface CategorySummary {
  categorySummary: string;
  actionRequiredCount: number;
  urgentCount: number;
  criticalIssues: string[];
  overallSentiment: Sentiment;
  recommendation: string;
}

export interface UserPreferences {
  defaultTone: "professional" | "friendly" | "formal";
  autoCategorize: boolean;
  highContrast?: boolean;
  textScale?: "sm" | "md" | "lg";
}

export interface CanvasState {
  zoomLevel: number;
  panPosition: { x: number; y: number };
}

export interface DemoState {
  canvasState: CanvasState;
  categories: Category[];
  emails: EmailItem[];
  categorySummaries: Record<string, CategorySummary>;
  userPreferences: UserPreferences;
  lastSyncIso: string;
}


