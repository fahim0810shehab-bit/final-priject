// SELISE DATA GATEWAY SCHEMA REQUIRED:
// Create entity "user_site" in Selise Cloud → Data Gateway with:
// - user_id:      Text  (set as UNIQUE constraint)
// - username:     Text
// - is_published: Boolean
// - root_node:    Long Text (stores JSON string)
// Security: View = Public, Create/Edit/Delete = Logged-in users

import { dg } from '../lib/selise';
import { SiteData } from '../types/vibe';
import { defaultRootNode } from '../utils/vibeDefaults';

export const contentService = {
  getSiteData: async (userId: string): Promise<SiteData | null> => {
    try {
      const result: any = await dg.query('user_site', {
        user_id: { _eq: userId }
      });
      const records = result?.user_site;
      if (!records || records.length === 0) return null;
      const record = records[0];
      return {
        user_id: record.user_id,
        username: record.username,
        is_published: record.is_published,
        rootNode: typeof record.root_node === 'string'
          ? JSON.parse(record.root_node)
          : record.root_node
      };
    } catch (err) {
      console.warn('getSiteData: Selise unavailable, falling back to localStorage', err);
      const data = localStorage.getItem(`vibe_site_${userId}`);
      return data ? JSON.parse(data) : null;
    }
  },

  getSiteDataByUsername: async (username: string): Promise<SiteData | null> => {
    try {
      const result: any = await dg.query('user_site', {
        username: { _eq: username }
      });
      const records = result?.user_site;
      if (!records || records.length === 0) return null;
      const record = records[0];
      return {
        user_id: record.user_id,
        username: record.username,
        is_published: record.is_published,
        rootNode: typeof record.root_node === 'string'
          ? JSON.parse(record.root_node)
          : record.root_node
      };
    } catch (err) {
      console.warn('getSiteDataByUsername: Selise unavailable, falling back to localStorage', err);
      const data = localStorage.getItem(`vibe_site_user_${username}`);
      return data ? JSON.parse(data) : null;
    }
  },

  saveSiteData: async (payload: SiteData): Promise<void> => {
    // Always save to localStorage first as backup
    localStorage.setItem(`vibe_site_${payload.user_id}`, JSON.stringify(payload));
    localStorage.setItem(`vibe_site_user_${payload.username}`, JSON.stringify(payload));

    try {
      await dg.mutate('user_site', {
        user_id: payload.user_id,
        username: payload.username,
        is_published: payload.is_published,
        root_node: JSON.stringify(payload.rootNode)
      });
    } catch (err) {
      console.warn('saveSiteData: Selise unavailable, saved to localStorage only', err);
    }
  },

  createDefaultSiteData: (userId: string, username: string): SiteData => ({
    user_id: userId,
    username,
    is_published: false,
    rootNode: JSON.parse(JSON.stringify(defaultRootNode))
  })
};
