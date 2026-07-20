package com.bugdetector.backend.repository;

import com.bugdetector.backend.model.ApiUsageDay;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface ApiUsageRepository extends JpaRepository<ApiUsageDay, Long> {
    Optional<ApiUsageDay> findByUsageDate(LocalDate date);
}
