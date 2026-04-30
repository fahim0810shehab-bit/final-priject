import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { v4 as uuidv4 } from 'uuid';
import { useEditorStore } from './store';
import { getProjectById, updateProject } from '../services';
import { TopBar } from './TopBar';
import { LeftSidebar } from './LeftSidebar';
import { Canvas } from './Canvas';
import { RightInspector } from './RightInspector';
import { LoadingOverlay } from '@/components/core';
import { componentMap } from './components/registry';

export const EditorPage = () => {
  const { projectId, pageId } = useParams<{ projectId: string, pageId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeType, setActiveType] = useState<string | null>(null);

  const { project, layout, setProject, addElement, moveElement, setSaveStatus } = useEditorStore();
  const lastSavedLayout = useRef<string>('');

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId || !pageId) return;
      setLoading(true);
      const data = await getProjectById(projectId);
      if (data) {
        const pages = data.pages || [];
        const activePage = pages.find(p => p.id === pageId);
        
        if (!activePage && pageId !== 'home') {
          // Fallback to home if page doesn't exist
          navigate(`/editor/${projectId}/home`, { replace: true });
          return;
        }
        
        setProject(data, activePage ? pageId : 'home');
        if (activePage || pages[0]) {
          lastSavedLayout.current = JSON.stringify((activePage || pages[0]).layout || []);
        }
      } else {
        navigate('/vibebuilder');
      }
      setLoading(false);
    };
    fetchProject();
  }, [projectId, pageId, navigate, setProject]);

  useEffect(() => {
    if (!project || !projectId || !pageId || loading) return;

    const layoutString = JSON.stringify(layout);
    
    if (layoutString !== lastSavedLayout.current) {
      setSaveStatus('idle'); // Indicate unsaved changes
      
      const timer = setTimeout(async () => {
        setSaveStatus('saving');
        
        // Ensure we are saving the absolute latest pages array
        // We use the store's current pages array because the layout setter already updated it locally
        const currentPages = useEditorStore.getState().pages;
        
        const success = await updateProject(project.projectId, { pages: currentPages });
        if (success) {
          lastSavedLayout.current = layoutString;
          setSaveStatus('saved');
        }
      }, 800);
      
      return () => clearTimeout(timer);
    }
  }, [layout, project, projectId, pageId, loading, setSaveStatus]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    setActiveType(active.data.current?.componentType || 'element');
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveType(null);

    if (!over) return;

    if (active.data.current?.type === 'sidebar-item') {
      const componentType = active.data.current.componentType;
      
      const newElement = {
        id: `${componentType}-${uuidv4().substring(0, 8)}`,
        type: componentType,
        props: {}
      };

      let insertIndex = layout.length;
      if (over.id !== 'canvas-droppable') {
        insertIndex = layout.findIndex(el => el.id === over.id);
        if (insertIndex === -1) insertIndex = layout.length;
      }

      addElement(newElement, insertIndex);
      return;
    }

    if (active.data.current?.type === 'element' && over.data.current?.type === 'element' && active.id !== over.id) {
      const oldIndex = layout.findIndex(el => el.id === active.id);
      const newIndex = layout.findIndex(el => el.id === over.id);
      moveElement(oldIndex, newIndex);
    }
  };

  if (loading) return <LoadingOverlay />;

  const ActiveComponent = activeType && componentMap[activeType] ? componentMap[activeType] : null;

  return (
    <div className="flex flex-col h-screen w-full overflow-hidden">
      <TopBar />
      <DndContext 
        sensors={sensors}
        onDragStart={handleDragStart} 
        onDragEnd={handleDragEnd}
      >
        <div className="flex flex-1 w-full overflow-hidden bg-background">
          <LeftSidebar />
          <Canvas />
          <RightInspector />
        </div>

        <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
          {activeId && activeType ? (
            <div className="opacity-80 scale-105 shadow-xl ring-2 ring-primary">
              {activeId.startsWith('sidebar-') ? (
                <div className="p-3 bg-card border border-primary text-foreground rounded flex items-center justify-center min-w-[150px]">
                  {activeType.toUpperCase()}
                </div>
              ) : ActiveComponent ? (
                <ActiveComponent id={activeId} props={layout.find(el => el.id === activeId)?.props || {}} />
              ) : null}
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
