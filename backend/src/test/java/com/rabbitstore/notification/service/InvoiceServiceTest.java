package com.rabbitstore.notification.service;

import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.parser.PdfTextExtractor;
import com.rabbitstore.notification.dto.OrderEmailDto;
import org.junit.jupiter.api.Test;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class InvoiceServiceTest {

    private final InvoiceService invoiceService = new InvoiceService();

    @Test
    void generateOrderReceiptPdf_containsExpectedOrderAndCustomerDetails() throws Exception {
        UUID orderId = UUID.fromString("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
        LocalDateTime orderDate = LocalDateTime.of(2026, 12, 10, 14, 15);
        String docNum = OrderNotificationService.buildStableDocumentNumber(orderId, orderDate);

        OrderEmailDto dto = OrderEmailDto.builder()
                .orderId(orderId)
                .documentNumber(docNum)
                .orderDate(orderDate)
                .orderStatus("PROCESSING")
                .customerName("Aarav Mehta")
                .customerEmail("aarav@example.com")
                .paymentMethod("Razorpay")
                .paid(true)
                .paymentReference("pay_test_999")
                .shippingAddress(OrderEmailDto.ShippingInfo.builder()
                        .firstName("Aarav")
                        .lastName("Mehta")
                        .address("12 Park Street")
                        .city("Kolkata")
                        .postalCode("700016")
                        .country("India")
                        .phone("9988776655")
                        .build())
                .items(List.of(OrderEmailDto.OrderItemInfo.builder()
                        .productName("Linen Overshirt")
                        .size("L")
                        .color("Olive")
                        .quantity(2)
                        .unitPrice(1500.0)
                        .lineTotal(3000.0)
                        .build()))
                .subtotal(3000.0)
                .shippingCharge(0.0)
                .totalPrice(3000.0)
                .build();

        byte[] pdfBytes = invoiceService.generateOrderReceiptPdf(dto);
        assertTrue(pdfBytes.length > 500);

        try (PdfReader reader = new PdfReader(pdfBytes)) {
            String text = new PdfTextExtractor(reader).getTextFromPage(1);
            assertTrue(text.contains("RABBIT STORE"));
            assertTrue(text.contains("ORDER RECEIPT"));
            assertTrue(text.contains("RS-20261210-AAAAAAAA"));
            assertTrue(text.contains("Aarav Mehta"));
            assertTrue(text.contains("aarav@example.com"));
            assertTrue(text.contains("Linen Overshirt"));
            assertTrue(text.contains("3,000.00"));
        }

        // Document number must be deterministic across regenerations
        assertEquals(docNum, OrderNotificationService.buildStableDocumentNumber(orderId, orderDate));
    }

    @Test
    void generateOrderReceiptPdf_handlesMissingOptionalFieldsWithoutCrashing() {
        OrderEmailDto dto = OrderEmailDto.builder()
                .orderId(UUID.randomUUID())
                .documentNumber("RS-20261210-00000001")
                .orderDate(LocalDateTime.now())
                .customerName(null)
                .customerEmail("user@example.com")
                .paymentMethod("COD")
                .paid(false)
                .shippingAddress(null)
                .items(List.of())
                .subtotal(0.0)
                .shippingCharge(0.0)
                .totalPrice(0.0)
                .build();

        byte[] pdfBytes = invoiceService.generateOrderReceiptPdf(dto);
        assertNotNull(pdfBytes);
        assertTrue(pdfBytes.length > 200);
    }
}
