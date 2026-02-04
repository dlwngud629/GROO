package com.groo.batch.ai.client;

import com.groo.batch.ai.prompt.DailyReportPrompt;

public interface AiChatClient {

    String generate(DailyReportPrompt prompt);
}
