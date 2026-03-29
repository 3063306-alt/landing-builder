import { create } from 'zustand';
import api from '../api/client';

interface Project {
  id: string;
  name: string;
  description?: string;
  domain?: string;
  created_at: string;
  updated_at: string;
}

interface Page {
  id: string;
  project_id: string;
  slug: string;
  title: string;
  blocks: Block[];
  seo: Record<string, any>;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

interface Block {
  id: string;
  type: string;
  content: Record<string, any>;
  order: number;
}

interface ProjectsState {
  projects: Project[];
  currentProject: Project | null;
  currentPage: Page | null;
  isLoading: boolean;
  
  fetchProjects: () => Promise<void>;
  createProject: (name: string, description?: string) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  
  fetchPages: (projectId: string) => Promise<Page[]>;
  createPage: (projectId: string, slug: string, title: string) => Promise<Page>;
  fetchPage: (pageId: string) => Promise<void>;
  updatePage: (pageId: string, data: Partial<Page>) => Promise<void>;
  
  addBlock: (block: Omit<Block, 'id'>) => void;
  updateBlock: (blockId: string, data: Partial<Block>) => void;
  deleteBlock: (blockId: string) => void;
  reorderBlocks: (blocks: Block[]) => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useProjectsStore = create<ProjectsState>((set, get) => ({
  projects: [],
  currentProject: null,
  currentPage: null,
  isLoading: false,

  fetchProjects: async () => {
    set({ isLoading: true });
    try {
      const response = await api.get('/projects/');
      set({ projects: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  createProject: async (name: string, description?: string) => {
    const response = await api.post('/projects/', { name, description });
    const project = response.data;
    set((state) => ({ projects: [project, ...state.projects] }));
    return project;
  },

  deleteProject: async (id: string) => {
    await api.delete(`/projects/${id}`);
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== id),
      currentProject: state.currentProject?.id === id ? null : state.currentProject,
    }));
  },

  fetchPages: async (projectId: string) => {
    const response = await api.get(`/pages/by-project/${projectId}`);
    return response.data;
  },

  createPage: async (projectId: string, slug: string, title: string) => {
    const response = await api.post('/pages/', { project_id: projectId, slug, title });
    return response.data;
  },

  fetchPage: async (pageId: string) => {
    const response = await api.get(`/pages/${pageId}`);
    set({ currentPage: response.data });
  },

  updatePage: async (pageId: string, data: Partial<Page>) => {
    const response = await api.patch(`/pages/${pageId}`, data);
    set({ currentPage: response.data });
  },

  addBlock: (block) => {
    const newBlock: Block = { ...block, id: generateId() };
    const currentPage = get().currentPage;
    if (currentPage) {
      set({
        currentPage: {
          ...currentPage,
          blocks: [...currentPage.blocks, newBlock],
        },
      });
    }
  },

  updateBlock: (blockId, data) => {
    const currentPage = get().currentPage;
    if (currentPage) {
      set({
        currentPage: {
          ...currentPage,
          blocks: currentPage.blocks.map((b) =>
            b.id === blockId ? { ...b, ...data } : b
          ),
        },
      });
    }
  },

  deleteBlock: (blockId) => {
    const currentPage = get().currentPage;
    if (currentPage) {
      set({
        currentPage: {
          ...currentPage,
          blocks: currentPage.blocks.filter((b) => b.id !== blockId),
        },
      });
    }
  },

  reorderBlocks: (blocks) => {
    const currentPage = get().currentPage;
    if (currentPage) {
      set({
        currentPage: {
          ...currentPage,
          blocks: blocks.map((b, i) => ({ ...b, order: i })),
        },
      });
    }
  },
}));
