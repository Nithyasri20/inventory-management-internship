package com.inventory.backend.Controller;

import com.inventory.backend.dto.ReportDTO;
import com.inventory.backend.service.ReportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.time.Instant;
import com.itextpdf.text.Document;
import java.util.Collections;
import com.itextpdf.text.DocumentException;
import com.itextpdf.text.Paragraph;
import com.itextpdf.text.pdf.PdfPTable;
import com.itextpdf.text.pdf.PdfWriter;
import com.itextpdf.text.Font;
import com.itextpdf.text.FontFactory;
import com.itextpdf.text.PageSize;
import java.io.ByteArrayOutputStream;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportsController {

    @Autowired
    private ReportService reportService;

    private static final Map<String, ReportDTO> reportsCache = new HashMap<>();
    private static final List<ReportDTO> reportsHistory = new ArrayList<>();
    private static final String[] VALID_REPORT_TYPES = {"sales", "inventory", "orders"};

    @GetMapping
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<ReportDTO>> getAllReports() {
        try {
            // Return both active reports and history
            List<ReportDTO> activeReports = new ArrayList<>(reportsCache.values());
            return ResponseEntity.ok(activeReports);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(null);
        }
    }

    @GetMapping("/history")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<List<ReportDTO>> getReportsHistory() {
        try {
            // Return history sorted by creation date (newest first)
            List<ReportDTO> sortedHistory = new ArrayList<>(reportsHistory);
            Collections.sort(sortedHistory, (r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()));
            return ResponseEntity.ok(sortedHistory);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(null);
        }
    }

    @PostMapping("/generate")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<ReportDTO> generateReport(@RequestBody ReportDTO reportRequest) {
        try {
            String reportType = reportRequest.getType();
            ReportDTO report = null;
            
            switch (reportType) {
                case "sales":
                    report = reportService.generateInventorySummary();
                    break;
                case "inventory":
                    report = reportService.generateLowStockReport();
                    break;
                case "orders":
                    report = reportService.generateOrdersReport();
                    break;
                default:
                    return ResponseEntity.badRequest()
                        .body(null);
            }
            
            // Update cache with new report
            reportsCache.put(report.getId(), report);
            
            // Add to history
            ReportDTO historyReport = new ReportDTO(report.getType(), new HashMap<>(report.getData()));
            historyReport.setId(report.getId());
            historyReport.setStatus("completed");
            // Use ISO format string for createdAt
            historyReport.setCreatedAt(java.time.Instant.now().toString());
            reportsHistory.add(historyReport);
            
            return ResponseEntity.ok(report);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(null);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<Void> deleteReport(@PathVariable String id) {
        try {
            // Remove from cache
            reportsCache.remove(id);
            
            // Remove from history
            reportsHistory.removeIf(report -> report.getId().equals(id));
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .build();
        }
    }

    private byte[] generateReportPDF(ReportDTO report) {
        try {
            ByteArrayOutputStream baos = new ByteArrayOutputStream();
            Document document = new Document(PageSize.A4);
            PdfWriter.getInstance(document, baos);
            
            document.open();
            
            // Add title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16);
            Paragraph title = new Paragraph(report.getType().toUpperCase() + " REPORT", titleFont);
            title.setAlignment(Paragraph.ALIGN_CENTER);
            document.add(title);
            
            // Add generation date
            Font dateFont = FontFactory.getFont(FontFactory.HELVETICA, 12);
            Paragraph date = new Paragraph("Generated on: " + Instant.now().toString(), dateFont);
            date.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(date);
            
            // Add report ID
            Font idFont = FontFactory.getFont(FontFactory.HELVETICA, 12);
            Paragraph id = new Paragraph("Report ID: " + report.getId(), idFont);
            id.setAlignment(Paragraph.ALIGN_RIGHT);
            document.add(id);
            
            // Add data table
            PdfPTable table = new PdfPTable(2);
            table.setWidthPercentage(100);
            
            // Add header
            Font headerFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12);
            table.addCell(new Paragraph("Field", headerFont));
            table.addCell(new Paragraph("Value", headerFont));
            
            // Add data rows
            Font dataFont = FontFactory.getFont(FontFactory.HELVETICA, 12);
            for (Map.Entry<String, Object> entry : report.getData().entrySet()) {
                table.addCell(new Paragraph(entry.getKey(), dataFont));
                table.addCell(new Paragraph(entry.getValue().toString(), dataFont));
            }
            
            document.add(table);
            document.close();
            
            return baos.toByteArray();
        } catch (DocumentException e) {
            throw new RuntimeException("Failed to generate PDF", e);
        }
    }

    @GetMapping("/{id}/export")
    @PreAuthorize("hasRole('STAFF')")
    public ResponseEntity<byte[]> exportReport(@PathVariable String id) {
        try {
            ReportDTO report = reportsCache.get(id);
            if (report == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).build();
            }
            
            // Generate PDF content
            byte[] pdfContent = generateReportPDF(report);
            return ResponseEntity.ok()
                .header("Content-Disposition", "attachment; filename=" + report.getType() + "_report.pdf")
                .header("Content-Type", "application/pdf")
                .body(pdfContent);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(null);
        }
    }
}
