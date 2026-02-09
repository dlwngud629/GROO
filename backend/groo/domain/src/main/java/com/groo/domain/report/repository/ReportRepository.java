package com.groo.domain.report.repository;

import com.groo.domain.report.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long> {

    Optional<Report> findByMemberMemberIdAndReportDate(Long memberId, LocalDate reportDate);

    List<Report> findByMemberMemberIdOrderByReportDateDescReportIdDesc(Long memberId);
}
