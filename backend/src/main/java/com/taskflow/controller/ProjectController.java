package com.taskflow.controller;

import com.taskflow.dto.DashboardDto;
import com.taskflow.dto.ProjectDtos.ProjectDto;
import com.taskflow.dto.TaskDtos.TaskDto;
import com.taskflow.dto.TaskDtos.TaskRequest;
import com.taskflow.service.DashboardService;
import com.taskflow.service.ProjectService;
import com.taskflow.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects/{projectId}")
public class ProjectController {

    private final ProjectService projectService;
    private final TaskService taskService;
    private final DashboardService dashboardService;

    public ProjectController(ProjectService projectService, TaskService taskService,
                             DashboardService dashboardService) {
        this.projectService = projectService;
        this.taskService = taskService;
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ProjectDto get(@PathVariable Long projectId) {
        return projectService.get(projectId);
    }

    @GetMapping("/tasks")
    public List<TaskDto> tasks(@PathVariable Long projectId) {
        return taskService.list(projectId);
    }

    @PostMapping("/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public TaskDto createTask(@PathVariable Long projectId, @Valid @RequestBody TaskRequest req) {
        return taskService.create(projectId, req);
    }

    @GetMapping("/dashboard")
    public DashboardDto dashboard(@PathVariable Long projectId) {
        return dashboardService.projectDashboard(projectId);
    }
}
