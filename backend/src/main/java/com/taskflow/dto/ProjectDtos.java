package com.taskflow.dto;

import com.taskflow.entity.WorkspaceRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class ProjectDtos {
    private ProjectDtos() {}

    public record ProjectRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 500) String description) {}

    /** myRole tells the frontend which buttons to show (backend still enforces it). */
    public record ProjectDto(Long id, String name, String description,
                             Long workspaceId, String workspaceName, WorkspaceRole myRole) {}
}
