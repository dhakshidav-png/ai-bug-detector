package com.bugdetector.backend.service;

import com.bugdetector.backend.model.AiFixResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

/**
 * Calls the real Anthropic Claude API (Messages endpoint) to generate an
 * explanation + fixed code for a detected issue.
 * <p>
 * Requires the ANTHROPIC_API_KEY environment variable to be set. If it's
 * missing, {@link #isConfigured()} returns false and FixService falls back
 * to the deterministic rule-based fix instead.
 */
@Service
public class AnthropicAiService {

    private static final String API_URL = "https://api.anthropic.com/v1/messages";
    private static final String ANTHROPIC_VERSION = "2023-06-01";

    @Value("${anthropic.api.key:}")
    private String apiKey;

    @Value("${anthropic.model:claude-sonnet-4-6}")
    private String model;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final ObjectMapper mapper = new ObjectMapper();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    /**
     * Asks Claude to fix the given issue in the given code.
     * Returns null if the call fails for any reason (caller should fall back
     * to the rule-based fix in that case).
     */
    public AiFixResponse generateFix(String language, String code, String issueTitle, String issueDescription) {
        if (!isConfigured()) {
            return null;
        }

        String prompt = buildPrompt(language, code, issueTitle, issueDescription);

        try {
            Map<String, Object> body = Map.of(
                    "model", model,
                    "max_tokens", 1024,
                    "messages", List.of(
                            Map.of("role", "user", "content", prompt)
                    )
            );

            String requestJson = mapper.writeValueAsString(body);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(API_URL))
                    .header("x-api-key", apiKey)
                    .header("anthropic-version", ANTHROPIC_VERSION)
                    .header("content-type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(requestJson))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                return null; // caller falls back to rule-based fix
            }

            return parseModelReply(response.body());

        } catch (Exception e) {
            return null; // network/parse error -> caller falls back
        }
    }

    private String buildPrompt(String language, String code, String issueTitle, String issueDescription) {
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

    private AiFixResponse parseModelReply(String responseBody) throws Exception {
        JsonNode root = mapper.readTree(responseBody);
        JsonNode contentArray = root.path("content");
        if (!contentArray.isArray() || contentArray.isEmpty()) {
            return null;
        }

        StringBuilder text = new StringBuilder();
        for (JsonNode block : contentArray) {
            if ("text".equals(block.path("type").asText())) {
                text.append(block.path("text").asText());
            }
        }

        String raw = text.toString().trim();
        // Strip accidental markdown fences if the model added them anyway
        raw = raw.replaceAll("^```json\\s*", "").replaceAll("^```\\s*", "").replaceAll("```\\s*$", "").trim();

        JsonNode parsed = mapper.readTree(raw);
        String explanation = parsed.path("explanation").asText(null);
        String fixedCode = parsed.path("fixed_code").asText(null);

        if (explanation == null || fixedCode == null) {
            return null;
        }
        return new AiFixResponse(explanation, fixedCode);
    }
}
