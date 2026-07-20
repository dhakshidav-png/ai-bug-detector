package com.bugdetector.backend.service;

import com.bugdetector.backend.model.AiFixResponse;
import com.bugdetector.backend.rules.Rule;
import com.bugdetector.backend.rules.RuleEngine;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

/**
 * Produces a fix for a named issue.
 * <p>
 * Priority order:
 *   1. Gemini API (if GEMINI_API_KEY is set)   - free tier, tried first
 *   2. Anthropic Claude API (if ANTHROPIC_API_KEY is set)
 *   3. Deterministic rule-based fix            - always works, no key needed
 * <p>
 * If a configured AI call fails for any reason (network, rate limit, bad
 * response), this silently falls through to the next option so the
 * endpoint never errors out.
 */
@Service
public class FixService {

    private final RuleEngine ruleEngine;
    private final GeminiAiService geminiAiService;
    private final AnthropicAiService anthropicAiService;

    public FixService(RuleEngine ruleEngine, GeminiAiService geminiAiService, AnthropicAiService anthropicAiService) {
        this.ruleEngine = ruleEngine;
        this.geminiAiService = geminiAiService;
        this.anthropicAiService = anthropicAiService;
    }

    public AiFixResponse generateFix(String language, String code, String issueTitle) {
        List<Rule> rules = ruleEngine.getRules(language);

        Optional<Rule> matched = rules.stream()
                .filter(r -> r.getTitle().equalsIgnoreCase(issueTitle))
                .findFirst();

        String issueDescription = matched.map(Rule::getDescription).orElse(issueTitle);

        // 1. Try Gemini first (free tier).
        if (geminiAiService.isConfigured()) {
            AiFixResponse result = geminiAiService.generateFix(language, code, issueTitle, issueDescription);
            if (result != null) {
                return result;
            }
        }

        // 2. Try Anthropic Claude next, if configured.
        if (anthropicAiService.isConfigured()) {
            AiFixResponse result = anthropicAiService.generateFix(language, code, issueTitle, issueDescription);
            if (result != null) {
                return result;
            }
        }

        // 3. Fall back to the deterministic rule-based fix.
        if (matched.isEmpty()) {
            return new AiFixResponse(
                    "No automated fix is available for \"" + issueTitle + "\" in " + language + " yet.",
                    code
            );
        }

        Rule rule = matched.get();
        String explanation = rule.getDescription() + " Suggested fix: " + rule.getFixTitle() + ".";

        String fixedCode;
        if (code != null && code.contains(rule.getFind())) {
            fixedCode = code.replace(rule.getFind(), rule.getFix());
        } else {
            fixedCode = rule.getFix();
        }

        return new AiFixResponse(explanation, fixedCode);
    }
}
