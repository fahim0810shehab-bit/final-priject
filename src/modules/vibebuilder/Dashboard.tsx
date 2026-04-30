import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/state/store/auth';
import { getProjects, createProject, updateProject, deleteProject } from './services';
import { VibeBuilderProject } from './types';
import { vibeTemplates, VibeBuilderTemplate } from './templates';
import { Plus, Globe, Edit2, Copy, Trash2, Layout, X } from 'lucide-react';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [projects, setProjects] = useState<VibeBuilderProject[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Modal & Filter State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('blank');
  const [filter, setFilter] = useState<'all' | 'published' | 'draft'>('all');

  const fetchProjects = async () => {
    if (!user?.itemId) return;
    setLoading(true);
    const data = await getProjects(user.itemId);
    setProjects(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleCreateProject = async () => {
    if (!user?.itemId) return;
    
    const template = vibeTemplates.find(t => t.id === selectedTemplateId) || vibeTemplates[0];
    const name = newProjectName.trim() || 'Untitled Project';
    
    const newProject = template.generateProject(user.itemId, name);
    
    const itemId = await createProject(newProject);
    if (itemId) {
      await fetchProjects();
      setIsModalOpen(false);
      setNewProjectName('');
      setSelectedTemplateId('blank');
    }
  };

  const handleDuplicate = async (project: VibeBuilderProject) => {
    if (!user?.itemId) return;
    const clone = { ...project };
    clone.projectId = crypto.randomUUID();
    clone.name = `${project.name} (Copy)`;
    clone.published = false;
    delete clone.publishedAt;
    delete clone.publicUrl;
    delete clone.snapshot;
    // Assuming ItemId shouldn't be passed in creation, but createProject uses specific payload
    
    await createProject(clone);
    fetchProjects();
  };

  const handleDelete = async (itemId: string, name: string) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      await deleteProject(itemId);
      fetchProjects();
    }
  };

  const filteredProjects = projects.filter(p => {
    if (filter === 'published') return p.published;
    if (filter === 'draft') return !p.published;
    return true;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground mt-1">Manage your websites and landing pages.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 flex items-center gap-2 font-medium shadow-sm transition-all"
        >
          <Plus size={16} />
          Create Project
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 border-b border-border pb-4">
        {(['all', 'published', 'draft'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === f ? 'bg-secondary text-secondary-foreground' : 'text-muted-foreground hover:bg-secondary/50'}`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="border border-border rounded-xl h-48 bg-muted/20 animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full py-12 text-center border border-dashed border-border rounded-xl bg-muted/10">
              <Layout className="mx-auto h-12 w-12 text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-medium">No projects found</h3>
              <p className="text-muted-foreground mt-1 mb-4">You don't have any projects matching this filter.</p>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="text-primary hover:underline font-medium"
              >
                Create your first project
              </button>
            </div>
          ) : (
            filteredProjects.map((project: any) => (
              <div 
                key={project.projectId} 
                className="group border border-border rounded-xl bg-card text-card-foreground shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col"
              >
                <div className="h-32 bg-muted flex items-center justify-center border-b border-border relative">
                  <Layout className="h-10 w-10 text-muted-foreground opacity-30" />
                  <div className="absolute top-3 right-3 flex gap-2">
                    {project.published ? (
                      <span className="bg-success/90 text-white text-xs px-2 py-0.5 rounded shadow-sm flex items-center gap-1 font-medium">
                        <Globe size={10} /> Published
                      </span>
                    ) : (
                      <span className="bg-secondary/90 text-secondary-foreground text-xs px-2 py-0.5 rounded shadow-sm font-medium">
                        Draft
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-lg truncate">{project.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {project.publishedAt ? `Published: ${new Date(project.publishedAt).toLocaleDateString()}` : 'Last edited recently'}
                  </p>
                  
                  <div className="mt-auto pt-4 flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/editor/${project.projectId}/home`)}
                      className="flex-1 bg-secondary text-secondary-foreground px-3 py-1.5 rounded text-sm font-medium hover:bg-secondary/80 transition-colors flex justify-center items-center gap-2"
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    {project.published && project.publicUrl && (
                      <a
                        href={project.publicUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-primary/10 text-primary px-3 py-1.5 rounded text-sm font-medium hover:bg-primary/20 transition-colors"
                        title="View Live Site"
                      >
                        <Globe size={14} />
                      </a>
                    )}
                    <div className="relative flex gap-1 ml-auto">
                      <button onClick={() => handleDuplicate(project)} className="p-1.5 text-muted-foreground hover:bg-secondary rounded" title="Duplicate">
                        <Copy size={14} />
                      </button>
                      <button onClick={() => handleDelete(project._id || project.ItemId, project.name)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Create Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-background rounded-xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-border flex justify-between items-center bg-surface">
              <h2 className="text-2xl font-bold">Create New Project</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto">
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Project Name</label>
                <input 
                  type="text" 
                  value={newProjectName}
                  onChange={e => setNewProjectName(e.target.value)}
                  placeholder="My Awesome Website"
                  className="w-full max-w-md bg-background border border-border rounded-md px-4 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  autoFocus
                />
              </div>

              <label className="block text-sm font-medium mb-3">Choose a Template</label>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {vibeTemplates.map(template => (
                  <div 
                    key={template.id}
                    onClick={() => setSelectedTemplateId(template.id)}
                    className={`cursor-pointer rounded-lg border-2 overflow-hidden transition-all ${selectedTemplateId === template.id ? 'border-primary shadow-md' : 'border-border hover:border-muted-foreground/50'}`}
                  >
                    <div className="h-32 bg-muted relative">
                      <img src={template.thumbnail} alt={template.name} className="w-full h-full object-cover" />
                      {selectedTemplateId === template.id && (
                        <div className="absolute top-2 right-2 bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full font-medium">
                          Selected
                        </div>
                      )}
                    </div>
                    <div className="p-3 bg-card">
                      <h4 className="font-semibold text-sm">{template.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{template.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-6 border-t border-border bg-surface flex justify-end gap-3 mt-auto">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-md font-medium text-muted-foreground hover:bg-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateProject}
                disabled={!newProjectName.trim()}
                className="bg-primary text-primary-foreground px-6 py-2 rounded-md hover:bg-primary/90 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Create Project
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
