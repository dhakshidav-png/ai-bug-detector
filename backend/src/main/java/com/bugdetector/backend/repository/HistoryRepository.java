package com.bugdetector.backend.repository;

import com.bugdetector.backend.model.HistoryEntry;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistoryRepository extends JpaRepository<HistoryEntry, Long> {
    List<HistoryEntry> findAllByOrderByAnalyzedAtDesc();
}
