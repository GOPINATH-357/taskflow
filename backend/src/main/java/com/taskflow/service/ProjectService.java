package com.taskflow.service;

import com.taskflow.dto.ProjectDtos.ProjectDto;
import com.taskflow.dto.ProjectDtos.ProjectRequest;
import com.taskflow.entity.Project;
import com.taskflow.entity.WorkspaceMember;
import com.taskflow.entity.WorkspaceRole;
import com.taskflow.repository.ProjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepo;
    private final AccessService access;

    public ProjectService(ProjectRepository projectRepo, AccessService access) {
        this.projectRepo = projectRepo;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public List<ProjectDto> list(Long workspaceId) {
        WorkspaceMember m = access.requireMember(workspaceId);
        return projectRepo.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId).stream()
                .map(p -> toDto(p, m.getRole())).toList();
    }

    @Transactional
    public ProjectDto create(Long workspaceId, ProjectRequest req) {
        WorkspaceMember m = access.requireRole(workspaceId, WorkspaceRole.ADMIN, WorkspaceRole.MANAGER);
        Project p = new Project();
        p.setName(req.name().trim());
        p.setDescription(req.description());
        p.setWorkspace(m.getWorkspace());
        return toDto(projectRepo.save(p), m.getRole());
    }

    @Transactional(readOnly = true)
    public ProjectDto get(Long projectId) {
        Project p = access.loadProject(projectId);
        WorkspaceMember m = access.requireMember(p.getWorkspace().getId());
        return toDto(p, m.getRole());
    }

    private ProjectDto toDto(Project p, WorkspaceRole myRole) {
        return new ProjectDto(p.getId(), p.getName(), p.getDescription(),
                p.getWorkspace().getId(), p.getWorkspace().getName(), myRole);
    }
}
