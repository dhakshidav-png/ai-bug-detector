package com.bugdetector.backend.controller;

import com.bugdetector.backend.model.AiFixRequest;
import com.bugdetector.backend.model.AiFixResponse;
import com.bugdetector.backend.model.AnalyzeRequest;
import com.bugdetector.backend.model.AnalyzeResponse;
import com.bugdetector.backend.model.Issue;
import com.bugdetector.backend.service.AnalysisService;
import com.bugdetector.backend.service.FixService;
import com.bugdetector.backend.service.HistoryService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class AnalyzeController {

    private final AnalysisService analysisService;
    private final FixService fixService;
    private final HistoryService historyService;

    public AnalyzeController(AnalysisService analysisService, FixService fixService, HistoryService historyService) {
        this.analysisService = analysisService;
        this.fixService = fixService;
        this.historyService = historyService;
    }

    /** Matches: analyzeCode(code, language) in src/services/api.js */
    @PostMapping("/analyze")
    public AnalyzeResponse analyze(@Valid @RequestBody AnalyzeRequest request) {
        List<Issue> issues = analysisService.analyze(request.getCode(), request.getLanguage());
        int lineCount = request.getCode().split("\n", -1).length;

        historyService.record(request.getLanguage(), lineCount, issues);

        return new AnalyzeResponse(issues, request.getLanguage(), lineCount);
    }

    /** Matches: generateAIFix(language, code, issue) in src/services/api.js */
    @PostMapping("/ai-fix")
    public AiFixResponse aiFix(@Valid @RequestBody AiFixRequest request) {
        return fixService.generateFix(request.getLanguage(), request.getCode(), request.getIssue());
    }
}
