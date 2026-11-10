package com.rabbitstore.admin.dto;

import com.rabbitstore.common.enums.Role;
import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.util.UUID;

@Getter 
@Setter 
@Builder
public class UserResponse {

    private UUID id;

    private String name;

    private String email;

    private Role role;

}
