package com.rabbitstore.notification.service;

import com.rabbitstore.cart.repository.CartRepository;
import com.rabbitstore.checkout.entity.Checkout;
import com.rabbitstore.checkout.entity.CheckoutItem;
import com.rabbitstore.checkout.repository.CheckoutRepository;
import com.rabbitstore.checkout.service.impl.CheckoutServiceImpl;
import com.rabbitstore.common.entity.ShippingAddress;
import com.rabbitstore.common.enums.OrderStatus;
import com.rabbitstore.common.enums.PaymentStatus;
import com.rabbitstore.notification.dto.OrderEmailDto;
import com.rabbitstore.notification.entity.NotificationRecord;
import com.rabbitstore.notification.enums.NotificationStatus;
import com.rabbitstore.notification.enums.NotificationType;
import com.rabbitstore.notification.event.OrderPlacedEvent;
import com.rabbitstore.notification.repository.NotificationRecordRepository;
import com.rabbitstore.order.entity.Order;
import com.rabbitstore.order.entity.OrderItem;
import com.rabbitstore.order.repository.OrderRepository;
import com.rabbitstore.product.entity.Product;
import com.rabbitstore.product.repository.ProductRepository;
import com.rabbitstore.user.entity.User;
import com.rabbitstore.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mail.MailSendException;

import java.lang.reflect.Proxy;
import java.time.LocalDateTime;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;

class OrderNotificationAndEligibilityTest {

    @Test
    void razorpayPaidCheckout_finalizePublishesOrderPlacedEvent() {
        UUID checkoutId = UUID.randomUUID();
        UUID orderId = UUID.randomUUID();
        Checkout checkout = buildCheckout(checkoutId, "Razorpay", PaymentStatus.PAID);

        List<Object> publishedEvents = new ArrayList<>();
        List<Order> savedOrders = new ArrayList<>();

        CheckoutServiceImpl service = createCheckoutService(
                Map.of(checkoutId, checkout),
                Map.of(),
                savedOrders,
                orderId,
                publishedEvents
        );

        service.finalizeCheckout(checkoutId);

        assertEquals(1, savedOrders.size());
        assertTrue(savedOrders.get(0).getIsPaid());
        assertEquals(1, publishedEvents.size());
        assertEquals(new OrderPlacedEvent(orderId), publishedEvents.get(0));
    }

    @Test
    void razorpayUnpaidCheckout_finalizeFailsAndDoesNotPublishEvent() {
        UUID checkoutId = UUID.randomUUID();
        Checkout checkout = buildCheckout(checkoutId, "Razorpay", PaymentStatus.PENDING);

        List<Object> publishedEvents = new ArrayList<>();
        List<Order> savedOrders = new ArrayList<>();

        CheckoutServiceImpl service = createCheckoutService(
                Map.of(checkoutId, checkout),
                Map.of(),
                savedOrders,
                UUID.randomUUID(),
                publishedEvents
        );

        assertThrows(RuntimeException.class, () -> service.finalizeCheckout(checkoutId));
        assertTrue(savedOrders.isEmpty());
        assertTrue(publishedEvents.isEmpty());
    }

    @Test
    void codCheckout_finalizeCreatesUnpaidOrderAndPublishesEvent() {
        UUID checkoutId = UUID.randomUUID();
        UUID orderId = UUID.randomUUID();
        Checkout checkout = buildCheckout(checkoutId, "COD", PaymentStatus.PENDING);

        List<Object> publishedEvents = new ArrayList<>();
        List<Order> savedOrders = new ArrayList<>();

        CheckoutServiceImpl service = createCheckoutService(
                Map.of(checkoutId, checkout),
                Map.of(),
                savedOrders,
                orderId,
                publishedEvents
        );

        service.finalizeCheckout(checkoutId);

        assertEquals(1, savedOrders.size());
        assertFalse(savedOrders.get(0).getIsPaid());
        assertNull(savedOrders.get(0).getPaidAt());
        assertEquals(1, publishedEvents.size());
        assertEquals(new OrderPlacedEvent(orderId), publishedEvents.get(0));
    }

