package com.taskflow.service;

import com.taskflow.dto.DashboardDto;
import com.taskflow.dto.DashboardDto.MemberWorkload;
import com.taskflow.dto.TaskDtos.TaskDto;
import com.taskflow.entity.*;
import com.taskflow.repository.TaskRepository;
import com.taskflow.repository.WorkspaceMemberRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

/** Dashboard for Project Managers / Leads (ADMIN and MANAGER roles). */
@Service
public class DashboardService {

    private final TaskRepository taskRepo;
    private final WorkspaceMemberRepository memberRepo;
    private final AccessService access;

    public DashboardService(TaskRepository taskRepo, WorkspaceMemberRepository memberRepo,
                            AccessService access) {
        this.taskRepo = taskRepo;
        this.memberRepo = memberRepo;
        this.access = access;
    }

    @Transactional(readOnly = true)
    public DashboardDto projectDashboard(Long projectId) {
        Project project = access.loadProject(projectId);
        Long wsId = project.getWorkspace().getId();
        access.requireRole(wsId, WorkspaceRole.ADMIN, WorkspaceRole.MANAGER);

        List<Task> tasks = taskRepo.findByProjectIdOrderByPositionAsc(projectId);
        long todo = count(tasks, TaskStatus.TODO);
        long inProgress = count(tasks, TaskStatus.IN_PROGRESS);
        long completed = count(tasks, TaskStatus.COMPLETED);
        long overdue = tasks.stream().filter(Task::isOverdue).count();
        int percent = tasks.isEmpty() ? 0 : (int) Math.round(completed * 100.0 / tasks.size());

        Map<String, Long> byPriority = new LinkedHashMap<>();
        for (Priority p : Priority.values()) {
            byPriority.put(p.name(), tasks.stream().filter(t -> t.getPriority() == p).count());
        }

        List<MemberWorkload> workload = memberRepo.findByWorkspaceId(wsId).stream()
                .map(m -> {
                    Long uid = m.getUser().getId();
                    long open = tasks.stream().filter(t -> isAssignedTo(t, uid)
                            && t.getStatus() != TaskStatus.COMPLETED).count();
                    long done = tasks.stream().filter(t -> isAssignedTo(t, uid)
                            && t.getStatus() == TaskStatus.COMPLETED).count();
                    return new MemberWorkload(m.getUser().getName(), open, done);
                })
                .sorted(Comparator.comparingLong(MemberWorkload::open).reversed())
                .toList();

        LocalDate inAWeek = LocalDate.now().plusDays(7);
        List<TaskDto> upcoming = tasks.stream()
                .filter(t -> t.getStatus() != TaskStatus.COMPLETED && t.getDueDate() != null
                        && !t.getDueDate().isAfter(inAWeek))
                .sorted(Comparator.comparing(Task::getDueDate))
                .limit(10)
                .map(TaskDto::from)
                .toList();

        return new DashboardDto(project.getName(), tasks.size(), todo, inProgress, completed,
                overdue, percent, byPriority, workload, upcoming);
    }

    private static long count(List<Task> tasks, TaskStatus s) {
        return tasks.stream().filter(t -> t.getStatus() == s).count();
    }

    private static boolean isAssignedTo(Task t, Long userId) {
        return t.getAssignee() != null && t.getAssignee().getId().equals(userId);
    }
}
