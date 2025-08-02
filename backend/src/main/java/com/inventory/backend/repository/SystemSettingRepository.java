package com.inventory.backend.repository;

import com.inventory.backend.model.SystemSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface SystemSettingRepository extends JpaRepository<SystemSetting, Long> {
    Optional<SystemSetting> findById(Long id);
    Optional<SystemSetting> findByKey(String key);
    boolean existsByKey(String key);
}
