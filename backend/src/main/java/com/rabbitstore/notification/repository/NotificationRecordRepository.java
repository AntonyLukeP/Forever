package com.rabbitstore.notification.repository;

import com.rabbitstore.notification.entity.NotificationRecord;
import com.rabbitstore.notification.enums.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface NotificationRecordRepository extends JpaRepository<NotificationRecord, UUID> {

    Optional<NotificationRecord> findByOrderIdAndNotificationType(
            UUID orderId,
            NotificationType notificationType
    );
}
