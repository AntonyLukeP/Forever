package com.rabbitstore.notification.listener;

import com.rabbitstore.notification.event.OrderPlacedEvent;
import com.rabbitstore.notification.service.OrderNotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
@RequiredArgsConstructor
public class OrderEmailListener {

    private final OrderNotificationService orderNotificationService;

    @Async("notificationExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderPlaced(OrderPlacedEvent event) {
        log.debug("Received OrderPlacedEvent for orderId={}", event.orderId());
        orderNotificationService.sendOrderConfirmationIfEligible(event.orderId());
    }
}
