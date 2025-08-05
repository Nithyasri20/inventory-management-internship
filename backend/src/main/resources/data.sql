-- Create system_settings table
CREATE TABLE IF NOT EXISTS system_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    key VARCHAR(255) NOT NULL UNIQUE,
    value VARCHAR(255) NOT NULL,
    description VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Add some default system settings
INSERT INTO system_settings (key, value, description, type, active) VALUES
('app.name', 'Inventory Management System', 'Application name', 'string', TRUE),
('app.version', '1.0.0', 'Application version', 'string', TRUE),
('theme.primary', '#2196F3', 'Primary theme color', 'string', TRUE),
('theme.secondary', '#64B5F6', 'Secondary theme color', 'string', TRUE),
('notifications.enabled', 'true', 'Enable system notifications', 'boolean', TRUE),
('backup.interval', '24', 'Backup interval in hours', 'number', TRUE);
