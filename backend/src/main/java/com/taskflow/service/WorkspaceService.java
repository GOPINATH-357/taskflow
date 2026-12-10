package com.taskflow.service;

import com.taskflow.dto.WorkspaceDtos.*;
import com.taskflow.entity.User;
import com.taskflow.entity.Workspace;
import com.taskflow.entity.WorkspaceMember;
import com.taskflow.entity.WorkspaceRole;
import com.taskflow.exception.ApiException;
import com.taskflow.repository.UserRepository;
import com.taskflow.repository.WorkspaceMemberRepository;
import com.taskflow.repository.WorkspaceRepository;
import com.taskflow.security.CurrentUser;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

@Service
public class WorkspaceService {

    private final WorkspaceRepository workspaceRepo;
    private final WorkspaceMemberRepository memberRepo;
    private final UserRepository userRepo;
    private final AccessService access;
    private final NotificationService notifications;

    public WorkspaceService(WorkspaceRepository workspaceRepo, WorkspaceMemberRepository memberRepo,
                            UserRepository userRepo, AccessService access,
                            NotificationService notifications) {
        this.workspaceRepo = workspaceRepo;
        this.memberRepo = memberRepo;
        this.userRepo = userRepo;
        this.access = access;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public List<WorkspaceDto> myWorkspaces() {
        return memberRepo.findByUserId(CurrentUser.id()).stream()
                .map(this::toDto)
                .sorted(Comparator.comparing(WorkspaceDto::name, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    /** The creator automatically becomes ADMIN of the new workspace. */
    @Transactional
    public WorkspaceDto create(WorkspaceRequest req) {
        User me = userRepo.findById(CurrentUser.id()).orElseThrow(() -> ApiException.notFound("User"));
        Workspace ws = new Workspace();
        ws.setName(req.name().trim());
        ws.setDescription(req.description());
        ws.setOwner(me);
        workspaceRepo.save(ws);
        WorkspaceMember m = memberRepo.save(new WorkspaceMember(ws, me, WorkspaceRole.ADMIN));
        return toDto(m);
    }

    @Transactional(readOnly = true)
    public WorkspaceDto get(Long workspaceId) {
        return toDto(access.requireMember(workspaceId));
    }

    @Transactional(readOnly = true)
    public List<MemberDto> members(Long workspaceId) {
        access.requireMember(workspaceId);
        return memberRepo.findByWorkspaceId(workspaceId).stream()
                .map(m -> new MemberDto(m.getUser().getId(), m.getUser().getName(),
                        m.getUser().getEmail(), m.getRole()))
                .sorted(Comparator.comparing(MemberDto::role).thenComparing(MemberDto::name))
                .toList();
    }

    /** Only ADMIN can invite. The invited person must already have an account. */
    @Transactional
    public MemberDto addMember(Long workspaceId, AddMemberRequest req) {
        WorkspaceMember admin = access.requireRole(workspaceId, WorkspaceRole.ADMIN);
        User user = userRepo.findByEmail(req.email().trim().toLowerCase())
                .orElseThrow(() -> ApiException.badRequest("No user registered with that email"));
        if (memberRepo.existsByWorkspaceIdAndUserId(workspaceId, user.getId())) {
            throw new ApiException(HttpStatus.CONFLICT, "User is already a member");
        }
        memberRepo.save(new WorkspaceMember(admin.getWorkspace(), user, req.role()));
        notifications.notify(user,
                "You were added to workspace \"" + admin.getWorkspace().getName() + "\" as " + req.role(),
                "/workspaces/" + workspaceId);
        return new MemberDto(user.getId(), user.getName(), user.getEmail(), req.role());
    }

    @Transactional
    public MemberDto changeRole(Long workspaceId, Long userId, ChangeRoleRequest req) {
        WorkspaceMember admin = access.requireRole(workspaceId, WorkspaceRole.ADMIN);
        WorkspaceMember target = memberRepo.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseThrow(() -> ApiException.notFound("Member"));
        protectOwner(admin.getWorkspace(), userId);
        target.setRole(req.role());
        return new MemberDto(userId, target.getUser().getName(), target.getUser().getEmail(), req.role());
    }

    @Transactional
    public void removeMember(Long workspaceId, Long userId) {
        WorkspaceMember admin = access.requireRole(workspaceId, WorkspaceRole.ADMIN);
        WorkspaceMember target = memberRepo.findByWorkspaceIdAndUserId(workspaceId, userId)
                .orElseThrow(() -> ApiException.notFound("Member"));
        protectOwner(admin.getWorkspace(), userId);
        memberRepo.delete(target);
    }

    private void protectOwner(Workspace ws, Long userId) {
        if (ws.getOwner().getId().equals(userId)) {
            throw ApiException.badRequest("The workspace owner cannot be changed or removed");
        }
    }

    private WorkspaceDto toDto(WorkspaceMember m) {
        Workspace ws = m.getWorkspace();
        return new WorkspaceDto(ws.getId(), ws.getName(), ws.getDescription(),
                ws.getOwner().getName(), m.getRole(), memberRepo.countByWorkspaceId(ws.getId()));
    }
}
