package com.groo.batch.job.dailyreport.reader;

import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import com.groo.batch.job.dailyreport.service.DailyReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.batch.core.configuration.annotation.StepScope;
import org.springframework.batch.item.ItemReader;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.Iterator;
import java.util.List;

@Component
@StepScope
@RequiredArgsConstructor
public class DailyReportReader implements ItemReader<DailyReportInput> {

    private final DailyReportService dailyReportService;

    @Value("#{jobParameters['reportDate']}")
    private String reportDateParam;

    private Iterator<DailyReportInput> iterator;

    @Override
    public DailyReportInput read() {
        if (iterator == null) {
            List<DailyReportInput> inputs = loadInputs();
            iterator = inputs.iterator();
        }
        if (iterator.hasNext()) {
            return iterator.next();
        }
        return null;
    }

    private List<DailyReportInput> loadInputs() {
        if (reportDateParam == null || reportDateParam.isBlank()) {
            return dailyReportService.loadInputsForYesterday();
        }
        LocalDate reportDate = LocalDate.parse(reportDateParam);
        return dailyReportService.loadInputs(reportDate);
    }
}
