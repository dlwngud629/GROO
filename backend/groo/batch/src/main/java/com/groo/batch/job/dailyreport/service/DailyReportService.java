package com.groo.batch.job.dailyreport.service;

import com.groo.batch.job.dailyreport.dto.DailyReportInput;
import com.groo.domain.board.entity.Board;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.PostComment;
import com.groo.domain.board.entity.PostHistory;
import com.groo.domain.board.repository.BoardRepository;
import com.groo.domain.board.repository.PostCommentRepository;
import com.groo.domain.board.repository.PostHistoryRepository;
import com.groo.domain.board.repository.PostRepository;
import com.groo.domain.chat.entity.Chat;
import com.groo.domain.chat.repository.ChatRepository;
import com.groo.domain.event.entity.Event;
import com.groo.domain.event.repository.EventRepository;
import com.groo.domain.common.enums.Region;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.repository.MemberRepository;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.Period;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DailyReportService {

    private static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final String POPULAR_BOARD_NAME = "인기글";

    private final MemberRepository memberRepository;
    private final ChatRepository chatRepository;
    private final EventRepository eventRepository;
    private final BoardRepository boardRepository;
    private final PostRepository postRepository;
    private final PostHistoryRepository postHistoryRepository;
    private final PostCommentRepository postCommentRepository;
    private final PolicyRepository policyRepository;

    @Transactional(readOnly = true)
    public List<DailyReportInput> loadInputsForYesterday() {
        LocalDate reportDate = LocalDate.now(KST).minusDays(1);
        return loadInputs(reportDate);
    }

    @Transactional(readOnly = true)
    public List<DailyReportInput> loadInputs(LocalDate reportDate) {
        LocalDateTime start = reportDate.atStartOfDay();
        LocalDateTime end = reportDate.plusDays(1).atStartOfDay();

        Set<Long> activeMemberIds = new HashSet<>();
        activeMemberIds.addAll(chatRepository.findDistinctMemberIdsByStartedAtBetween(start, end));
        activeMemberIds.addAll(eventRepository.findDistinctMemberIdsByEventDateBetween(reportDate, reportDate));

        if (activeMemberIds.isEmpty()) {
            return List.of();
        }

        Map<Long, Member> memberMap = memberRepository.findAllById(activeMemberIds).stream()
                .collect(Collectors.toMap(Member::getMemberId, member -> member));

        Set<Long> activeChildIds = memberMap.values().stream()
                .filter(member -> member.getParentMember() != null)
                .map(Member::getMemberId)
                .collect(Collectors.toSet());

        Set<Long> parentIdsFromChildren = memberMap.values().stream()
                .map(Member::getParentMember)
                .filter(Objects::nonNull)
                .map(Member::getMemberId)
                .collect(Collectors.toSet());

        Set<Long> parentCandidateIds = new HashSet<>(activeMemberIds);
        parentCandidateIds.addAll(parentIdsFromChildren);

        Map<Long, List<Member>> childrenByParent = new HashMap<>();
        if (!parentCandidateIds.isEmpty()) {
            List<Member> children = memberRepository.findByParentMemberMemberIdIn(new ArrayList<>(parentCandidateIds));
            for (Member child : children) {
                if (child.getParentMember() != null) {
                    Long parentId = child.getParentMember().getMemberId();
                    childrenByParent.computeIfAbsent(parentId, key -> new ArrayList<>()).add(child);
                }
            }
        }

        List<DailyReportInput.PopularPostBundle> popularPosts = loadPopularPosts();

        Set<Long> processedParentIds = new HashSet<>();
        List<DailyReportInput> results = new ArrayList<>();

        for (Long memberId : activeMemberIds) {
            Member member = memberMap.get(memberId);
            if (member == null) {
                continue;
            }
            boolean hasChildren = childrenByParent.containsKey(memberId);
            if (hasChildren) {
                if (processedParentIds.add(memberId)) {
                    results.add(buildParentInput(member, reportDate, start, end, childrenByParent.get(memberId), activeChildIds, popularPosts));
                }
            } else {
                results.add(buildChildInput(member, reportDate, start, end));
            }
        }

        for (Long parentId : parentIdsFromChildren) {
            if (processedParentIds.contains(parentId)) {
                continue;
            }
            Member parent = memberRepository.findById(parentId).orElse(null);
            if (parent == null) {
                continue;
            }
            List<Member> children = childrenByParent.get(parentId);
            if (children == null || children.isEmpty()) {
                continue;
            }
            results.add(buildParentInput(parent, reportDate, start, end, children, activeChildIds, popularPosts));
            processedParentIds.add(parentId);
        }

        return results;
    }

    private DailyReportInput buildChildInput(Member member,
                                             LocalDate reportDate,
                                             LocalDateTime start,
                                             LocalDateTime end) {
        List<DailyReportInput.ChatRecord> chats = loadChats(member.getMemberId(), start, end);
        List<String> events = loadEvents(member.getMemberId(), reportDate);
        Integer age = getAgeInKst(member);

        return DailyReportInput.builder()
                .memberId(member.getMemberId())
                .memberNickname(member.getNickname())
                .memberAge(age)
                .memberRegion(member.getRegion())
                .parent(false)
                .reportDate(reportDate)
                .memberChats(chats)
                .memberEvents(events)
                .build();
    }

    private DailyReportInput buildParentInput(Member parent,
                                              LocalDate reportDate,
                                              LocalDateTime start,
                                              LocalDateTime end,
                                              List<Member> children,
                                              Set<Long> activeChildIds,
                                              List<DailyReportInput.PopularPostBundle> popularPosts) {
        List<DailyReportInput.ChatRecord> parentChats = loadChats(parent.getMemberId(), start, end);
        List<String> parentEvents = loadEvents(parent.getMemberId(), reportDate);
        Integer age = getAgeInKst(parent);

        List<DailyReportInput.ChildChatBundle> childBundles = new ArrayList<>();
        for (Member child : children) {
            if (!activeChildIds.contains(child.getMemberId())) {
                continue;
            }
            List<DailyReportInput.ChatRecord> childChats = loadChats(child.getMemberId(), start, end);
            childBundles.add(DailyReportInput.ChildChatBundle.builder()
                    .childId(child.getMemberId())
                    .childNickname(child.getNickname())
                    .chats(childChats)
                    .build());
        }

        DailyReportInput.PolicyBundle policyBundle = loadPolicyForMember(parent, reportDate);

        return DailyReportInput.builder()
                .memberId(parent.getMemberId())
                .memberNickname(parent.getNickname())
                .memberAge(age)
                .memberRegion(parent.getRegion())
                .parent(true)
                .reportDate(reportDate)
                .memberChats(parentChats)
                .memberEvents(parentEvents)
                .childChats(childBundles)
                .popularPosts(popularPosts)
                .policy(policyBundle)
                .build();
    }

    private List<DailyReportInput.ChatRecord> loadChats(Long memberId, LocalDateTime start, LocalDateTime end) {
        List<Chat> chats = chatRepository.findByMemberMemberIdAndStartedAtBetweenOrderByChatOrderAscChatIdAsc(memberId, start, end);
        if (chats.isEmpty()) {
            return List.of();
        }
        return chats.stream()
                .map(chat -> DailyReportInput.ChatRecord.builder()
                        .aiQuestionText(chat.getAiQuestionText())
                        .userAnswerText(chat.getUserAnswerText())
                        .build())
                .toList();
    }

    private List<String> loadEvents(Long memberId, LocalDate reportDate) {
        List<Event> events = eventRepository.findByMemberMemberIdAndEventDateBetweenOrderByEventDateAscEventIdAsc(
                memberId, reportDate, reportDate);
        if (events.isEmpty()) {
            return List.of();
        }
        return events.stream()
                .map(Event::getEventText)
                .toList();
    }

    private List<DailyReportInput.PopularPostBundle> loadPopularPosts() {
        Board board = boardRepository.findByBoardName(POPULAR_BOARD_NAME).orElse(null);
        if (board == null) {
            log.warn("[DailyReport] board_name='{}' not found", POPULAR_BOARD_NAME);
            return List.of();
        }
        List<Post> posts = postRepository.findByBoardBoardIdAndDeletedYnOrderByPostIdDesc(board.getBoardId(), "N");
        if (posts.isEmpty()) {
            return List.of();
        }
        List<DailyReportInput.PopularPostBundle> bundles = new ArrayList<>();
        for (Post post : posts) {
            PostHistory history = postHistoryRepository.findFirstByPostPostIdOrderByPostHistoryIdDesc(post.getPostId()).orElse(null);
            List<PostComment> comments = postCommentRepository.findByPostPostIdOrderByPostCommentIdAsc(post.getPostId());
            bundles.add(DailyReportInput.PopularPostBundle.builder()
                    .postId(post.getPostId())
                    .title(post.getTitle())
                    .content(history == null ? "" : history.getContent())
                    .comments(comments.stream().map(PostComment::getCommentContent).toList())
                    .build());
        }
        return bundles;
    }

    private DailyReportInput.PolicyBundle loadPolicyForMember(Member member, LocalDate reportDate) {
        if (member.getRegion() == null) {
            return null;
        }
        Region memberRegion = Region.fromCodeOrName(member.getRegion()).orElse(null);
        if (memberRegion == null) {
            return null;
        }
        List<Policy> policies = policyRepository.findEligiblePolicies(memberRegion, getAgeInKst(member), reportDate);
        if (policies.isEmpty()) {
            return null;
        }
        Policy policy = policies.get(0);
        return DailyReportInput.PolicyBundle.builder()
                .title(policy.getTitle())
                .content(policy.getContent())
                .region(policy.getRegion() == null ? null : policy.getRegion().getShortName())
                .minAge(policy.getMinAge())
                .maxAge(policy.getMaxAge())
                .startDate(policy.getStartDate())
                .endDate(policy.getEndDate())
                .detailUrl(policy.getDetailUrl())
                .build();
    }

    private Integer getAgeInKst(Member member) {
        if (member.getBirthDate() == null) {
            return null;
        }
        return Period.between(member.getBirthDate(), LocalDate.now(KST)).getYears();
    }
}
