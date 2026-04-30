import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEditorStore } from './store';
import { Play, Check, Loader2, Globe } from 'lucide-react';
import { vibeTheme } from '../theme';
import { publishProject } from '../services';

export const TopBar = () => {
  const navigate = useNavigate();
  const { projectId, pageId, pages, switchPage, saveStatus, layout } = useEditorStore();
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);

  const handlePreview = () => {
    if (projectId && pageId) {
      navigate(`/preview/${projectId}/${pageId}`);
    }
  };

  const handlePageSwitch = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newPageId = e.target.value;
    const success = await switchPage(newPageId);
    if (success) {
      navigate(`/editor/${projectId}/${newPageId}`);
    }
  };

  const handlePublish = async () => {
    if (!projectId) return;
    setIsPublishing(true);
    setPublishedUrl(null);
    
    // Ensure the absolute latest layout of the current page is stored in pages
    const updatedPages = pages.map(p => p.id === pageId ? { ...p, layout } : p);
    
    const url = await publishProject(projectId, updatedPages);
    if (url) {
      setPublishedUrl(url);
    }
    setIsPublishing(false);
  };

  return (
    <div className="h-14 w-full bg-surface border-b border-border flex items-center justify-between px-4 z-50">
      <div className="flex items-center gap-4">
        <div className="font-bold text-lg" style={{ fontFamily: vibeTheme.typography.headingFont }}>
          VibeBuilder
        </div>
        
        {/* Page Switcher */}
        <div className="flex items-center gap-2 border-l border-border pl-4 ml-2">
          <span className="text-xs text-muted-foreground uppercase tracking-wider">Page:</span>
          <select 
            value={pageId || ''} 
            onChange={handlePageSwitch}
            className="bg-background border border-border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary min-w-[120px]"
          >
            {pages.map(page => (
              <option key={page.id} value={page.id}>{page.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {publishedUrl && (
          <div className="text-sm flex items-center gap-2 bg-success/10 text-success px-3 py-1.5 rounded-md border border-success/20">
            <Check size={14} />
            <a href={publishedUrl} target="_blank" rel="noopener noreferrer" className="hover:underline font-medium">
              Live Site
            </a>
          </div>
        )}

        {/* Save Status Indicator */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground min-w-[100px] justify-end border-r border-border pr-4 mr-1">
          {saveStatus === 'saving' && (
            <>
              <Loader2 size={14} className="animate-spin" />
              <span>Saving...</span>
            </>
          )}
          {saveStatus === 'saved' && (
            <>
              <Check size={14} className="text-success" />
              <span>Saved</span>
            </>
          )}
          {saveStatus === 'idle' && (
            <span>Unsaved</span>
          )}
        </div>

        {/* Publish Button */}
        <button 
          onClick={handlePublish}
          disabled={isPublishing}
          className={`flex items-center gap-2 px-4 py-1.5 rounded-md transition-colors text-sm font-medium border ${isPublishing ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-background text-foreground hover:bg-accent border-border'}`}
        >
          {isPublishing ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
          Publish
        </button>

        {/* Preview Toggle */}
        <button 
          onClick={handlePreview}
          className="flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-md hover:bg-primary/90 transition-colors text-sm font-medium"
        >
          <Play size={14} />
          Preview
        </button>
      </div>
    </div>
  );
};
