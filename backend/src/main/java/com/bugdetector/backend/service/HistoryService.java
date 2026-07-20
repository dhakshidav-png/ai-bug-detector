package com.bugdetector.backend.service;

import com.bugdetector.backend.model.HistoryEntry;
import com.bugdetector.backend.model.Issue;
import com.bugdetector.backend.repository.HistoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Persisted history store (H2 database) - survives backend restarts,
 * unlike the earlier in-memory version.
 */
@Service
public class HistoryService {

    private final HistoryRepository historyRepository;

    public HistoryService(HistoryRepository historyRepository) {
        this.historyRepository = historyRepository;
    }

    public HistoryEntry record(String language, int lineCount, List<Issue> issues) {
        HistoryEntry entry = new HistoryEntry(language, lineCount, issues);
        return historyRepository.save(entry);
    }

    public List<HistoryEntry> getAll() {
        return historyRepository.findAllByOrderByAnalyzedAtDesc();
    }

    public void clear() {
        historyRepository.deleteAll();
    }
}
