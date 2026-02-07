package com.groo.domain.board.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Post;
import com.groo.domain.board.entity.Recommendation;
import com.groo.domain.board.repository.PostRepository;
import com.groo.domain.board.repository.RecommendationRepository;
import com.groo.domain.member.entity.Member;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final PostRepository postRepository;
    private final RecommendationRepository recommendationRepository;
    private final MemberService memberService;

    @Transactional
    public Recommendation addRecommendation(Long postId, Long memberId) {
        Post post = getActivePost(postId);
        Member member = memberService.findMember(memberId);

        Recommendation existing = recommendationRepository.findByPostPostIdAndMemberMemberId(postId, memberId)
                .orElse(null);
        if (existing != null) {
            return existing;
        }

        Recommendation recommendation = Recommendation.builder()
                .post(post)
                .member(member)
                .build();

        Recommendation saved = recommendationRepository.save(recommendation);
        post.incrementRecommendationCount();
        return saved;
    }

    @Transactional
    public void removeRecommendation(Long postId, Long memberId) {
        Post post = getActivePost(postId);
        Recommendation existing = recommendationRepository.findByPostPostIdAndMemberMemberId(postId, memberId)
                .orElse(null);
        if (existing == null) {
            return;
        }

        recommendationRepository.delete(existing);
        post.decrementRecommendationCount();
    }

    @Transactional(readOnly = true)
    public boolean isRecommended(Long postId, Long memberId) {
        getActivePost(postId);
        return recommendationRepository.existsByPostPostIdAndMemberMemberId(postId, memberId);
    }

    @Transactional(readOnly = true)
    public Set<Long> getRecommendedPostIds(Long memberId, List<Long> postIds) {
        if (memberId == null || postIds == null || postIds.isEmpty()) {
            return Collections.emptySet();
        }
        return new HashSet<>(
                recommendationRepository.findRecommendedPostIdsByMemberIdAndPostIds(memberId, postIds)
        );
    }

    private Post getActivePost(Long postId) {
        return postRepository.findByPostIdAndDeletedYn(postId, "N")
                .orElseThrow(() -> new BasicException(ErrorCode.POST_NOT_FOUND));
    }
}
