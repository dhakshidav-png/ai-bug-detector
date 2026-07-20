package com.bugdetector.backend.model;

import java.util.List;

public class AnalyzeResponse {

    private List<Issue> issues;
    private String language;
    private int lineCount;

    public AnalyzeResponse() {
    }

    public AnalyzeResponse(List<Issue> issues, String language, int lineCount) {
        this.issues = issues;
        this.language = language;
        this.lineCount = lineCount;
    }

    public List<Issue> getIssues() {
        return issues;
    }

    public void setIssues(List<Issue> issues) {
        this.issues = issues;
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
}
