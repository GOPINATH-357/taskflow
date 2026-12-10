package com.taskflow.service;

import com.taskflow.entity.Project;
import com.taskflow.entity.Task;
import com.taskflow.entity.WorkspaceMember;
import com.taskflow.entity.WorkspaceRole;
import com.taskflow.exception.ApiException;
import com.taskflow.repository.ProjectRepository;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.WorkspaceMemberRepository;
import com.taskflow.security.CurrentUser;
import org.springframework.stereotype.Service;

import java.util.Arrays;

/**
 * Central place for team-member permission checks.
 *
 *  ADMIN   - everything, incl. managing members
 *  MANAGER - create projects, delete tasks, see the dashboard
 *  MEMBER  - create/update tasks, move cards, comment
 */
@Service
public class AccessService {

    private final WorkspaceMemberRepository memberRepo;
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;

    public AccessService(WorkspaceMemberRepository memberRepo, ProjectRepository projectRepo,
                         TaskRepository taskRepo) {
        this.memberRepo = memberRepo;
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
    }

    /** Returns the current user's membership or throws 403 if they are not in the workspace. */
    public WorkspaceMember requireMember(Long workspaceId) {
        return memberRepo.findByWorkspaceIdAndUserId(workspaceId, CurrentUser.id())
                .orElseThrow(() -> ApiException.forbidden("You are not a member of this workspace"));
    }

    public WorkspaceMember requireRole(Long workspaceId, WorkspaceRole... allowed) {
        WorkspaceMember m = requireMember(workspaceId);
        if (Arrays.stream(allowed).noneMatch(r -> r == m.getRole())) {
            throw ApiException.forbidden("This action needs role: " + Arrays.toString(allowed));
        }
        return m;
    }

    public Project loadProject(Long projectId) {
        return projectRepo.findById(projectId).orElseThrow(() -> ApiException.notFound("Project"));
    }

    public Task loadTask(Long taskId) {
        return taskRepo.findById(taskId).orElseThrow(() -> ApiException.notFound("Task"));
    }

    /** Loads a project and checks the user belongs to its workspace. */
    public Project projectForMember(Long projectId) {
        Project p = loadProject(projectId);
        requireMember(p.getWorkspace().getId());
        return p;
    }
}