    @Test
    void repeatedFinalizeForSameCheckout_isIdempotentAndDoesNotRepublishEvent() {
        UUID checkoutId = UUID.randomUUID();
        List<Object> publishedEvents = new ArrayList<>();
        List<Order> savedOrders = new ArrayList<>();

        CheckoutServiceImpl service = createCheckoutService(
                Map.of(),
                Map.of(checkoutId, new Order()),
                savedOrders,
                UUID.randomUUID(),
                publishedEvents
        );

        service.finalizeCheckout(checkoutId);

        assertTrue(savedOrders.isEmpty());
        assertTrue(publishedEvents.isEmpty());
    }

    @Test
    void duplicateNotificationForSameOrder_isSkippedWhenAlreadySent() {
        UUID orderId = UUID.randomUUID();
        Order order = buildPersistedOrder(orderId);

        NotificationRecord alreadySent = NotificationRecord.builder()
                .orderId(orderId)
                .notificationType(NotificationType.ORDER_CONFIRMATION)
                .recipient("buyer@example.com")
                .status(NotificationStatus.SENT)
                .build();
        alreadySent.setId(UUID.randomUUID());

        Map<UUID, NotificationRecord> records = new HashMap<>();
        records.put(alreadySent.getId(), alreadySent);

        List<OrderEmailDto> sentEmails = new ArrayList<>();
        OrderNotificationService notificationService = new OrderNotificationService(
                orderRepo(Map.of(orderId, order), Map.of(), new ArrayList<>(), orderId),
                notificationRepo(records),
                new InvoiceService(),
                new StubEmailService(sentEmails, false)
        );

        notificationService.sendOrderConfirmationIfEligible(orderId);

        assertTrue(sentEmails.isEmpty());
    }

    @Test
    void smtpFailure_doesNotThrowAndRecordsFailedStatusAfterBoundedRetries() {
        UUID orderId = UUID.randomUUID();
        Order order = buildPersistedOrder(orderId);

        Map<UUID, NotificationRecord> records = new HashMap<>();
        List<OrderEmailDto> attemptedEmails = new ArrayList<>();

        OrderNotificationService notificationService = new OrderNotificationService(
                orderRepo(Map.of(orderId, order), Map.of(), new ArrayList<>(), orderId),
                notificationRepo(records),
                new InvoiceService(),
                new StubEmailService(attemptedEmails, true)
        );

        assertDoesNotThrow(() -> notificationService.sendOrderConfirmationIfEligible(orderId));

        assertEquals(3, attemptedEmails.size());
        assertEquals(1, records.size());
        NotificationRecord saved = records.values().iterator().next();
        assertEquals(NotificationStatus.FAILED, saved.getStatus());
        assertEquals(3, saved.getAttemptCount());
        assertTrue(saved.getErrorMessage().contains("SMTP unavailable"));
    }

    private static class StubEmailService extends EmailService {
        private final List<OrderEmailDto> calls;
        private final boolean throwOnSend;

        StubEmailService(List<OrderEmailDto> calls, boolean throwOnSend) {
            super(null, null);
            this.calls = calls;
            this.throwOnSend = throwOnSend;
        }

        @Override
        public void sendOrderConfirmationEmail(OrderEmailDto order, byte[] pdfBytes) {
            calls.add(order);
            if (throwOnSend) {
                throw new MailSendException("SMTP unavailable");
            }
        }
    }

    private CheckoutServiceImpl createCheckoutService(
            Map<UUID, Checkout> checkouts,
            Map<UUID, Order> ordersByCheckout,
            List<Order> savedOrders,
            UUID generatedOrderId,
            List<Object> publishedEvents
    ) {
        CheckoutRepository checkoutRepo = proxy(CheckoutRepository.class, (m, args) -> {
            if ("findById".equals(m.getName())) return Optional.ofNullable(checkouts.get(args[0]));
            return null;
        });
        ProductRepository productRepo = proxy(ProductRepository.class, (m, args) -> null);
        UserRepository userRepo = proxy(UserRepository.class, (m, args) -> null);
        CartRepository cartRepo = proxy(CartRepository.class, (m, args) -> {
            if ("findByUserId".equals(m.getName())) return Optional.empty();
            return null;
        });
        OrderRepository orderRepo = orderRepo(Map.of(), ordersByCheckout, savedOrders, generatedOrderId);
        ApplicationEventPublisher publisher = publishedEvents::add;

        return new CheckoutServiceImpl(checkoutRepo, productRepo, userRepo, orderRepo, cartRepo, publisher);
    }

