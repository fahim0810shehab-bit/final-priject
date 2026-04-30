import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import { LayoutElement, VibeBuilderPage, VibeBuilderProject, VibeBuilderSettings } from '../types';
import { updateProject } from '../services';

interface EditorState {
  project: VibeBuilderProject | null;
  projectId: string | null;
  pageId: string | null;
  pages: VibeBuilderPage[];
  layout: LayoutElement[];
  selectedElementId: string | null;
  history: LayoutElement[][];
  historyIndex: number;
  saveStatus: 'idle' | 'saving' | 'saved';
  
  // Base Actions
  setProject: (project: VibeBuilderProject | null, initialPageId?: string) => void;
  setLayout: (layout: LayoutElement[]) => void;
  selectElement: (id: string | null) => void;
  updateElementProps: (id: string, props: Record<string, any>) => void;
  addElement: (element: LayoutElement, index?: number) => void;
  moveElement: (fromIndex: number, toIndex: number) => void;
  removeElement: (id: string) => void;
  
  // Page Actions
  switchPage: (newPageId: string) => Promise<boolean>;
  addPage: (name: string) => Promise<boolean>;
  renamePage: (id: string, newName: string) => void;
  removePage: (id: string) => Promise<boolean>;

  // Save Status
  setSaveStatus: (status: 'idle' | 'saving' | 'saved') => void;
  
  // Undo/Redo
  undo: () => void;
  redo: () => void;

  // Settings
  updateSettings: (settings: Partial<VibeBuilderSettings>) => void;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  project: null,
  projectId: null,
  pageId: null,
  pages: [],
  layout: [],
  selectedElementId: null,
  history: [],
  historyIndex: -1,
  saveStatus: 'idle',

  setProject: (project, initialPageId) => {
    if (!project) return;
    const pages = project.pages || [];
    const targetPageId = initialPageId || pages[0]?.id || 'home';
    const page = pages.find(p => p.id === targetPageId) || pages[0];
    const initialLayout = page?.layout || [];
    
    set({
      project,
      projectId: project.projectId,
      pages,
      pageId: targetPageId,
      layout: initialLayout,
      selectedElementId: null,
      history: [initialLayout],
      historyIndex: 0
    });
  },

  updateSettings: (settings) => {
    const { project, projectId } = get();
    if (!project || !projectId) return;

    const updatedSettings = { ...project.settings, ...settings } as VibeBuilderSettings;
    const updatedProject = { ...project, settings: updatedSettings };

    set({ project: updatedProject, saveStatus: 'saving' });
    updateProject(projectId, { settings: updatedSettings }).then(success => {
      if (success) set({ saveStatus: 'saved' });
    });
  },

  setLayout: (layout) => {
    const { history, historyIndex, pages, pageId } = get();
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(layout);
    
    // Auto-update pages array so that it's always ready for saving
    const newPages = pages.map(p => p.id === pageId ? { ...p, layout } : p);

    set({ 
      layout,
      pages: newPages,
      history: newHistory,
      historyIndex: newHistory.length - 1,
      saveStatus: 'idle'
    });
  },

  selectElement: (id) => set({ selectedElementId: id }),

  updateElementProps: (id, props) => {
    const { layout, setLayout } = get();
    const newLayout = layout.map(el => 
      el.id === id ? { ...el, props: { ...el.props, ...props } } : el
    );
    setLayout(newLayout);
  },

  addElement: (element, index) => {
    const { layout, setLayout } = get();
    const newLayout = [...layout];
    if (typeof index === 'number') {
      newLayout.splice(index, 0, element);
    } else {
      newLayout.push(element);
    }
    setLayout(newLayout);
    get().selectElement(element.id);
  },

  moveElement: (fromIndex, toIndex) => {
    const { layout, setLayout } = get();
    const newLayout = [...layout];
    const [movedItem] = newLayout.splice(fromIndex, 1);
    newLayout.splice(toIndex, 0, movedItem);
    setLayout(newLayout);
  },

  removeElement: (id) => {
    const { layout, setLayout, selectedElementId, selectElement } = get();
    setLayout(layout.filter(el => el.id !== id));
    if (selectedElementId === id) {
      selectElement(null);
    }
  },

  // Page Actions
  switchPage: async (newPageId) => {
    const { pages, pageId, layout, projectId, saveStatus } = get();
    if (newPageId === pageId) return true;

    // The layout is already synced to pages array via setLayout, but just in case:
    const updatedPages = pages.map(p => p.id === pageId ? { ...p, layout } : p);
    
    const newPage = updatedPages.find(p => p.id === newPageId);
    if (!newPage) return false;

    // Trigger explicit save before switching if we were in the middle of changes
    if (projectId && saveStatus !== 'saved') {
      set({ saveStatus: 'saving' });
      const success = await updateProject(projectId, { pages: updatedPages });
      if (success) {
        set({ saveStatus: 'saved' });
      } else {
        return false; // Stop navigation if save fails
      }
    }

    set({
      pages: updatedPages,
      pageId: newPageId,
      layout: newPage.layout || [],
      selectedElementId: null,
      history: [newPage.layout || []],
      historyIndex: 0
    });
    return true;
  },

  addPage: async (name: string) => {
    const { pages, switchPage } = get();
    const id = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || uuidv4().substring(0, 6);
    
    // Avoid duplicate IDs
    let finalId = id;
    let counter = 1;
    while (pages.some(p => p.id === finalId)) {
      finalId = `${id}-${counter}`;
      counter++;
    }

    const newPage: VibeBuilderPage = {
      id: finalId,
      name,
      slug: `/${finalId}`,
      layout: [],
      meta: { title: name, description: '' }
    };

    const newPages = [...pages, newPage];
    set({ pages: newPages });
    return await switchPage(finalId);
  },

  renamePage: (id: string, newName: string) => {
    const { pages } = get();
    const newPages = pages.map(p => p.id === id ? { ...p, name: newName } : p);
    set({ pages: newPages });
  },

  removePage: async (id: string) => {
    const { pages, pageId, switchPage } = get();
    if (id === 'home') return false; // Cannot delete home page
    
    const newPages = pages.filter(p => p.id !== id);
    set({ pages: newPages });

    if (pageId === id) {
      return await switchPage('home');
    }
    return true;
  },

  setSaveStatus: (status) => set({ saveStatus: status }),

  undo: () => {
    const { history, historyIndex, pages, pageId } = get();
    if (historyIndex > 0) {
      const newLayout = history[historyIndex - 1];
      const newPages = pages.map(p => p.id === pageId ? { ...p, layout: newLayout } : p);
      
      set({ 
        layout: newLayout,
        pages: newPages,
        historyIndex: historyIndex - 1,
        saveStatus: 'idle'
      });
    }
  },

  redo: () => {
    const { history, historyIndex, pages, pageId } = get();
    if (historyIndex < history.length - 1) {
      const newLayout = history[historyIndex + 1];
      const newPages = pages.map(p => p.id === pageId ? { ...p, layout: newLayout } : p);
      
      set({ 
        layout: newLayout,
        pages: newPages,
        historyIndex: historyIndex + 1,
        saveStatus: 'idle'
      });
    }
  }
}));
