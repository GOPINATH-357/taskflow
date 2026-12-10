package com.taskflow.service;

import com.taskflow.dto.TaskDtos.*;
import com.taskflow.entity.*;
import com.taskflow.exception.ApiException;
import com.taskflow.repository.CommentRepository;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.UserRepository;
import com.taskflow.repository.WorkspaceMemberRepository;
import com.taskflow.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final TaskRepository taskRepo;
    private final CommentRepository commentRepo;
    private final UserRepository userRepo;
    private final WorkspaceMemberRepository memberRepo;
    private final AccessService access;
    private final NotificationService notifications;

    public TaskService(TaskRepository taskRepo, CommentRepository commentRepo, UserRepository userRepo,
                       WorkspaceMemberRepository memberRepo, AccessService access,
                       NotificationService notifications) {
        this.taskRepo = taskRepo;
        this.commentRepo = commentRepo;
        this.userRepo = userRepo;
        this.memberRepo = memberRepo;
        this.access = access;
        this.notifications = notifications;
    }

    // ---------------------------------------------------------------- tasks

    @Transactional(readOnly = true)
    public List<TaskDto> list(Long projectId) {
        access.projectForMember(projectId);
        return taskRepo.findByProjectIdOrderByPositionAsc(projectId).stream().map(TaskDto::from).toList();
    }

    @Transactional
    public TaskDto create(Long projectId, TaskRequest req) {
        Project project = access.projectForMember(projectId);
        User me = currentUser();

        Task t = new Task();
        t.setProject(project);
        t.setCreatedBy(me);
        applyFields(t, req, project);
        t.setPosition(taskRepo.findByProjectIdAndStatusOrderByPositionAsc(projectId, t.getStatus()).size());
        taskRepo.save(t);

        if (t.getAssignee() != null) {
            notifications.notify(t.getAssignee(),
                    me.getName() + " assigned you \"" + t.getTitle() + "\"", link(t));
        }
        return TaskDto.from(t);
    }

    @Transactional
    public TaskDto update(Long taskId, TaskRequest req) {
        Task t = access.loadTask(taskId);
        access.requireMember(t.getProject().getWorkspace().getId());
        User previousAssignee = t.getAssignee();
        TaskStatus previousStatus = t.getStatus();

        applyFields(t, req, t.getProject());
        if (t.getStatus() != previousStatus) {
            moveToColumn(t, previousStatus, t.getStatus(), null);
        }

        if (t.getAssignee() != null && !Objects.equals(id(previousAssignee), t.getAssignee().getId())) {
            notifications.notify(t.getAssignee(),
                    currentUser().getName() + " assigned you \"" + t.getTitle() + "\"", link(t));
        }
        return TaskDto.from(t);
    }

    /** Called by the drag-and-drop board. */
    @Transactional
    public TaskDto updateStatus(Long taskId, StatusUpdateRequest req) {
        Task t = access.loadTask(taskId);
        access.requireMember(t.getProject().getWorkspace().getId());
        TaskStatus old = t.getStatus();
        moveToColumn(t, old, req.status(), req.position());

        if (old != req.status()) {
            String msg = currentUser().getName() + " moved \"" + t.getTitle() + "\" to " + pretty(req.status());
            notifyInvolved(t, msg);
        }
        return TaskDto.from(t);
    }

    /** Only ADMIN / MANAGER, or the person who created the task, may delete it. */
    @Transactional
    public void delete(Long taskId) {
        Task t = access.loadTask(taskId);
        WorkspaceMember m = access.requireMember(t.getProject().getWorkspace().getId());
        boolean isCreator = t.getCreatedBy().getId().equals(CurrentUser.id());
        if (m.getRole() == WorkspaceRole.MEMBER && !isCreator) {
            throw ApiException.forbidden("Only admins, managers or the task creator can delete a task");
        }
        commentRepo.deleteByTaskId(taskId);
        Long projectId = t.getProject().getId();
        TaskStatus status = t.getStatus();
        taskRepo.delete(t);
        taskRepo.flush();
        renumber(taskRepo.findByProjectIdAndStatusOrderByPositionAsc(projectId, status));
    }

    // ------------------------------------------------------------- comments

    @Transactional(readOnly = true)
    public List<CommentDto> comments(Long taskId) {
        Task t = access.loadTask(taskId);
        access.requireMember(t.getProject().getWorkspace().getId());
        return commentRepo.findByTaskIdOrderByCreatedAtAsc(taskId).stream().map(this::toDto).toList();
    }

    @Transactional
    public CommentDto addComment(Long taskId, CommentRequest req) {
        Task t = access.loadTask(taskId);
        access.requireMember(t.getProject().getWorkspace().getId());
        Comment c = new Comment();
        c.setTask(t);
        c.setAuthor(currentUser());
        c.setContent(req.content().trim());
        commentRepo.save(c);
        notifyInvolved(t, c.getAuthor().getName() + " commented on \"" + t.getTitle() + "\"");
        return toDto(c);
    }

    // -------------------------------------------------------------- helpers

    private void applyFields(Task t, TaskRequest req, Project project) {
        t.setTitle(req.title().trim());
        t.setDescription(req.description());
        if (req.status() != null) t.setStatus(req.status());
        if (req.priority() != null) t.setPriority(req.priority());
        if (req.startDate() != null && req.dueDate() != null && req.startDate().isAfter(req.dueDate())) {
            throw ApiException.badRequest("Start date cannot be after the due date");
        }
        t.setStartDate(req.startDate());
        t.setDueDate(req.dueDate());

        if (req.assigneeId() == null) {
            t.setAssignee(null);
        } else {
            Long wsId = project.getWorkspace().getId();
            if (!memberRepo.existsByWorkspaceIdAndUserId(wsId, req.assigneeId())) {
                throw ApiException.badRequest("Assignee must be a member of this workspace");
            }
            t.setAssignee(userRepo.getReferenceById(req.assigneeId()));
        }

        Set<String> labels = req.labels() == null ? new HashSet<>() : req.labels().stream()
                .filter(Objects::nonNull).map(String::trim).filter(s -> !s.isEmpty())
                .collect(Collectors.toCollection(HashSet::new));
        t.getLabels().clear();
        t.getLabels().addAll(labels);
    }

    /** Places the task at `position` in the target column and re-numbers both columns. */
    private void moveToColumn(Task t, TaskStatus from, TaskStatus to, Integer position) {
        Long projectId = t.getProject().getId();
        List<Task> target = new ArrayList<>(taskRepo.findByProjectIdAndStatusOrderByPositionAsc(projectId, to));
        target.removeIf(x -> x.getId().equals(t.getId()));
        int index = position == null ? target.size() : Math.max(0, Math.min(position, target.size()));
        target.add(index, t);
        t.setStatus(to);
        renumber(target);

        if (from != to) {
            List<Task> source = new ArrayList<>(taskRepo.findByProjectIdAndStatusOrderByPositionAsc(projectId, from));
            source.removeIf(x -> x.getId().equals(t.getId()));
            renumber(source);
        }
    }

    private void renumber(List<Task> column) {
        for (int i = 0; i < column.size(); i++) column.get(i).setPosition(i);
    }

    /** Notifies the assignee and creator (not the person doing the action). */
    private void notifyInvolved(Task t, String message) {
        Map<Long, User> people = new LinkedHashMap<>();
        if (t.getAssignee() != null) people.put(t.getAssignee().getId(), t.getAssignee());
        people.put(t.getCreatedBy().getId(), t.getCreatedBy());
        people.values().forEach(u -> notifications.notify(u, message, link(t)));
    }

    private CommentDto toDto(Comment c) {
        return new CommentDto(c.getId(), c.getContent(),
                com.taskflow.dto.UserDto.from(c.getAuthor()), c.getCreatedAt());
    }

    private User currentUser() {
        return userRepo.findById(CurrentUser.id()).orElseThrow(() -> ApiException.notFound("User"));
    }

    private static Long id(User u) { return u == null ? null : u.getId(); }

    private static String link(Task t) { return "/projects/" + t.getProject().getId() + "?task=" + t.getId(); }

    private static String pretty(TaskStatus s) {
        return switch (s) {
            case TODO -> "To Do";
            case IN_PROGRESS -> "In Progress";
            case COMPLETED -> "Completed";
        };
    }
}