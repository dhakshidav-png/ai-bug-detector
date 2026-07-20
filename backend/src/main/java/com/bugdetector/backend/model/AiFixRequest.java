package com.bugdetector.backend.model;

import jakarta.validation.constraints.NotBlank;

public class AiFixRequest {

    @NotBlank(message = "language must not be blank")
    private String language;

    @NotBlank(message = "code must not be blank")
    private String code;

    /** This is the issue "title"/type string, e.g. "Bare except clause". */
    @NotBlank(message = "issue must not be blank")
    private String issue;

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getIssue() {
        return issue;
    }

    public void setIssue(String issue) {
        this.issue = issue;
    }
}
