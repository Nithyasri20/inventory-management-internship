package com.inventory.backend.service;

import com.inventory.backend.model.SystemSetting;
import com.inventory.backend.repository.SystemSettingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class SystemSettingService {

    @Autowired
    private SystemSettingRepository systemSettingRepository;

    public List<SystemSetting> getAllSettings() {
        return systemSettingRepository.findAll();
    }

    public Optional<SystemSetting> findById(Long id) {
        return systemSettingRepository.findById(id);
    }

    public Optional<SystemSetting> getSettingByKey(String key) {
        return systemSettingRepository.findByKey(key);
    }

    public SystemSetting createSetting(SystemSetting setting) {
        if (systemSettingRepository.existsByKey(setting.getKey())) {
            throw new RuntimeException("Setting with key '" + setting.getKey() + "' already exists");
        }
        return systemSettingRepository.save(setting);
    }

    public SystemSetting updateSetting(Long id, SystemSetting setting) {
        return systemSettingRepository.findById(id)
                .map(existingSetting -> {
                    existingSetting.setValue(setting.getValue());
                    existingSetting.setDescription(setting.getDescription());
                    existingSetting.setType(setting.getType());
                    existingSetting.setActive(setting.getActive());
                    return systemSettingRepository.save(existingSetting);
                })
                .orElseThrow(() -> new RuntimeException("Setting not found with id: " + id));
    }

    public void deleteSetting(Long id) {
        systemSettingRepository.deleteById(id);
    }
}
