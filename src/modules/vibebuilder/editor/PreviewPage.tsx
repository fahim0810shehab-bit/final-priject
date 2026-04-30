import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById } from '../services';
import { VibeBuilderPage, VibeBuilderProject } from '../types';
import { ReadOnlyRenderer } from './components/ReadOnlyRenderer';
import { LoadingOverlay } from '@/components/core';
import { ArrowLeft } from 'lucide-react';

export const PreviewPage = () => {
  const { projectId, pageId } = useParams<{ projectId: string, pageId: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<VibeBuilderProject | null>(null);
  const [page, setPage] = useState<VibeBuilderPage | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId || !pageId) return;
      setLoading(true);
      const data = await getProjectById(projectId);
      if (data) {
        const pages = data.pages || [];
        const activePage = pages.find(p => p.id === pageId);
        if (!activePage && pageId !== 'home') {
          navigate(`/preview/${projectId}/home`, { replace: true });
          return;
        }
        setProject(data);
        setPage(activePage || pages[0]);
      }
      setLoading(false);
    };
    fetchProject();
  }, [projectId, pageId]);

  if (loading) return <LoadingOverlay />;

  if (!project || !page) {
    return (
      <div className="h-screen w-full flex items-center justify-center flex-col gap-4">
        <h1 className="text-2xl font-bold">Preview Not Found</h1>
        <button onClick={() => navigate('/vibebuilder')} className="text-primary hover:underline">
          Return to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black relative flex flex-col items-center">
      <button 
        onClick={() => navigate(`/editor/${projectId}/${pageId}`)}
        className="fixed top-4 left-4 z-50 flex items-center gap-2 bg-foreground text-background px-4 py-2 rounded-full shadow-lg hover:bg-foreground/90 transition-all font-medium text-sm opacity-50 hover:opacity-100"
      >
        <ArrowLeft size={16} />
        Exit Preview
      </button>

      <div className="w-full max-w-4xl min-h-screen shadow-2xl relative">
        {page.layout && page.layout.length > 0 ? (
          page.layout.map((element) => (
            <ReadOnlyRenderer key={element.id} element={element} />
          ))
        ) : (
          <div className="w-full h-screen flex flex-col items-center justify-center text-gray-400">
            <h2 className="text-2xl mb-2 font-medium">Empty Page</h2>
            <p>This page has no content to preview.</p>
          </div>
        )}
      </div>
    </div>
  );
};
