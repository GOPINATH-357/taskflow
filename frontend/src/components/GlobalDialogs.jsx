import { useNavigate } from 'react-router-dom';
import { useWorkspace } from '../WorkspaceContext.jsx';
import CreateWorkspaceModal from './CreateWorkspaceModal.jsx';
import CreateProjectModal from './CreateProjectModal.jsx';

/**
 * Renders the "Create workspace" and "Create project" dialogs at app level,
 * so the sidebar, home page and workspace page can all open the same dialog.
 */
export default function GlobalDialogs() {
  const { dialog, closeDialog, current, loadWorkspaces, loadProjects, setCurrentId } = useWorkspace();
  const navigate = useNavigate();

  if (dialog === 'workspace') {
    return (
      <CreateWorkspaceModal
        onClose={closeDialog}
        onCreated={async (ws) => {
          closeDialog();
          await loadWorkspaces();
          setCurrentId(ws.id);
          navigate(`/workspaces/${ws.id}`);
        }}
      />
    );
  }

  if (dialog === 'project' && current) {
    return (
      <CreateProjectModal
        workspace={current}
        onClose={closeDialog}
        onCreated={async (p) => {
          closeDialog();
          await loadProjects();
          navigate(`/projects/${p.id}`);
        }}
      />
    );
  }

  return null;
}
