package com.inventory.backend.dto;

import java.util.Map;
import java.util.HashMap;
import java.time.Instant;

public class ReportDTO {
    private String type;
    private Map<String, Object> data;
    private String id;
    private String status;
    private String createdAt = Instant.now().toString();

    public ReportDTO() {}

    public ReportDTO(String type, Map<String, Object> data) {
        this.type = type;
        this.data = data;
        this.id = java.util.UUID.randomUUID().toString();
        this.status = "completed";
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Map<String, Object> getData() {
        return data;
    }

    public void setData(Map<String, Object> data) {
        this.data = data;
    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}

