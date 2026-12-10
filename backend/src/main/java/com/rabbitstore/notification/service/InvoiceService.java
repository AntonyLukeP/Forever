package com.rabbitstore.notification.service;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.rabbitstore.notification.dto.OrderEmailDto;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class InvoiceService {

    private static final Color BRAND_RED = new Color(234, 46, 14);      // #ea2e0e
    private static final Color DARK_TEXT = new Color(17, 24, 39);       // #111827
    private static final Color MUTED_TEXT = new Color(107, 114, 128);   // #6b7280
    private static final Color LIGHT_BG = new Color(249, 250, 251);     // #f9fafb
    private static final Color BORDER_COLOR = new Color(229, 231, 235); // #e5e7eb

    private static final DateTimeFormatter DATE_FMT =
            DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    /**
     * Generates an in-memory PDF Order Receipt for the given order data.
     * Uses "ORDER RECEIPT" rather than a formal tax invoice because GSTIN/HSN
     * seller tax registration metadata is not configured.
     */
    public byte[] generateOrderReceiptPdf(OrderEmailDto order) {
        if (order == null) {
            throw new IllegalArgumentException("Order data is required to generate PDF");
        }

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            Font brandFont = new Font(Font.HELVETICA, 18, Font.BOLD, Color.WHITE);
            Font titleFont = new Font(Font.HELVETICA, 14, Font.BOLD, BRAND_RED);
            Font sectionFont = new Font(Font.HELVETICA, 10, Font.BOLD, DARK_TEXT);
            Font bodyFont = new Font(Font.HELVETICA, 9, Font.NORMAL, DARK_TEXT);
            Font mutedFont = new Font(Font.HELVETICA, 8, Font.NORMAL, MUTED_TEXT);
            Font boldBodyFont = new Font(Font.HELVETICA, 9, Font.BOLD, DARK_TEXT);
            Font tableHeaderFont = new Font(Font.HELVETICA, 9, Font.BOLD, Color.WHITE);

            // 1. Header Banner
            PdfPTable headerTable = new PdfPTable(2);
            headerTable.setWidthPercentage(100);
            headerTable.setWidths(new float[]{60f, 40f});

            PdfPCell brandCell = new PdfPCell(new Phrase("RABBIT STORE", brandFont));
            brandCell.setBackgroundColor(DARK_TEXT);
            brandCell.setPadding(14);
            brandCell.setBorder(Rectangle.NO_BORDER);
            brandCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            headerTable.addCell(brandCell);

            PdfPCell titleCell = new PdfPCell(new Phrase("ORDER RECEIPT", titleFont));
            titleCell.setBackgroundColor(DARK_TEXT);
            titleCell.setPadding(14);
            titleCell.setBorder(Rectangle.NO_BORDER);
            titleCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
            titleCell.setVerticalAlignment(Element.ALIGN_MIDDLE);
            headerTable.addCell(titleCell);
            document.add(headerTable);

            // Red accent strip
            PdfPTable accent = new PdfPTable(1);
            accent.setWidthPercentage(100);
            PdfPCell accentCell = new PdfPCell();
            accentCell.setBackgroundColor(BRAND_RED);
            accentCell.setFixedHeight(3f);
            accentCell.setBorder(Rectangle.NO_BORDER);
            accent.addCell(accentCell);
            accent.setSpacingAfter(14f);
            document.add(accent);

            // 2. Receipt & Order Metadata
            PdfPTable metaTable = new PdfPTable(2);
            metaTable.setWidthPercentage(100);
            metaTable.setWidths(new float[]{50f, 50f});
            metaTable.setSpacingAfter(14f);

            String docNum = safe(order.getDocumentNumber(), "N/A");
            String orderId = order.getOrderId() != null ? order.getOrderId().toString() : "N/A";
            String orderDateStr = order.getOrderDate() != null ? order.getOrderDate().format(DATE_FMT) : "N/A";

            PdfPCell leftMeta = createBoxCell();
            leftMeta.addElement(new Paragraph("Receipt Details", sectionFont));
            leftMeta.addElement(new Paragraph("Receipt No: " + docNum, bodyFont));
            leftMeta.addElement(new Paragraph("Order ID: " + orderId, mutedFont));
            leftMeta.addElement(new Paragraph("Order Date: " + orderDateStr, bodyFont));
            leftMeta.addElement(new Paragraph("Order Status: " + safe(order.getOrderStatus(), "PROCESSING"), bodyFont));
            metaTable.addCell(leftMeta);

            PdfPCell rightMeta = createBoxCell();
            rightMeta.addElement(new Paragraph("Payment Information", sectionFont));
            rightMeta.addElement(new Paragraph("Method: " + safe(order.getPaymentMethod(), "N/A"), bodyFont));
            rightMeta.addElement(new Paragraph(
                    "Status: " + (order.isPaid() ? "Paid" : "Pending (Payable on Delivery)"),
                    boldBodyFont
            ));
            if (order.getPaymentReference() != null && !order.getPaymentReference().isBlank()) {
                rightMeta.addElement(new Paragraph("Reference: " + order.getPaymentReference(), mutedFont));
            }
            metaTable.addCell(rightMeta);
            document.add(metaTable);

            // 3. Customer & Shipping Address
            PdfPTable customerTable = new PdfPTable(2);
            customerTable.setWidthPercentage(100);
            customerTable.setWidths(new float[]{50f, 50f});
            customerTable.setSpacingAfter(16f);

            PdfPCell custCell = createBoxCell();
            custCell.addElement(new Paragraph("Customer Details", sectionFont));
            custCell.addElement(new Paragraph("Name: " + safe(order.getCustomerName(), "Customer"), bodyFont));
            custCell.addElement(new Paragraph("Email: " + safe(order.getCustomerEmail(), "N/A"), bodyFont));
            customerTable.addCell(custCell);

            PdfPCell shipCell = createBoxCell();
            shipCell.addElement(new Paragraph("Shipping Address", sectionFont));
            OrderEmailDto.ShippingInfo addr = order.getShippingAddress();
            if (addr != null) {
                String fullName = (safe(addr.getFirstName(), "") + " " + safe(addr.getLastName(), "")).trim();
                if (!fullName.isEmpty()) shipCell.addElement(new Paragraph(fullName, bodyFont));
                if (hasText(addr.getAddress())) shipCell.addElement(new Paragraph(addr.getAddress(), bodyFont));
                String cityPin = buildCityPin(addr.getCity(), addr.getPostalCode());
                if (!cityPin.isEmpty()) shipCell.addElement(new Paragraph(cityPin, bodyFont));
                if (hasText(addr.getCountry())) shipCell.addElement(new Paragraph(addr.getCountry(), bodyFont));
                if (hasText(addr.getPhone())) shipCell.addElement(new Paragraph("Phone: " + addr.getPhone(), mutedFont));
            } else {
                shipCell.addElement(new Paragraph("N/A", mutedFont));
            }
            customerTable.addCell(shipCell);
            document.add(customerTable);

            // 4. Product Table (repeats header on page breaks)
            PdfPTable itemsTable = new PdfPTable(6);
            itemsTable.setWidthPercentage(100);
            itemsTable.setWidths(new float[]{34f, 10f, 12f, 8f, 18f, 18f});
            itemsTable.setHeaderRows(1);
            itemsTable.setSpacingAfter(12f);

            String[] headers = {"Product", "Size", "Color", "Qty", "Unit Price", "Total"};
            int[] alignments = {
                    Element.ALIGN_LEFT, Element.ALIGN_CENTER, Element.ALIGN_CENTER,
                    Element.ALIGN_CENTER, Element.ALIGN_RIGHT, Element.ALIGN_RIGHT
            };
            for (int i = 0; i < headers.length; i++) {
                PdfPCell hCell = new PdfPCell(new Phrase(headers[i], tableHeaderFont));
                hCell.setBackgroundColor(DARK_TEXT);
                hCell.setPadding(7);
                hCell.setHorizontalAlignment(alignments[i]);
                hCell.setBorderColor(DARK_TEXT);
                itemsTable.addCell(hCell);
            }

            if (order.getItems() != null) {
                boolean alternate = false;
                for (OrderEmailDto.OrderItemInfo item : order.getItems()) {
                    Color rowBg = alternate ? LIGHT_BG : Color.WHITE;
                    alternate = !alternate;

                    itemsTable.addCell(createItemCell(safe(item.getProductName(), "Product"), bodyFont, Element.ALIGN_LEFT, rowBg));
                    itemsTable.addCell(createItemCell(safe(item.getSize(), "-"), bodyFont, Element.ALIGN_CENTER, rowBg));
                    itemsTable.addCell(createItemCell(safe(item.getColor(), "-"), bodyFont, Element.ALIGN_CENTER, rowBg));
                    itemsTable.addCell(createItemCell(String.valueOf(item.getQuantity()), bodyFont, Element.ALIGN_CENTER, rowBg));
                    itemsTable.addCell(createItemCell(formatInr(item.getUnitPrice()), bodyFont, Element.ALIGN_RIGHT, rowBg));
                    itemsTable.addCell(createItemCell(formatInr(item.getLineTotal()), boldBodyFont, Element.ALIGN_RIGHT, rowBg));
                }
            }
            document.add(itemsTable);

            // 5. Financial Summary
            PdfPTable summaryTable = new PdfPTable(2);
            summaryTable.setWidthPercentage(45);
            summaryTable.setHorizontalAlignment(Element.ALIGN_RIGHT);
            summaryTable.setWidths(new float[]{55f, 45f});
            summaryTable.setSpacingAfter(20f);

            addSummaryRow(summaryTable, "Subtotal", formatInr(order.getSubtotal()), bodyFont, false);
            String shippingText = order.getShippingCharge() > 0 ? formatInr(order.getShippingCharge()) : "Free";
            addSummaryRow(summaryTable, "Shipping", shippingText, bodyFont, false);
            addSummaryRow(summaryTable, "Grand Total", formatInr(order.getTotalPrice()), boldBodyFont, true);
            document.add(summaryTable);

            // 6. Footer
            Paragraph footer = new Paragraph(
                    "Thank you for shopping with Rabbit Store! This is a computer-generated order receipt.",
                    mutedFont
            );
            footer.setAlignment(Element.ALIGN_CENTER);
            document.add(footer);

            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate order receipt PDF", ex);
        }
    }

    public static String formatInr(double amount) {
        DecimalFormatSymbols symbols = new DecimalFormatSymbols(new Locale("en", "IN"));
        DecimalFormat df = new DecimalFormat("#,##,##0.00", symbols);
        return "Rs. " + df.format(amount);
    }

    private PdfPCell createBoxCell() {
        PdfPCell cell = new PdfPCell();
        cell.setPadding(10);
        cell.setBorderColor(BORDER_COLOR);
        cell.setBackgroundColor(LIGHT_BG);
        return cell;
    }

    private PdfPCell createItemCell(String text, Font font, int align, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(text, font));
        cell.setPadding(7);
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBorderColor(BORDER_COLOR);
        cell.setBackgroundColor(bg);
        return cell;
    }

    private void addSummaryRow(PdfPTable table, String label, String value, Font font, boolean highlight) {
        PdfPCell lCell = new PdfPCell(new Phrase(label, font));
        PdfPCell vCell = new PdfPCell(new Phrase(value, font));
        lCell.setPadding(6);
        vCell.setPadding(6);
        vCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
        lCell.setBorderColor(BORDER_COLOR);
        vCell.setBorderColor(BORDER_COLOR);
        if (highlight) {
            lCell.setBackgroundColor(LIGHT_BG);
            vCell.setBackgroundColor(LIGHT_BG);
        }
        table.addCell(lCell);
        table.addCell(vCell);
    }

    private static String safe(String val, String fallback) {
        return hasText(val) ? val.trim() : fallback;
    }

    private static boolean hasText(String val) {
        return val != null && !val.trim().isEmpty();
    }

    private static String buildCityPin(String city, String pin) {
        if (hasText(city) && hasText(pin)) return city.trim() + ", " + pin.trim();
        if (hasText(city)) return city.trim();
        if (hasText(pin)) return pin.trim();
        return "";
    }
}
