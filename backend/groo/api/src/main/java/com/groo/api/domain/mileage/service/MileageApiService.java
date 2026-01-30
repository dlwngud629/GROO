package com.groo.api.domain.mileage.service;

import com.groo.api.domain.mileage.dto.MileageResponse;
import com.groo.domain.member.service.MemberService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class MileageApiService {

    private final MemberService memberService;

    public MileageResponse addMileage(Long memberId, Long amount) {
        Long updatedMileage = memberService.addMileage(memberId, amount);
        return new MileageResponse(updatedMileage);
    }

    public MileageResponse deductMileage(Long memberId, Long amount) {
        Long updatedMileage = memberService.deductMileage(memberId, amount);
        return new MileageResponse(updatedMileage);
    }
}
