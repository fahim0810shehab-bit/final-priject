import React, { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import { Type, Image as ImageIcon, MousePointerClick, Square, FileText, Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { vibeTheme } from '../theme';
import { useEditorStore } from './store';
import { useNavigate } from 'react-router-dom';

interface SidebarItemProps {
  type: string;
  label: string;
  icon: React.ReactNode;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ type, label, icon }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `sidebar-${type}`,
    data: {
      type: 'sidebar-item',
      componentType: type
    }
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={`flex items-center gap-3 p-3 mb-2 rounded-md border border-border bg-card hover:bg-accent hover:text-accent-foreground cursor-grab ${isDragging ? 'opacity-50' : ''}`}
    >
      <div className="text-muted-foreground">{icon}</div>
      <span className="font-medium text-sm">{label}</span>
    </div>
  );
};
const PagesTab = () => {
  const { pages, pageId, projectId, addPage, removePage, renamePage, switchPage } = useEditorStore();
  const navigate = useNavigate();
  const [isCreating, setIsCreating] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleCreatePage = async () => {
    if (newPageName.trim()) {
      const success = await addPage(newPageName.trim());
      setIsCreating(false);
      setNewPageName('');
      const newPageId = useEditorStore.getState().pageId;
      if (success && newPageId) {
        navigate(`/editor/${projectId}/${newPageId}`);
      }
    }
  };

  const handleStartEdit = (id: string, name: string) => {
    setEditingPageId(id);
    setEditName(name);
  };

  const handleSaveEdit = (id: string) => {
    if (editName.trim()) {
      renamePage(id, editName.trim());
    }
    setEditingPageId(null);
  };

  const handleSwitchPage = async (id: string) => {
    const success = await switchPage(id);
    if (success) {
      navigate(`/editor/${projectId}/${id}`);
    }
  };

  const handleDeletePage = async (id: string) => {
    const success = await removePage(id);
    if (success) {
      const newPageId = useEditorStore.getState().pageId;
      navigate(`/editor/${projectId}/${newPageId}`);
    }
  };

  return (
    <div className="p-4 flex flex-col gap-2 h-full overflow-y-auto">
      {pages.map(page => (
        <div 
          key={page.id} 
          className={`group flex items-center justify-between p-3 rounded-md border ${pageId === page.id ? 'border-primary bg-primary/10' : 'border-border bg-card hover:bg-accent'} cursor-pointer transition-colors`}
          onClick={() => { if (editingPageId !== page.id) handleSwitchPage(page.id) }}
        >
          {editingPageId === page.id ? (
            <div className="flex items-center gap-2 w-full" onClick={e => e.stopPropagation()}>
              <input 
                autoFocus
                value={editName}
                onChange={e => setEditName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSaveEdit(page.id)}
                className="w-full bg-background border border-border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button onClick={() => handleSaveEdit(page.id)} className="text-success hover:bg-success/20 p-1 rounded"><Check size={14}/></button>
              <button onClick={() => setEditingPageId(null)} className="text-destructive hover:bg-destructive/20 p-1 rounded"><X size={14}/></button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3">
                <FileText size={16} className={pageId === page.id ? 'text-primary' : 'text-muted-foreground'} />
                <span className={`text-sm ${pageId === page.id ? 'font-medium text-primary' : ''}`}>{page.name}</span>
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={(e) => { e.stopPropagation(); handleStartEdit(page.id, page.name); }}
                  className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-accent-foreground/10 rounded"
                >
                  <Edit2 size={14} />
                </button>
                {page.id !== 'home' && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeletePage(page.id); }}
                    className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      ))}

      {isCreating ? (
        <div className="flex items-center gap-2 mt-2 p-2 rounded-md border border-border bg-card">
          <input 
            autoFocus
            placeholder="Page Name"
            value={newPageName}
            onChange={e => setNewPageName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreatePage()}
            className="w-full bg-background border border-border rounded px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <button onClick={handleCreatePage} className="text-success hover:bg-success/20 p-1 rounded"><Check size={14}/></button>
          <button onClick={() => { setIsCreating(false); setNewPageName(''); }} className="text-destructive hover:bg-destructive/20 p-1 rounded"><X size={14}/></button>
        </div>
      ) : (
        <button 
          onClick={() => setIsCreating(true)}
          className="mt-2 flex items-center justify-center gap-2 p-2 text-sm text-primary hover:bg-primary/10 rounded-md transition-colors border border-dashed border-primary"
        >
          <Plus size={16} /> Add Page
        </button>
      )}
    </div>
  );
};

const SettingsTab = () => {
  const { project, updateSettings } = useEditorStore();
  
  if (!project) return null;

  return (
    <div className="p-4 flex flex-col gap-4 text-sm">
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Site Title</label>
        <input 
          type="text"
          value={project.settings?.siteTitle || ''}
          onChange={e => updateSettings({ siteTitle: e.target.value })}
          className="w-full bg-background border border-border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="My Awesome Site"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Global Meta Description</label>
        <textarea 
          value={project.settings?.seo?.description || ''}
          onChange={e => updateSettings({ seo: { description: e.target.value } })}
          className="w-full bg-background border border-border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary resize-none h-24"
          placeholder="A short description of your site for search engines..."
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">Favicon URL</label>
        <input 
          type="text"
          value={project.settings?.favicon || ''}
          onChange={e => updateSettings({ favicon: e.target.value })}
          className="w-full bg-background border border-border rounded px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary"
          placeholder="https://example.com/favicon.ico"
        />
      </div>
    </div>
  );
};

export const LeftSidebar = () => {
  const [activeTab, setActiveTab] = useState<'components' | 'pages' | 'settings'>('components');

  const items = [
    { type: 'text', label: 'Text Block', icon: <Type size={18} /> },
    { type: 'image', label: 'Image', icon: <ImageIcon size={18} /> },
    { type: 'button', label: 'Button', icon: <MousePointerClick size={18} /> },
    { type: 'section', label: 'Section', icon: <Square size={18} /> },
  ];

  return (
    <div className="w-64 h-full border-r border-border bg-surface flex flex-col">
      <div className="flex border-b border-border">
        <button 
          onClick={() => setActiveTab('components')}
          className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'components' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Components
        </button>
        <button 
          onClick={() => setActiveTab('pages')}
          className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'pages' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Pages
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'settings' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
        >
          Settings
        </button>
      </div>

      {activeTab === 'components' && (
        <div className="p-4 flex-1 overflow-y-auto">
          {items.map(item => (
            <SidebarItem key={item.type} {...item} />
          ))}
        </div>
      )}
      
      {activeTab === 'pages' && <PagesTab />}
      {activeTab === 'settings' && <SettingsTab />}
    </div>
  );
};
