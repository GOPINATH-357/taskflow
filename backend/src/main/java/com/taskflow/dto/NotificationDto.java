package com.taskflow.dto;

import com.taskflow.entity.Notification;

import java.time.LocalDateTime;

public record NotificationDto(Long id, String message, String link, boolean read, LocalDateTime createdAt) {
    public static NotificationDto from(Notification n) {
        return new NotificationDto(n.getId(), n.getMessage(), n.getLink(), n.isRead(), n.getCreatedAt());
    }
}
