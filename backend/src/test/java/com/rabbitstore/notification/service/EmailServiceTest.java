package com.rabbitstore.notification.service;

import com.rabbitstore.notification.dto.OrderEmailDto;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templatemode.TemplateMode;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import java.lang.reflect.Proxy;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Properties;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class EmailServiceTest {

    private final List<MimeMessage> sentMessages = new ArrayList<>();
    private EmailService emailService;

    @BeforeEach
    void setUp() {
        sentMessages.clear();

        JavaMailSender fakeMailSender = (JavaMailSender) Proxy.newProxyInstance(
                JavaMailSender.class.getClassLoader(),
                new Class[]{JavaMailSender.class},
                (proxy, method, args) -> {
                    if ("createMimeMessage".equals(method.getName())) {
                        return new MimeMessage(Session.getInstance(new Properties()));
                    }
                    if ("send".equals(method.getName()) && args != null && args.length == 1 && args[0] instanceof MimeMessage msg) {
                        sentMessages.add(msg);
                        return null;
                    }
                    return null;
                }
        );

        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode(TemplateMode.HTML);
        resolver.setCharacterEncoding(StandardCharsets.UTF_8.name());

        SpringTemplateEngine templateEngine = new SpringTemplateEngine();
        templateEngine.setTemplateResolver(resolver);

        emailService = new EmailService(fakeMailSender, templateEngine);
        ReflectionTestUtils.setField(emailService, "fromEmail", "store@example.com");
        ReflectionTestUtils.setField(emailService, "supportEmail", "");
    }

    @Test
    void renderOrderConfirmationHtml_containsOrderDetailsAndEscapesUserInput() {
        OrderEmailDto dto = sampleOrder(true, "<script>alert('xss')</script>");

        String html = emailService.renderOrderConfirmationHtml(dto);

        assertTrue(html.contains("RABBIT"));
        assertTrue(html.contains("Your Rabbit Store Order Is Confirmed!"));
        assertTrue(html.contains("customer@example.com"));
        assertTrue(html.contains("Classic Cotton Tee"));
        assertTrue(html.contains("1,998.00"));
        assertTrue(html.contains("Paid"));
        assertFalse(html.contains("<script>alert('xss')</script>"));
        assertTrue(html.contains("&lt;script&gt;"));
    }

    @Test
    void renderOrderConfirmationHtml_handlesCodAndMissingOptionalFieldsGracefully() {
        OrderEmailDto dto = OrderEmailDto.builder()
                .orderId(UUID.randomUUID())
                .documentNumber("RS-20261210-12345678")
                .orderDate(LocalDateTime.of(2026, 12, 10, 10, 30))
                .orderStatus("PROCESSING")
                .customerName("Test User")
                .customerEmail("cod@example.com")
                .paymentMethod("COD")
                .paid(false)
                .shippingAddress(null)
                .items(List.of(OrderEmailDto.OrderItemInfo.builder()
                        .productName("Denim Jacket")
                        .productImage(null)
                        .size(null)
                        .color(null)
                        .quantity(1)
                        .unitPrice(2499.0)
                        .lineTotal(2499.0)
                        .build()))
                .subtotal(2499.0)
                .shippingCharge(0.0)
                .totalPrice(2499.0)
                .build();

        String html = emailService.renderOrderConfirmationHtml(dto);

        assertTrue(html.contains("Pending (Payable on Delivery)"));
        assertTrue(html.contains("Denim Jacket"));
        assertTrue(html.contains("Free"));
    }

    @Test
    void sendOrderConfirmationEmail_sendsMimeMessageToCustomerWithPdfAttachment() throws Exception {
        OrderEmailDto dto = sampleOrder(true, "Priya Sharma");
        byte[] pdfBytes = "%PDF-1.4 mock".getBytes(StandardCharsets.UTF_8);

        emailService.sendOrderConfirmationEmail(dto, pdfBytes);

        assertEquals(1, sentMessages.size());
        MimeMessage sent = sentMessages.get(0);
        assertEquals("Your Rabbit Store Order Is Confirmed!", sent.getSubject());
        assertEquals("customer@example.com", sent.getAllRecipients()[0].toString());
    }

    private OrderEmailDto sampleOrder(boolean paid, String customerName) {
        return OrderEmailDto.builder()
                .orderId(UUID.fromString("11111111-2222-3333-4444-555555555555"))
                .documentNumber("RS-20261210-11111111")
                .orderDate(LocalDateTime.of(2026, 12, 10, 10, 30))
                .orderStatus("PROCESSING")
                .customerName(customerName)
                .customerEmail("customer@example.com")
                .paymentMethod(paid ? "Razorpay" : "COD")
                .paid(paid)
                .paymentReference("razorpay_payment_id=pay_123")
                .shippingAddress(OrderEmailDto.ShippingInfo.builder()
                        .firstName("Priya")
                        .lastName("Sharma")
                        .address("42 MG Road")
                        .city("Bengaluru")
                        .postalCode("560001")
                        .country("India")
                        .phone("9876543210")
                        .build())
                .items(List.of(OrderEmailDto.OrderItemInfo.builder()
                        .productName("Classic Cotton Tee")
                        .productImage("https://res.cloudinary.com/demo/image/upload/sample.jpg")
                        .size("M")
                        .color("Black")
                        .quantity(2)
                        .unitPrice(999.0)
                        .lineTotal(1998.0)
                        .build()))
                .subtotal(1998.0)
                .shippingCharge(0.0)
                .totalPrice(1998.0)
                .build();
    }
}
