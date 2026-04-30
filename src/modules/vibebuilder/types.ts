export interface LayoutElement {
  id: string;
  type: string; // 'text' | 'image' | 'button' | 'section'
  props: Record<string, any>;
}

export interface VibeBuilderPage {
  id: string;
  name: string;
  slug: string;
  layout: LayoutElement[];
  meta: {
    title: string;
    description: string;
  };
}

export interface VibeBuilderSettings {
  siteTitle: string;
  favicon: string;
  seo: {
    description: string;
  };
}

export interface VibeBuilderProject {
  projectId: string;
  userId: string;
  name: string;
  published: boolean;
  publishedAt?: number;
  publicUrl?: string;
  settings?: VibeBuilderSettings;
  snapshot?: {
    pages: VibeBuilderPage[];
  };
  pages: VibeBuilderPage[];
}
