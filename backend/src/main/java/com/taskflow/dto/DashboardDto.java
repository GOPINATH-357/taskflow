package com.taskflow.dto;

import java.util.List;
import java.util.Map;

/** Summary numbers for the Project Manager / Lead dashboard. */
public record DashboardDto(
        String projectName,
        long totalTasks,
        long todo,
        long inProgress,
        long completed,
        long overdue,
        int completionPercent,
        Map<String, Long> byPriority,
        List<MemberWorkload> workload,
        List<TaskDtos.TaskDto> upcomingDeadlines) {

    public record MemberWorkload(String name, long open, long completed) {}
}
