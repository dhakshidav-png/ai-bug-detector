package com.bugdetector.backend.model;

public class UsageResponse {

    private String date;
    private int callsToday;
    private int dailyLimit;
    private int remaining;
    private double percentUsed;

    public UsageResponse() {
    }

    public UsageResponse(String date, int callsToday, int dailyLimit) {
        this.date = date;
        this.callsToday = callsToday;
        this.dailyLimit = dailyLimit;
        this.remaining = Math.max(dailyLimit - callsToday, 0);
        this.percentUsed = dailyLimit <= 0 ? 0 : Math.min(100.0, (callsToday * 100.0) / dailyLimit);
    }

    public String getDate() {
        return date;
    }

    public int getCallsToday() {
        return callsToday;
    }

    public int getDailyLimit() {
        return dailyLimit;
    }

    public int getRemaining() {
        return remaining;
    }

    public double getPercentUsed() {
        return percentUsed;
    }
}
