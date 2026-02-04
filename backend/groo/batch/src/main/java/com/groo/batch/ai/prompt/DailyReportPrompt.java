package com.groo.batch.ai.prompt;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class DailyReportPrompt {

    private final String systemPrompt;
    private final String userPrompt;
    private final String schemaJson;
}
