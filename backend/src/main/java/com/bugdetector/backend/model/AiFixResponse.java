package com.bugdetector.backend.model;

import com.fasterxml.jackson.annotation.JsonProperty;

public class AiFixResponse {

    private String explanation;

    @JsonProperty("fixed_code")
    private String fixedCode;

    public AiFixResponse() {
    }

    public AiFixResponse(String explanation, String fixedCode) {
        this.explanation = explanation;
        this.fixedCode = fixedCode;
    }

    public String getExplanation() {
        return explanation;
    }

    public void setExplanation(String explanation) {
        this.explanation = explanation;
    }

    public String getFixedCode() {
        return fixedCode;
    }

    public void setFixedCode(String fixedCode) {
        this.fixedCode = fixedCode;
    }
}
