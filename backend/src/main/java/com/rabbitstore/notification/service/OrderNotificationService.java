package com.rabbitstore.notification.service;

import com.rabbitstore.common.entity.ShippingAddress;
import com.rabbitstore.notification.dto.OrderEmailDto;
import com.rabbitstore.notification.entity.NotificationRecord;
import com.rabbitstore.notification.enums.NotificationStatus;
import com.rabbitstore.notification.enums.NotificationType;
import com.rabbitstore.notification.repository.NotificationRecordRepository;
import com.rabbitstore.order.entity.Order;
import com.rabbitstore.order.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrderNotificationService {

    private static final int MAX_ATTEMPTS = 3;
    private static final DateTimeFormatter DOC_DATE_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final OrderRepository orderRepository;
    private final NotificationRecordRepository notificationRecordRepository;
    private final InvoiceService invoiceService;
    private final EmailService emailService;

    /**
     * Processes an order confirmation notification with database-backed deduplication
     * and bounded retries for transient SMTP failures. Never throws to callers.
     */
    public void sendOrderConfirmationIfEligible(UUID orderId) {
        if (orderId == null) {
            return;
        }

        OrderEmailDto emailDto;
        try {
            emailDto = loadOrderEmailDto(orderId);
        } catch (Exception ex) {
            log.error("Unable to load order {} for confirmation email: {}", orderId, ex.getMessage());
            return;
        }

        if (emailDto.getCustomerEmail() == null || emailDto.getCustomerEmail().isBlank()) {
            log.warn("Skipping confirmation email for order {}: customer email is missing", orderId);
            return;
        }

        NotificationRecord record = claimNotificationRecord(orderId, emailDto.getCustomerEmail());
        if (record == null) {
            // Already sent or claimed concurrently
            return;
        }

        byte[] pdfBytes;
        try {
            pdfBytes = invoiceService.generateOrderReceiptPdf(emailDto);
        } catch (Exception ex) {
            markFailed(record.getId(), 1, "PDF generation failed: " + ex.getMessage());
            log.error("PDF generation failed for order {}: {}", orderId, ex.getMessage(), ex);
            return;
        }

        String lastError = null;
        for (int attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
            try {
                emailService.sendOrderConfirmationEmail(emailDto, pdfBytes);
                markSent(record.getId(), attempt);
                return;
            } catch (Exception ex) {
                lastError = sanitizeError(ex.getMessage());
                log.warn("Attempt {}/{} failed sending order confirmation for order {}: {}",
                        attempt, MAX_ATTEMPTS, orderId, lastError);
                if (attempt < MAX_ATTEMPTS) {
                    sleepQuietly(1000L * attempt);
                }
            }
        }

        markFailed(record.getId(), MAX_ATTEMPTS, lastError);
        log.error("Exhausted {} attempts sending confirmation email for order {}", MAX_ATTEMPTS, orderId);
    }

    @Transactional(readOnly = true)
    public OrderEmailDto loadOrderEmailDto(UUID orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalStateException("Order not found: " + orderId));

        String customerName = order.getUser() != null ? order.getUser().getName() : "Customer";
        String customerEmail = order.getUser() != null ? order.getUser().getEmail() : null;

        List<OrderEmailDto.OrderItemInfo> items = order.getOrderItems().stream()
                .map(item -> {
                    double unitPrice = item.getPrice() != null ? item.getPrice() : 0.0;
                    int qty = item.getQuantity() != null ? item.getQuantity() : 0;
                    return OrderEmailDto.OrderItemInfo.builder()
                            .productName(item.getProductName())
                            .productImage(item.getProductImage())
                            .size(item.getSize())
                            .color(item.getColor())
                            .quantity(qty)
                            .unitPrice(unitPrice)
                            .lineTotal(unitPrice * qty)
                            .build();
                })
                .toList();

        double subtotal = items.stream().mapToDouble(OrderEmailDto.OrderItemInfo::getLineTotal).sum();
        double totalPrice = order.getTotalPrice() != null ? order.getTotalPrice() : subtotal;
        double shippingCharge = totalPrice > subtotal ? totalPrice - subtotal : 0.0;

        ShippingAddress addr = order.getShippingAddress();
        OrderEmailDto.ShippingInfo shippingInfo = addr == null ? null : OrderEmailDto.ShippingInfo.builder()
                .firstName(addr.getFirstName())
                .lastName(addr.getLastName())
                .address(addr.getAddress())
                .city(addr.getCity())
                .postalCode(addr.getPostalCode())
                .country(addr.getCountry())
                .phone(addr.getPhone())
                .build();

        LocalDateTime orderDate = order.getCreatedAt() != null ? order.getCreatedAt() : LocalDateTime.now();

        return OrderEmailDto.builder()
                .orderId(order.getId())
                .documentNumber(buildStableDocumentNumber(order.getId(), orderDate))
                .orderDate(orderDate)
                .orderStatus(order.getStatus() != null ? order.getStatus().name() : "PROCESSING")
                .customerName(customerName)
                .customerEmail(customerEmail)
                .paymentMethod(order.getPaymentMethod())
                .paid(Boolean.TRUE.equals(order.getIsPaid()))
                .paidAt(order.getPaidAt())
                .paymentReference(order.getPaymentReference())
                .shippingAddress(shippingInfo)
                .items(items)
                .subtotal(subtotal)
                .shippingCharge(shippingCharge)
                .totalPrice(totalPrice)
                .build();
    }

    /**
     * Generates a deterministic, stable receipt number from the persisted order ID and date.
     */
    public static String buildStableDocumentNumber(UUID orderId, LocalDateTime orderDate) {
        String datePart = (orderDate != null ? orderDate : LocalDateTime.now()).format(DOC_DATE_FMT);
        String idPart = orderId != null
                ? orderId.toString().replace("-", "").substring(0, 8).toUpperCase()
                : "00000000";
        return "RS-" + datePart + "-" + idPart;
    }

    @Transactional
    protected NotificationRecord claimNotificationRecord(UUID orderId, String recipient) {
        Optional<NotificationRecord> existing = notificationRecordRepository
                .findByOrderIdAndNotificationType(orderId, NotificationType.ORDER_CONFIRMATION);

        if (existing.isPresent()) {
            NotificationRecord record = existing.get();
            if (record.getStatus() == NotificationStatus.SENT || record.getStatus() == NotificationStatus.PENDING) {
                log.info("Duplicate confirmation notification skipped for orderId={} status={}",
                        orderId, record.getStatus());
                return null;
            }
            // Previous attempt failed — allow retry if explicitly re-invoked
            record.setStatus(NotificationStatus.PENDING);
            record.setLastAttemptedAt(LocalDateTime.now());
            return notificationRecordRepository.save(record);
        }

        try {
            NotificationRecord created = NotificationRecord.builder()
                    .orderId(orderId)
                    .notificationType(NotificationType.ORDER_CONFIRMATION)
                    .recipient(recipient)
                    .status(NotificationStatus.PENDING)
                    .attemptCount(0)
                    .lastAttemptedAt(LocalDateTime.now())
                    .build();
            return notificationRecordRepository.saveAndFlush(created);
        } catch (DataIntegrityViolationException ex) {
            log.info("Concurrent confirmation notification skipped for orderId={}", orderId);
            return null;
        }
    }

    @Transactional
    protected void markSent(UUID recordId, int attempts) {
        notificationRecordRepository.findById(recordId).ifPresent(record -> {
            record.setStatus(NotificationStatus.SENT);
            record.setAttemptCount(attempts);
            record.setLastAttemptedAt(LocalDateTime.now());
            record.setSentAt(LocalDateTime.now());
            record.setErrorMessage(null);
            notificationRecordRepository.save(record);
        });
    }

    @Transactional
    protected void markFailed(UUID recordId, int attempts, String errorMessage) {
        notificationRecordRepository.findById(recordId).ifPresent(record -> {
            record.setStatus(NotificationStatus.FAILED);
            record.setAttemptCount(attempts);
            record.setLastAttemptedAt(LocalDateTime.now());
            record.setErrorMessage(sanitizeError(errorMessage));
            notificationRecordRepository.save(record);
        });
    }

    private static String sanitizeError(String msg) {
        if (msg == null) return "Unknown error";
        return msg.length() > 950 ? msg.substring(0, 950) : msg;
    }

    private static void sleepQuietly(long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
    }
}
