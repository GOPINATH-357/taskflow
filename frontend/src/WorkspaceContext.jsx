import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from './api';

/**
 * Keeps the workspace list, the selected workspace and its projects for the sidebar.
 * Also controls the global "Create workspace" / "Create project" dialogs so any page can open them.
 */
const WorkspaceContext = createContext(null);

export function WorkspaceProvider({ children }) {
  const [workspaces, setWorkspaces] = useState([]);
  const [currentId, setCurrentIdState] = useState(() => Number(localStorage.getItem('workspaceId')) || null);
  const [projects, setProjects] = useState([]);
  const [dialog, setDialog] = useState(null); // null | 'workspace' | 'project'

  const openCreateWorkspace = useCallback(() => setDialog('workspace'), []);
  const openCreateProject = useCallback(() => setDialog('project'), []);
  const closeDialog = useCallback(() => setDialog(null), []);

  const setCurrentId = useCallback((id) => {
    const n = Number(id) || null;
    setCurrentIdState(n);
    if (n) localStorage.setItem('workspaceId', n);
  }, []);

  const loadWorkspaces = useCallback(async () => {
    const { data } = await api.get('/workspaces');
    setWorkspaces(data);
    return data;
  }, []);

  const loadProjects = useCallback(async () => {
    if (!currentId) return setProjects([]);
    try {
      const { data } = await api.get(`/workspaces/${currentId}/projects`);
      setProjects(data);
    } catch {
      setProjects([]);
    }
  }, [currentId]);

  useEffect(() => {
    loadWorkspaces().then((list) => {
      if (list.length && !list.some((w) => w.id === currentId)) setCurrentId(list[0].id);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { loadProjects(); }, [loadProjects]);

  const current = workspaces.find((w) => w.id === currentId) || null;

  return (
    <WorkspaceContext.Provider value={{
      workspaces, current, currentId, setCurrentId, projects, loadWorkspaces, loadProjects,
      dialog, openCreateWorkspace, openCreateProject, closeDialog,
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = () => useContext(WorkspaceContext);
