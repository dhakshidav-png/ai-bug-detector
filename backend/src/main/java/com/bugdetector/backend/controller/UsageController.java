package com.bugdetector.backend.controller;

import com.bugdetector.backend.model.UsageResponse;
import com.bugdetector.backend.service.UsageTrackerService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UsageController {

    private final UsageTrackerService usageTrackerService;

    public UsageController(UsageTrackerService usageTrackerService) {
        this.usageTrackerService = usageTrackerService;
    }

    @GetMapping("/usage")
    public UsageResponse usage() {
        return usageTrackerService.getTodayUsage();
    }
}
