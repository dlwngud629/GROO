package com.groo.batch.ai.prompt;

import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.StringJoiner;

@Component
@RequiredArgsConstructor
public class DailyReportPromptBuilder {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyy-MM-dd");

    private String systemTemplate;
    private String userTemplate;
    private String schemaJson;

    @PostConstruct
    void loadTemplates() throws IOException {
        this.systemTemplate = readResource("prompts/dailyreport/system.prompt");
        this.userTemplate = readResource("prompts/dailyreport/user.prompt");
        this.schemaJson = readResource("prompts/dailyreport/report_schema.json");
    }

    public DailyReportPrompt build(DailyReportInput input) {
        String systemPrompt = systemTemplate.replace("{{REPORT_SCHEMA}}", schemaJson);
        String userPrompt = userTemplate
                .replace("{{REPORT_DATE}}", input.getReportDate().format(DATE_FORMAT))
                .replace("{{MEMBER_ID}}", String.valueOf(input.getMemberId()))
                .replace("{{MEMBER_NICKNAME}}", safe(input.getMemberNickname()))
                .replace("{{MEMBER_AGE}}", input.getMemberAge() == null ? "미상" : String.valueOf(input.getMemberAge()))
                .replace("{{MEMBER_REGION}}", safe(input.getMemberRegion()))
                .replace("{{MEMBER_TYPE}}", input.isParent() ? "부모" : "아이")
                .replace("{{MEMBER_CHATS}}", buildChatBlock(input))
                .replace("{{MEMBER_EVENTS}}", buildEventBlock(input))
                .replace("{{CHILD_CHATS}}", buildChildChatBlock(input))
                .replace("{{POPULAR_POSTS}}", buildPopularPostBlock(input))
                .replace("{{POLICY_CANDIDATE}}", buildPolicyBlock(input));

        return new DailyReportPrompt(systemPrompt, userPrompt, schemaJson);
    }

    private String buildChatBlock(DailyReportInput input) {
        if (input.getMemberChats().isEmpty()) {
            return "- 없음";
        }
        StringJoiner joiner = new StringJoiner("\n");
        for (DailyReportInput.ChatRecord record : input.getMemberChats()) {
            joiner.add("- Q: " + safe(record.getAiQuestionText()));
            joiner.add("  A: " + safe(record.getUserAnswerText()));
        }
        return joiner.toString();
    }

    private String buildEventBlock(DailyReportInput input) {
        if (input.getMemberEvents().isEmpty()) {
            return "- 없음";
        }
        StringJoiner joiner = new StringJoiner("\n");
        for (String event : input.getMemberEvents()) {
            joiner.add("- " + safe(event));
        }
        return joiner.toString();
    }

    private String buildChildChatBlock(DailyReportInput input) {
        if (!input.isParent()) {
            return "- 해당 없음";
        }
        if (input.getChildChats().isEmpty()) {
            return "- 없음";
        }
        StringJoiner joiner = new StringJoiner("\n\n");
        for (DailyReportInput.ChildChatBundle bundle : input.getChildChats()) {
            StringJoiner childJoiner = new StringJoiner("\n");
            childJoiner.add("[아이] " + safe(bundle.getChildNickname()) + " (id=" + bundle.getChildId() + ")");
            if (bundle.getChats().isEmpty()) {
                childJoiner.add("- 대화 없음");
            } else {
                for (DailyReportInput.ChatRecord record : bundle.getChats()) {
                    childJoiner.add("- Q: " + safe(record.getAiQuestionText()));
                    childJoiner.add("  A: " + safe(record.getUserAnswerText()));
                }
            }
            joiner.add(childJoiner.toString());
        }
        return joiner.toString();
    }

    private String buildPopularPostBlock(DailyReportInput input) {
        if (!input.isParent()) {
            return "- 해당 없음";
        }
        if (input.getPopularPosts().isEmpty()) {
            return "- 없음";
        }
        StringJoiner joiner = new StringJoiner("\n\n");
        for (DailyReportInput.PopularPostBundle post : input.getPopularPosts()) {
            StringJoiner postJoiner = new StringJoiner("\n");
            postJoiner.add("[게시글] id=" + post.getPostId());
            postJoiner.add("제목: " + safe(post.getTitle()));
            postJoiner.add("내용: " + safe(post.getContent()));
            if (post.getComments().isEmpty()) {
                postJoiner.add("댓글: 없음");
            } else {
                postJoiner.add("댓글:");
                for (String comment : post.getComments()) {
                    postJoiner.add("- " + safe(comment));
                }
            }
            joiner.add(postJoiner.toString());
        }
        return joiner.toString();
    }

    private String buildPolicyBlock(DailyReportInput input) {
        if (!input.isParent()) {
            return "- 해당 없음";
        }
        if (input.getPolicy() == null) {
            return "- 없음";
        }
        DailyReportInput.PolicyBundle policy = input.getPolicy();
        StringBuilder builder = new StringBuilder();
        builder.append("제목: ").append(safe(policy.getTitle())).append("\n");
        builder.append("지역: ").append(safe(policy.getRegion())).append("\n");
        builder.append("연령: ").append(policy.getMinAge() == null ? "-" : policy.getMinAge())
                .append("~")
                .append(policy.getMaxAge() == null ? "-" : policy.getMaxAge())
                .append("\n");
        builder.append("기간: ").append(policy.getStartDate() == null ? "-" : policy.getStartDate())
                .append(" ~ ")
                .append(policy.getEndDate() == null ? "-" : policy.getEndDate())
                .append("\n");
        builder.append("내용: ").append(safe(policy.getContent())).append("\n");
        builder.append("URL: ").append(safe(policy.getDetailUrl()));
        return builder.toString();
    }

    private String readResource(String path) throws IOException {
        ClassPathResource resource = new ClassPathResource(path);
        try (InputStream inputStream = resource.getInputStream()) {
            return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private String safe(String value) {
        return value == null ? "" : value;
    }
}
