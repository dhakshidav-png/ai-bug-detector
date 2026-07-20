package com.bugdetector.backend.service;

import com.bugdetector.backend.model.AiFixResponse;
import com.bugdetector.backend.model.Issue;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Calls Google's Gemini API (generateContent endpoint) to produce a fix.
 * Gemini has a genuinely free tier (no card required), unlike Anthropic's
 * one-time trial credit - see GEMINI_SETUP.md for how to get a key.
 * <p>
 * Requires the GEMINI_API_KEY environment variable. If missing, or the call
 * fails for any reason, {@link #generateFix} returns null and the caller
 * (FixService) falls back to the next available option.
 */
@Service
public class GeminiAiService {

    private static final Logger log = LoggerFactory.getLogger(GeminiAiService.class);

    private final UsageTrackerService usageTrackerService;

    public GeminiAiService(UsageTrackerService usageTrackerService) {
        this.usageTrackerService = usageTrackerService;
    }

    private static final String API_URL_TEMPLATE =
            "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent?key=%s";

    @Value("${gemini.api.key:}")
    private String apiKey;

    @Value("${gemini.model:gemini-flash-latest}")
    private String model;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper mapper = new ObjectMapper();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    @jakarta.annotation.PostConstruct
    private void logConfigStatus() {
        if (isConfigured()) {
            log.info("Gemini API key detected (length={}), model={}", apiKey.length(), model);
        } else {
            log.info("Gemini API key NOT set - /ai-fix will skip Gemini and fall back.");
        }
    }

    public AiFixResponse generateFix(String language, String code, String issueTitle, String issueDescription) {
        if (!isConfigured()) {
            return null;
        }
        String prompt = buildFixPrompt(language, code, issueTitle, issueDescription);
        String raw = callGemini(prompt);
        if (raw == null) {
            return null;
        }
        try {
            JsonNode parsed = mapper.readTree(raw);
            String explanation = parsed.path("explanation").asText(null);
            String fixedCode = parsed.path("fixed_code").asText(null);
            if (explanation == null || fixedCode == null) {
                return null;
            }
            return new AiFixResponse(explanation, fixedCode);
        } catch (Exception e) {
            log.warn("Failed to parse Gemini fix reply: {}", e.toString());
            return null;
        }
    }

    /**
     * Asks Gemini to find general bugs/issues in the code - not limited to
     * the fixed regex rule set (RuleEngine). Catches things like undeclared
     * variables, logic errors, type mismatches, etc. Returns an empty list
     * (never null) if not configured or the call fails, so callers can
     * safely merge it with rule-based results without null checks.
     */
    public List<Issue> analyzeCode(String language, String code) {
        List<Issue> issues = new ArrayList<>();
        if (!isConfigured() || code == null || code.isBlank()) {
            return issues;
        }

        String prompt = buildAnalyzePrompt(language, code);
        String raw = callGemini(prompt);
        if (raw == null) {
            return issues;
        }

        try {
            JsonNode parsed = mapper.readTree(raw);
            JsonNode issuesNode = parsed.path("issues");
            if (issuesNode.isArray()) {
                for (JsonNode node : issuesNode) {
                    String type = node.path("type").asText(null);
                    String message = node.path("message").asText(null);
                    int line = node.path("line").asInt(1);
                    if (type != null && message != null) {
                        issues.add(new Issue(type, message, Math.max(line, 1)));
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Failed to parse Gemini analyze reply: {}", e.toString());
        }
        return issues;
    }

    /** Sends a prompt to Gemini and returns the raw (fence-stripped) text reply, or null on any failure. */
    private String callGemini(String prompt) {
        usageTrackerService.recordCall();
        try {
            Map<String, Object> body = Map.of(
                    "contents", List.of(
                            Map.of("parts", List.of(Map.of("text", prompt)))
                    )
            );

            String requestJson = mapper.writeValueAsString(body);
            String url = String.format(API_URL_TEMPLATE, model, apiKey);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("content-type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.warn("Gemini API returned status {}: {}", response.statusCode(), response.body());
                return null;
            }

            return extractText(response.body());

        } catch (Exception e) {
            log.warn("Gemini API call failed: {}", e.toString());
            return null;
        }
    }

    private String buildFixPrompt(String language, String code, String issueTitle, String issueDescription) {
        return """
                You are a %s code reviewer. Fix ONE specific issue in the code below.

                Issue: %s
                Description: %s

                Code:
                ```%s
                %s
                ```

                Reply with ONLY a raw JSON object (no markdown fences, no extra text) in exactly this shape:
                {"explanation": "one or two sentence plain-English explanation of the fix",
                 "fixed_code": "the complete corrected code"}
                """.formatted(language, issueTitle, issueDescription, language, code);
    }

    private String buildAnalyzePrompt(String language, String code) {
        return """
                You are a %s code reviewer. Carefully read the code below and find real
                bugs, logic errors, undeclared/undefined variables, type mismatches,
                syntax problems, or other genuine defects. Do NOT report purely
                stylistic preferences. If the code is not valid %s at all, report that
                as a single issue too. If there are truly no problems, return an empty
                issues array.

                Code:
                ```%s
                %s
                ```

                Reply with ONLY a raw JSON object (no markdown fences, no extra text) in
                exactly this shape:
                {"issues": [
                  {"type": "short title, e.g. Undefined variable", "message": "one sentence explanation", "line": 1}
                ]}
                """.formatted(language, language, language, code);
    }

    private String extractText(String responseBody) throws Exception {
        JsonNode root = mapper.readTree(responseBody);
        JsonNode candidates = root.path("candidates");
        if (!candidates.isArray() || candidates.isEmpty()) {
            return null;
        }

        JsonNode parts = candidates.get(0).path("content").path("parts");
        if (!parts.isArray() || parts.isEmpty()) {
            return null;
        }

        StringBuilder text = new StringBuilder();
        for (JsonNode part : parts) {
            text.append(part.path("text").asText());
        }

        String raw = text.toString().trim();
        raw = raw.replaceAll("^```json\\s*", "").replaceAll("^```\\s*", "").replaceAll("```\\s*$", "").trim();
        return raw;
    }
}
