package com.rabbitstore.notification.entity;

import com.rabbitstore.common.entity.BaseEntity;
import com.rabbitstore.notification.enums.NotificationStatus;
import com.rabbitstore.notification.enums.NotificationType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(
        name = "notification_records",
        uniqueConstraints = @UniqueConstraint(
                name = "uk_notification_order_type",
                columnNames = {"order_id", "notification_type"}
        )
)
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationRecord extends BaseEntity {

    @Column(name = "order_id", nullable = false)
    private UUID orderId;

    @Enumerated(EnumType.STRING)
    @Column(name = "notification_type", nullable = false, length = 50)
    private NotificationType notificationType;

    @Column(nullable = false)
    private String recipient;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private NotificationStatus status;

    @Column(nullable = false)
    @Builder.Default
    private int attemptCount = 0;

    private LocalDateTime lastAttemptedAt;

    private LocalDateTime sentAt;

    @Column(length = 1000)
    private String errorMessage;
}
