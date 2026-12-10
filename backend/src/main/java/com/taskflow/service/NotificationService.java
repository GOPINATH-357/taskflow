package com.taskflow.service;

import com.taskflow.dto.NotificationDto;
import com.taskflow.entity.Notification;
import com.taskflow.entity.User;
import com.taskflow.exception.ApiException;
import com.taskflow.repository.NotificationRepository;
import com.taskflow.security.CurrentUser;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Objects;

@Service
public class NotificationService {

    private final NotificationRepository repo;

    public NotificationService(NotificationRepository repo) {
        this.repo = repo;
    }

    /** Creates an in-app notification. Users are never notified about their own actions. */
    @Transactional
    public void notify(User recipient, String message, String link) {
        if (recipient == null || Objects.equals(recipient.getId(), CurrentUser.id())) return;
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setMessage(message);
        n.setLink(link);
        repo.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationDto> mine() {
        return repo.findTop50ByRecipientIdOrderByCreatedAtDesc(CurrentUser.id())
                .stream().map(NotificationDto::from).toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Long> unreadCount() {
        return Map.of("count", repo.countByRecipientIdAndReadFalse(CurrentUser.id()));
    }

    @Transactional
    public void markRead(Long id) {
        Notification n = repo.findById(id).orElseThrow(() -> ApiException.notFound("Notification"));
        if (!n.getRecipient().getId().equals(CurrentUser.id())) {
            throw ApiException.forbidden("Not your notification");
        }
        n.setRead(true);
    }

    @Transactional
    public void markAllRead() {
        repo.findByRecipientIdAndReadFalse(CurrentUser.id()).forEach(n -> n.setRead(true));
    }
}
