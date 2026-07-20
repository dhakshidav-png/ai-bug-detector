package com.bugdetector.backend.service;

import com.bugdetector.backend.model.Issue;
import com.bugdetector.backend.rules.Rule;
import com.bugdetector.backend.rules.RuleEngine;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;

@Service
public class AnalysisService {

    private static final int MAX_MATCHES_PER_RULE = 5;

    private final RuleEngine ruleEngine;
    private final GeminiAiService geminiAiService;

    public AnalysisService(RuleEngine ruleEngine, GeminiAiService geminiAiService) {
        this.ruleEngine = ruleEngine;
        this.geminiAiService = geminiAiService;
    }

    public List<Issue> analyze(String code, String language) {
        List<Issue> issues = new ArrayList<>();
        if (code == null || code.isBlank()) {
            return issues;
        }

        List<Rule> rules = ruleEngine.getRules(language);
        for (Rule rule : rules) {
            Matcher matcher = rule.getPattern().matcher(code);
            int count = 0;
            while (matcher.find() && count < MAX_MATCHES_PER_RULE) {
                int line = findLineNumber(code, matcher.start());
                issues.add(new Issue(rule.getTitle(), rule.getDescription(), line));
                count++;
            }
        }

        // Also ask Gemini for general bugs (undeclared variables, logic errors,
        // syntax problems, etc.) that the fixed regex rules above can't catch.
        // If Gemini isn't configured or the call fails, this just returns an
        // empty list, so rule-based results are always still returned.
        if (geminiAiService.isConfigured()) {
            List<Issue> aiIssues = geminiAiService.analyzeCode(language, code);
            Set<String> seen = new HashSet<>();
            for (Issue existing : issues) {
                seen.add(dedupeKey(existing));
            }
            for (Issue aiIssue : aiIssues) {
                if (seen.add(dedupeKey(aiIssue))) {
                    issues.add(aiIssue);
                }
            }
        }

        issues.sort((a, b) -> Integer.compare(a.getLine(), b.getLine()));
        return issues;
    }

    /** Rough de-dupe key so the same bug isn't reported twice by rules + AI. */
    private String dedupeKey(Issue issue) {
        return issue.getLine() + "|" + issue.getType().trim().toLowerCase();
    }

    /** 1-based line number of the character at matchIndex, mirroring findLineNumber() in analysisEngine.js */
    private int findLineNumber(String code, int matchIndex) {
        String prefix = code.substring(0, matchIndex);
        int lines = 1;
        for (int i = 0; i < prefix.length(); i++) {
            if (prefix.charAt(i) == '\n') {
                lines++;
            }
        }
        return lines;
    }
}
