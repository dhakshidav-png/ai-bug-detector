package com.bugdetector.backend.service;

import com.bugdetector.backend.model.ApiUsageDay;
import com.bugdetector.backend.model.UsageResponse;
import com.bugdetector.backend.repository.ApiUsageRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

/**
 * Tracks how many Gemini API calls have been made today, persisted to the
 * database so the count survives backend restarts within the same day.
 * The daily limit is just an estimate you configure (gemini.daily-limit) -
 * Google doesn't expose your exact remaining quota via the API, so this is
 * a self-tracked count against whatever limit you believe applies to your
 * account/model tier.
 */
@Service
public class UsageTrackerService {

    private final ApiUsageRepository usageRepository;

    @Value("${gemini.daily-limit:1500}")
    private int dailyLimit;

    public UsageTrackerService(ApiUsageRepository usageRepository) {
        this.usageRepository = usageRepository;
    }

    /** Call this every time a Gemini API request is actually sent (success or failure). */
    public synchronized void recordCall() {
        LocalDate today = LocalDate.now();
        ApiUsageDay day = usageRepository.findByUsageDate(today)
                .orElseGet(() -> new ApiUsageDay(today, 0));
        day.setCallCount(day.getCallCount() + 1);
        usageRepository.save(day);
    }

    public UsageResponse getTodayUsage() {
        LocalDate today = LocalDate.now();
        int callsToday = usageRepository.findByUsageDate(today)
                .map(ApiUsageDay::getCallCount)
                .orElse(0);
        return new UsageResponse(today.toString(), callsToday, dailyLimit);
    }
}
