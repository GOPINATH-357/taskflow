package com.taskflow.dto;

import com.taskflow.entity.WorkspaceRole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class WorkspaceDtos {
    private WorkspaceDtos() {}

    public record WorkspaceRequest(
            @NotBlank @Size(max = 100) String name,
            @Size(max = 500) String description) {}

    public record WorkspaceDto(Long id, String name, String description,
                               String ownerName, WorkspaceRole myRole, long memberCount) {}

    public record AddMemberRequest(@NotBlank @Email String email, @NotNull WorkspaceRole role) {}

    public record ChangeRoleRequest(@NotNull WorkspaceRole role) {}

    public record MemberDto(Long userId, String name, String email, WorkspaceRole role) {}
}
