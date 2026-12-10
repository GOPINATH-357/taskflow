package com.taskflow.controller;

import com.taskflow.dto.ProjectDtos.ProjectDto;
import com.taskflow.dto.ProjectDtos.ProjectRequest;
import com.taskflow.dto.WorkspaceDtos.*;
import com.taskflow.service.ProjectService;
import com.taskflow.service.WorkspaceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/workspaces")
public class WorkspaceController {

    private final WorkspaceService workspaceService;
    private final ProjectService projectService;

    public WorkspaceController(WorkspaceService workspaceService, ProjectService projectService) {
        this.workspaceService = workspaceService;
        this.projectService = projectService;
    }

    @GetMapping
    public List<WorkspaceDto> myWorkspaces() {
        return workspaceService.myWorkspaces();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WorkspaceDto create(@Valid @RequestBody WorkspaceRequest req) {
        return workspaceService.create(req);
    }

    @GetMapping("/{id}")
    public WorkspaceDto get(@PathVariable Long id) {
        return workspaceService.get(id);
    }

    // ---- members (team-member permissions)

    @GetMapping("/{id}/members")
    public List<MemberDto> members(@PathVariable Long id) {
        return workspaceService.members(id);
    }

    @PostMapping("/{id}/members")
    @ResponseStatus(HttpStatus.CREATED)
    public MemberDto addMember(@PathVariable Long id, @Valid @RequestBody AddMemberRequest req) {
        return workspaceService.addMember(id, req);
    }

    @PatchMapping("/{id}/members/{userId}")
    public MemberDto changeRole(@PathVariable Long id, @PathVariable Long userId,
                                @Valid @RequestBody ChangeRoleRequest req) {
        return workspaceService.changeRole(id, userId, req);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeMember(@PathVariable Long id, @PathVariable Long userId) {
        workspaceService.removeMember(id, userId);
    }

    // ---- projects inside a workspace

    @GetMapping("/{id}/projects")
    public List<ProjectDto> projects(@PathVariable Long id) {
        return projectService.list(id);
    }

    @PostMapping("/{id}/projects")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectDto createProject(@PathVariable Long id, @Valid @RequestBody ProjectRequest req) {
        return projectService.create(id, req);
    }
}