    private OrderRepository orderRepo(
            Map<UUID, Order> ordersById,
            Map<UUID, Order> ordersByCheckout,
            List<Order> savedOrders,
            UUID generatedOrderId
    ) {
        return proxy(OrderRepository.class, (m, args) -> {
            if ("findById".equals(m.getName())) return Optional.ofNullable(ordersById.get(args[0]));
            if ("findByCheckoutId".equals(m.getName())) return Optional.ofNullable(ordersByCheckout.get(args[0]));
            if ("save".equals(m.getName())) {
                Order o = (Order) args[0];
                if (o.getId() == null) o.setId(generatedOrderId);
                savedOrders.add(o);
                return o;
            }
            return null;
        });
    }

    private NotificationRecordRepository notificationRepo(Map<UUID, NotificationRecord> store) {
        return proxy(NotificationRecordRepository.class, (m, args) -> {
            switch (m.getName()) {
                case "findByOrderIdAndNotificationType" -> {
                    UUID orderId = (UUID) args[0];
                    NotificationType type = (NotificationType) args[1];
                    return store.values().stream()
                            .filter(r -> r.getOrderId().equals(orderId) && r.getNotificationType() == type)
                            .findFirst();
                }
                case "findById" -> {
                    return Optional.ofNullable(store.get(args[0]));
                }
                case "save", "saveAndFlush" -> {
                    NotificationRecord r = (NotificationRecord) args[0];
                    if (r.getId() == null) r.setId(UUID.randomUUID());
                    store.put(r.getId(), r);
                    return r;
                }
                default -> {
                    return null;
                }
            }
        });
    }

    @FunctionalInterface
    private interface MethodHandler {
        Object handle(java.lang.reflect.Method method, Object[] args);
    }

    @SuppressWarnings("unchecked")
    private static <T> T proxy(Class<T> iface, MethodHandler handler) {
        return (T) Proxy.newProxyInstance(
                iface.getClassLoader(),
                new Class[]{iface},
                (p, m, args) -> handler.handle(m, args)
        );
    }

    private Checkout buildCheckout(UUID checkoutId, String paymentMethod, PaymentStatus paymentStatus) {
        User user = User.builder().name("Buyer").email("buyer@example.com").password("x").build();
        user.setId(UUID.randomUUID());

        Product product = Product.builder().name("Hoodie").price(1200.0).stock(10).images(new ArrayList<>()).build();
        product.setId(UUID.randomUUID());

        Checkout checkout = Checkout.builder()
                .user(user)
                .shippingAddress(ShippingAddress.builder().firstName("Buyer").city("Mumbai").build())
                .paymentMethod(paymentMethod)
                .paymentStatus(paymentStatus)
                .totalPrice(1200.0)
                .checkoutItems(new ArrayList<>())
                .build();
        checkout.setId(checkoutId);
        checkout.getCheckoutItems().add(CheckoutItem.builder()
                .checkout(checkout)
                .product(product)
                .quantity(1)
                .price(1200.0)
                .size("M")
                .color("Black")
                .build());
        return checkout;
    }

    private Order buildPersistedOrder(UUID orderId) {
        User user = User.builder().name("Buyer").email("buyer@example.com").password("x").build();
        user.setId(UUID.randomUUID());

        Order order = Order.builder()
                .user(user)
                .shippingAddress(ShippingAddress.builder().firstName("Buyer").city("Mumbai").build())
                .paymentMethod("Razorpay")
                .totalPrice(1200.0)
                .isPaid(true)
                .paidAt(LocalDateTime.now())
                .status(OrderStatus.PROCESSING)
                .orderItems(List.of(OrderItem.builder()
                        .productName("Hoodie")
                        .price(1200.0)
                        .quantity(1)
                        .size("M")
                        .color("Black")
                        .build()))
                .build();
        order.setId(orderId);
        order.setCreatedAt(LocalDateTime.now());
        return order;
    }
}
