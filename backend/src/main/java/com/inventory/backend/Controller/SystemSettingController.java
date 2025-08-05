package com.inventory.backend.Controller;

import com.inventory.backend.model.SystemSetting;
import com.inventory.backend.service.SystemSettingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "http://localhost:3000")
public class SystemSettingController {

    @Autowired
    private SystemSettingService systemSettingService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SystemSetting>> getAllSettings() {
        return ResponseEntity.ok(systemSettingService.getAllSettings());
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSetting> getSettingById(@PathVariable Long id) {
        return systemSettingService.findById(id)
                .map(setting -> ResponseEntity.ok(setting))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/key/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSetting> getSettingByKey(@PathVariable String key) {
        return systemSettingService.getSettingByKey(key)
                .map(setting -> ResponseEntity.ok(setting))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSetting> createSetting(@RequestBody SystemSetting setting) {
        return ResponseEntity.ok(systemSettingService.createSetting(setting));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SystemSetting> updateSetting(@PathVariable Long id, @RequestBody SystemSetting setting) {
        return ResponseEntity.ok(systemSettingService.updateSetting(id, setting));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteSetting(@PathVariable Long id) {
        systemSettingService.deleteSetting(id);
        return ResponseEntity.noContent().build();
    }
}
