package com.bugdetector.backend.rules;

import java.util.regex.Pattern;

/**
 * A single detectable bug/code-smell pattern for a language.
 * This mirrors the shape of each rule object built by buildRules() in the
 * original frontend file: src/services/analysisEngine.js
 */
public class Rule {

    private final Pattern pattern;
    private final String title;
    private final String description;
    private final String severity; // "critical" | "warning"
    private final String fixTitle;
    private final String find;
    private final String fix;

    public Rule(String regex, String title, String description, String severity,
                String fixTitle, String find, String fix) {
        this.pattern = Pattern.compile(regex);
        this.title = title;
        this.description = description;
        this.severity = severity;
        this.fixTitle = fixTitle;
        this.find = find;
        this.fix = fix;
    }

    public Pattern getPattern() {
        return pattern;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getSeverity() {
        return severity;
    }

    public String getFixTitle() {
        return fixTitle;
    }

    public String getFind() {
        return find;
    }

    public String getFix() {
        return fix;
    }
}
