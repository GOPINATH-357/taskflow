package com.taskflow.controller;

import com.taskflow.dto.TaskDtos.*;
import com.taskflow.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks/{taskId}")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PutMapping
    public TaskDto update(@PathVariable Long taskId, @Valid @RequestBody TaskRequest req) {
        return taskService.update(taskId, req);
    }

    @PatchMapping("/status")
    public TaskDto updateStatus(@PathVariable Long taskId, @Valid @RequestBody StatusUpdateRequest req) {
        return taskService.updateStatus(taskId, req);
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long taskId) {
        taskService.delete(taskId);
    }

    @GetMapping("/comments")
    public List<CommentDto> comments(@PathVariable Long taskId) {
        return taskService.comments(taskId);
    }

    @PostMapping("/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto addComment(@PathVariable Long taskId, @Valid @RequestBody CommentRequest req) {
        return taskService.addComment(taskId, req);
    }
}
