package com.groo.api.global.exception;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.common.response.ApiResult;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import org.springframework.web.bind.MissingRequestCookieException;

import com.groo.api.domain.auth.exception.KakaoNeedSignupException;
import java.util.Map;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionHandler {

    /**
     * 카카오 회원가입 필요 예외 처리 (409 Conflict)
     * - 프론트엔드에게 가입에 필요한 정보(email, providerId)를 전달.
     */
    @ExceptionHandler(KakaoNeedSignupException.class)
    public ResponseEntity<ApiResult<Map<String, String>>> handleKakaoNeedSignupException(KakaoNeedSignupException e) {
        log.info("Kakao Login - Need Signup: email={}, providerId={}", e.getEmail(), e.getProviderId());

        ErrorCode errorCode = e.getErrorCode();
        Map<String, String> data = Map.of(
                "email", e.getEmail() != null ? e.getEmail() : "",
                "providerId", e.getProviderId()
        );

        return ResponseEntity
                .status(HttpStatus.valueOf(errorCode.getStatus()))
                .body(new ApiResult<>(errorCode.name(), errorCode.getMessage(), data));
    }

    /**
     * 1. 비즈니스 로직 에러 (BasicException)
     * - 우리가 직접 의도적으로 발생시킨 예외를 처리.
     * - UnauthorizedException, ForbiddenException, NotFoundException 등 상속된 예외도 모두 여기서 처리.
     */
    @ExceptionHandler(BasicException.class)
    public ResponseEntity<ApiResult<Void>> handleBasicException(BasicException e) {
        ErrorCode errorCode = e.getErrorCode();

        // 인증/인가 실패(401, 403)는 경고(WARN) 수준으로, 그 외 서버 에러는 에러(ERROR) 수준으로 로깅.
        if (errorCode.getStatus() >= 500) {
            log.error("Business Server Error: name={}, message={}", errorCode.name(), errorCode.getMessage());
        } else {
            log.warn("Business Client Error: name={}, message={}", errorCode.name(), errorCode.getMessage());
        }

        return ResponseEntity
                .status(HttpStatus.valueOf(errorCode.getStatus()))
                .body(ApiResult.error(errorCode.name(), errorCode.getMessage()));
    }

    /**
     * 2. 유효성 검사 실패 (@Valid, @Validated)
     * - DTO의 필드 제약 조건 위반 시 발생.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResult<Void>> handleValidationException(MethodArgumentNotValidException e) {
        BindingResult bindingResult = e.getBindingResult();
        StringBuilder builder = new StringBuilder();

        for (FieldError fieldError : bindingResult.getFieldErrors()) {
            builder.append("[")
                    .append(fieldError.getField())
                    .append("] ")
                    .append(fieldError.getDefaultMessage())
                    .append(" ");
        }

        String errorMessage = builder.toString().trim();
        log.error("Validation Error: {}", errorMessage);

        // ErrorCode의 INVALID_INPUT_VALUE(400)를 활용하여 응답.
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResult.error(ErrorCode.INVALID_INPUT_VALUE.name(), errorMessage));
    }

    /**
     * 2-1. 필수 쿠키 누락 (MissingRequestCookieException)
     * - @CookieValue(required=true) 인데 쿠키가 없는 경우.
     */
    @ExceptionHandler(MissingRequestCookieException.class)
    public ResponseEntity<ApiResult<Void>> handleMissingRequestCookieException(MissingRequestCookieException e) {
        log.warn("Missing Cookie: cookieName={}", e.getCookieName());
        
        // ErrorCode.INVALID_INPUT_VALUE 또는 적절한 에러 코드 재사용
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResult.error(ErrorCode.INVALID_INPUT_VALUE.name(), "필수 쿠키가 누락되었습니다: " + e.getCookieName()));
    }

    /**
     * 2-2. 요청 파라미터 타입 오류 / 누락 / 바디 파싱 실패
     */
    @ExceptionHandler({
            MethodArgumentTypeMismatchException.class,
            MissingServletRequestParameterException.class,
            HttpMessageNotReadableException.class
    })
    public ResponseEntity<ApiResult<Void>> handleBadRequest(Exception e) {
        log.error("Bad Request: {}", e.getMessage());

        ErrorCode errorCode = ErrorCode.INVALID_INPUT_VALUE;
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(ApiResult.error(errorCode.name(), errorCode.getMessage()));
    }

    /**
     * 3. 파일 용량 초과
     */
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ApiResult<Void>> handleMaxSizeException(MaxUploadSizeExceededException e) {
        log.error("File Size Exceeded: {}", e.getMessage());

        ErrorCode errorCode = ErrorCode.FILE_SIZE_EXCEEDED;
        return ResponseEntity
                .status(HttpStatus.valueOf(errorCode.getStatus()))
                .body(ApiResult.error(errorCode.name(), errorCode.getMessage()));
    }

    /**
     * 3-1. DB 무결성 제약 위반
     * - FK/UNIQUE/NOT NULL 위반 등 데이터 정합성 문제를 409로 전달합니다.
     */
    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiResult<Void>> handleDataIntegrityViolation(DataIntegrityViolationException e) {
        log.error("Data Integrity Violation: {}", e.getMostSpecificCause() != null
                ? e.getMostSpecificCause().getMessage()
                : e.getMessage());

        return ResponseEntity
                .status(HttpStatus.CONFLICT)
                .body(ApiResult.error("DATA_INTEGRITY_VIOLATION", "참조 데이터 제약조건 위반으로 요청을 처리할 수 없습니다."));
    }

    /**
     * 4. 그 외 예상치 못한 모든 서버 에러
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResult<Void>> handleException(Exception e) {
        // 보안상 로그에는 에러 전체 스택을 남기되, 클라이언트에게는 공통 메시지만 전달.
        log.error("Unhandled Exception: ", e);

        ErrorCode errorCode = ErrorCode.SERVER_ERROR;
        return ResponseEntity
                .status(HttpStatus.valueOf(errorCode.getStatus()))
                .body(ApiResult.error(errorCode.name(), errorCode.getMessage()));
    }
}
