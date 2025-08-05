package com.inventory.backend.Controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
public class DatabaseTestController {

    @GetMapping("/ping")
    public String testEndpoint() {
        return "✅ Backend server is running!";
    }
}
