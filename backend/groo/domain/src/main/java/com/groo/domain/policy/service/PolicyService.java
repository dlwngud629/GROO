package com.groo.domain.policy.service;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.policy.entity.Policy;
import com.groo.domain.policy.repository.PolicyRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/**
 * Policy 도메인 서비스
 * 정책 CRUD 및 Open API 동기화 관련 비즈니스 로직을 처리합니다.
 */
@Service
@RequiredArgsConstructor
public class PolicyService {

    private final PolicyRepository policyRepository;

    /**
     * 정책 단건 조회
     */
    @Transactional(readOnly = true)
    public Policy findById(Long policyId) {
        return policyRepository.findById(policyId)
                .orElseThrow(() -> new BasicException(ErrorCode.POLICY_NOT_FOUND));
    }

    /**
     * [Open API 동기화] external_id로 정책 조회
     * Upsert 로직에서 기존 데이터 확인용
     */
    @Transactional(readOnly = true)
    public Optional<Policy> findByExternalId(String externalId) {
        return policyRepository.findByExternalId(externalId);
    }

    /**
     * 정책 목록 조회 (필터링 포함)
     */
    @Transactional(readOnly = true)
    public Page<Policy> findAllByFilters(String region, String category, String keyword, Integer age, String sortBy,
            Pageable pageable) {
        return policyRepository.findAllByFilters(region, category, keyword, age, sortBy, true, pageable);
    }

    /**
     * 마감 임박 정책 조회 (end_date 기준)
     * 오늘부터 30일 이내에 마감되는 정책 조회
     */
    @Transactional(readOnly = true)
    public List<Policy> findUpcomingDeadlines() {
        LocalDate today = LocalDate.now();
        LocalDate deadline = today.plusDays(30);
        // QueryDSL 커스텀 쿼리로 구현 필요 (추후 PolicyRepositoryCustom에 추가)
        return policyRepository.findAll().stream()
                .filter(p -> p.getEndDate() != null)
                .filter(p -> !p.getEndDate().isBefore(today) && !p.getEndDate().isAfter(deadline))
                .toList();
    }

    /**
     * 정책 저장 (신규 등록)
     */
    @Transactional
    public Policy save(Policy policy) {
        return policyRepository.save(policy);
    }

    /**
     * [Open API 동기화] 정책 Upsert
     * external_id 기준으로 존재하면 UPDATE, 없으면 INSERT
     *
     * @return [신규 여부, 저장된 정책]
     */
    @Transactional
    public Policy upsertFromApi(Policy newPolicy) {
        Optional<Policy> existing = policyRepository.findByExternalId(newPolicy.getExternalId());

        if (existing.isPresent()) {
            // 기존 정책 업데이트
            Policy policy = existing.get();
            policy.updateFromApi(
                    newPolicy.getTitle(),
                    newPolicy.getContent(),
                    newPolicy.getCategory(),
                    newPolicy.getRegion(),
                    newPolicy.getMinAge(),
                    newPolicy.getMaxAge(),
                    newPolicy.getStartDate(),
                    newPolicy.getEndDate(),
                    newPolicy.getDetailUrl());
            return policy;
        } else {
            // 신규 정책 저장
            return policyRepository.save(newPolicy);
        }
    }

    /**
     * 정책 삭제
     */
    @Transactional
    public void delete(Long policyId) {
        Policy policy = findById(policyId);
        policyRepository.delete(policy);
    }
}
