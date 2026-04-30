import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProjectById } from './services';
import { VibeBuilderPage, VibeBuilderProject } from './types';
import { ReadOnlyRenderer } from './editor/components/ReadOnlyRenderer';

export const LiveSitePage = () => {
  const { projectId, pageId } = useParams<{ projectId: string, pageId?: string }>();
  const navigate = useNavigate();
  
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<VibeBuilderProject | null>(null);
  const [page, setPage] = useState<VibeBuilderPage | null>(null);
  const [notPublished, setNotPublished] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      if (!projectId) return;
      setLoading(true);
      const data = await getProjectById(projectId);
      if (data) {
        if (!data.published || !data.snapshot?.pages) {
          setNotPublished(true);
          setLoading(false);
          return;
        }

        const snapshotPages = data.snapshot.pages;
        const targetPageId = pageId || 'home';
        const activePage = snapshotPages.find(p => p.id === targetPageId);
        
        if (!activePage && targetPageId !== 'home') {
          navigate(`/site/${projectId}/home`, { replace: true });
          return;
        }

        setProject(data);
        const selectedPage = activePage || snapshotPages[0];
        setPage(selectedPage);
        
        // SEO Injection
        const globalSettings = data.settings;
        const pageTitle = selectedPage?.meta?.title || selectedPage?.name || 'VibeBuilder Site';
        const siteTitle = globalSettings?.siteTitle ? ` | ${globalSettings.siteTitle}` : '';
        document.title = `${pageTitle}${siteTitle}`;

        const description = selectedPage?.meta?.description || globalSettings?.seo?.description;
        if (description) {
          let metaDesc = document.querySelector('meta[name="description"]');
          if (!metaDesc) {
            metaDesc = document.createElement('meta');
            metaDesc.setAttribute('name', 'description');
            document.head.appendChild(metaDesc);
          }
          metaDesc.setAttribute('content', description);
        }

        if (globalSettings?.favicon) {
          let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement;
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = globalSettings.favicon;
        }
      }
      setLoading(false);
    };
    fetchProject();
  }, [projectId, pageId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-black rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium tracking-wide">Loading site...</p>
        </div>
      </div>
    );
  }

  if (notPublished) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center flex-col gap-4 bg-white text-black font-sans">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-gray-400">
            <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
            <path d="M21 3v5h-5" />
          </svg>
        </div>
        <h1 className="text-3xl font-bold text-gray-800">Site Not Published</h1>
        <p className="text-gray-500 max-w-md text-center">This website is currently being built and hasn't been published yet. Check back later.</p>
      </div>
    );
  }

  if (!project || !page) {
    return (
      <div className="h-screen w-full flex items-center justify-center flex-col gap-4 bg-white text-black font-sans">
        <h1 className="text-4xl font-bold">404</h1>
        <p className="text-gray-500 text-lg">The page you are looking for does not exist.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-black flex flex-col items-center font-sans animate-in fade-in duration-500">
      <div className="w-full max-w-6xl min-h-screen shadow-sm relative transition-all duration-300">
        {page.layout && page.layout.length > 0 ? (
          page.layout.map((element) => (
            <ReadOnlyRenderer key={element.id} element={element} />
          ))
        ) : (
          <div className="w-full h-screen flex flex-col items-center justify-center text-gray-400 bg-gray-50">
            <h2 className="text-2xl mb-2 font-medium text-gray-600">Empty Page</h2>
            <p>This page has no content yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};
