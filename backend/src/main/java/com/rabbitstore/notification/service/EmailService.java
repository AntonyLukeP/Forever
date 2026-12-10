package com.rabbitstore.notification.service;

import com.rabbitstore.notification.dto.OrderEmailDto;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.nio.charset.StandardCharsets;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    public static final String ORDER_CONFIRMATION_SUBJECT = "Your Rabbit Store Order Is Confirmed!";

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    @Value("${app.support.email:}")
    private String supportEmail;

    public String renderOrderConfirmationHtml(OrderEmailDto order) {
        Context ctx = new Context(Locale.ENGLISH);
        ctx.setVariable("order", order);
        ctx.setVariable("orderDateFormatted",
                order.getOrderDate() != null ? order.getOrderDate().format(DATE_FMT) : "N/A");
        ctx.setVariable("subtotalFormatted", formatRupeeSymbol(order.getSubtotal()));
        ctx.setVariable("shippingFormatted",
                order.getShippingCharge() > 0 ? formatRupeeSymbol(order.getShippingCharge()) : "Free");
        ctx.setVariable("totalFormatted", formatRupeeSymbol(order.getTotalPrice()));
        ctx.setVariable("supportEmail", supportEmail);
        ctx.setVariable("helper", new TemplateFormatHelper());
        return templateEngine.process("order-confirmation", ctx);
    }

    public void sendOrderConfirmationEmail(OrderEmailDto order, byte[] pdfBytes) throws MessagingException {
        if (order == null || order.getCustomerEmail() == null || order.getCustomerEmail().isBlank()) {
            throw new IllegalArgumentException("Recipient email is missing for order "
                    + (order != null ? order.getOrderId() : "null"));
        }

        String htmlBody = renderOrderConfirmationHtml(order);
        String attachmentName = "RabbitStore_Receipt_" + order.getDocumentNumber() + ".pdf";

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(
                message,
                true,
                StandardCharsets.UTF_8.name()
        );

        if (fromEmail != null && !fromEmail.isBlank()) {
            helper.setFrom(fromEmail);
        }
        helper.setTo(order.getCustomerEmail());
        helper.setSubject(ORDER_CONFIRMATION_SUBJECT);
        helper.setText(htmlBody, true);
        helper.addAttachment(attachmentName, new ByteArrayResource(pdfBytes), "application/pdf");

        mailSender.send(message);
        log.info("Order confirmation email sent for orderId={} to={}",
                order.getOrderId(), order.getCustomerEmail());
    }

    public static String formatRupeeSymbol(double amount) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(new Locale("en", "IN"));
        DecimalFormat df = new DecimalFormat("#,##,##0.00", symbols);
        return "₹" + df.format(amount);
    }

    public static class TemplateFormatHelper {
        public String formatInr(double amount) {
            return formatRupeeSymbol(amount);
        }

        public boolean isUsableImageUrl(String url) {
            if (url == null) return false;
            String trimmed = url.trim().toLowerCase(Locale.ROOT);
            return trimmed.startsWith("https://") || trimmed.startsWith("http://");
        }
    }
}
