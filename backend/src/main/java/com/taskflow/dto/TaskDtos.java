package com.taskflow.dto;

import com.taskflow.entity.Priority;
import com.taskflow.entity.Task;
import com.taskflow.entity.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Set;
import java.util.TreeSet;

public final class TaskDtos {
    private TaskDtos() {}

    public record TaskRequest(
            @NotBlank @Size(max = 200) String title,
            @Size(max = 2000) String description,
            TaskStatus status,
            Priority priority,
            LocalDate startDate,
            LocalDate dueDate,
            Long assigneeId,
            Set<@Size(max = 30) String> labels) {}

    /** Sent by the board when a card is dragged to a column / new position. */
    public record StatusUpdateRequest(@NotNull TaskStatus status, Integer position) {}

    public record TaskDto(Long id, String title, String description, TaskStatus status,
                          Priority priority, LocalDate startDate, LocalDate dueDate, int position, Long projectId,
                          UserDto assignee, UserDto createdBy, Set<String> labels,
                          boolean overdue, LocalDateTime createdAt) {
        public static TaskDto from(Task t) {
            return new TaskDto(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(),
                    t.getPriority(), t.getStartDate(), t.getDueDate(), t.getPosition(), t.getProject().getId(),
                    UserDto.from(t.getAssignee()), UserDto.from(t.getCreatedBy()),
                    new TreeSet<>(t.getLabels()), t.isOverdue(), t.getCreatedAt());
        }
    }

    public record CommentRequest(@NotBlank @Size(max = 2000) String content) {}

    public record CommentDto(Long id, String content, UserDto author, LocalDateTime createdAt) {}
}