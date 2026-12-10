package com.rabbitstore.notification.event;

import java.util.UUID;

public record OrderPlacedEvent(UUID orderId) {
}
