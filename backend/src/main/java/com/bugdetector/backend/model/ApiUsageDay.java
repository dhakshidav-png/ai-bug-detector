package com.bugdetector.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

/**
 * One row per calendar day, counting how many times the backend called the
 * Gemini API that day (analyze + fix calls combined). Used to show a usage
 * dashboard so you can see your free-tier quota usage before hitting it.
 */
@Entity
@Table(name = "api_usage_days")
public class ApiUsageDay {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private LocalDate usageDate;

    private int callCount;

    public ApiUsageDay() {
    }

    public ApiUsageDay(LocalDate usageDate, int callCount) {
        this.usageDate = usageDate;
        this.callCount = callCount;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public LocalDate getUsageDate() {
        return usageDate;
    }

    public void setUsageDate(LocalDate usageDate) {
        this.usageDate = usageDate;
    }

    public int getCallCount() {
        return callCount;
    }

    public void setCallCount(int callCount) {
        this.callCount = callCount;
    }
}
