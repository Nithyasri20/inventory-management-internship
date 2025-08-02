package com.inventory.backend.Controller;


import com.inventory.backend.service.ReportService;
import com.inventory.backend.dto.ReportDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "*")
public class ReportController {

    @Autowired
    private ReportService reportService;

    @GetMapping("/inventory-summary")
    public ResponseEntity<ReportDTO> getInventorySummaryReport() {
        return ResponseEntity.ok(reportService.generateInventorySummary());
    }

    @GetMapping("/low-stock")
    public ResponseEntity<ReportDTO> getLowStockReport() {
        return ResponseEntity.ok(reportService.generateLowStockReport());
    }

    // You can add more report types here
}
