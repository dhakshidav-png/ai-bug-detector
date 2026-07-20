package com.bugdetector.backend.model;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Persisted history record. The Issue list is stored as a JSON string
 * column (issuesJson) - simplest way to keep a variable-length list in one
 * row without a second table - and exposed to callers as a normal
 * List&lt;Issue&gt; via getIssues()/setIssues().
 */
@Entity
@Table(name = "history_entries")
public class HistoryEntry {

    private static final ObjectMapper MAPPER = new ObjectMapper();

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String language;
    private int lineCount;
    private int bugCount;
    private Instant analyzedAt;

    @Lob
    @Column(length = 100000)
    private String issuesJson = "[]";

    public HistoryEntry() {
    }

    public HistoryEntry(String language, int lineCount, List<Issue> issues) {
        this.language = language;
        this.lineCount = lineCount;
        this.bugCount = issues == null ? 0 : issues.size();
        this.analyzedAt = Instant.now();
        setIssues(issues);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public int getLineCount() {
        return lineCount;
    }

    public void setLineCount(int lineCount) {
        this.lineCount = lineCount;
    }

    public int getBugCount() {
        return bugCount;
    }

    public void setBugCount(int bugCount) {
        this.bugCount = bugCount;
    }

    public Instant getAnalyzedAt() {
        return analyzedAt;
    }

    public void setAnalyzedAt(Instant analyzedAt) {
        this.analyzedAt = analyzedAt;
    }

    @Transient
    public List<Issue> getIssues() {
        try {
            Issue[] arr = MAPPER.readValue(issuesJson, Issue[].class);
            List<Issue> list = new ArrayList<>();
            for (Issue i : arr) list.add(i);
            return list;
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    public void setIssues(List<Issue> issues) {
        try {
            this.issuesJson = MAPPER.writeValueAsString(issues == null ? List.of() : issues);
        } catch (Exception e) {
            this.issuesJson = "[]";
        }
    }
}
