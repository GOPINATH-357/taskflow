package com.taskflow.dto;

import com.taskflow.entity.User;

public record UserDto(Long id, String name, String email) {
    public static UserDto from(User u) {
        return u == null ? null : new UserDto(u.getId(), u.getName(), u.getEmail());
    }
}
