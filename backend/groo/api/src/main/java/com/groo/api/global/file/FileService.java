package com.groo.api.global.file;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import io.awspring.cloud.s3.S3Template;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class FileService {

    private static final long MAX_UPLOAD_SIZE_BYTES = 15L * 1024L * 1024L;

    private final S3Template s3Template;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucket;

    public String uploadFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new BasicException(ErrorCode.INVALID_FILE_TYPE);
        }
        if (file.getSize() > MAX_UPLOAD_SIZE_BYTES) {
            throw new BasicException(ErrorCode.FILE_SIZE_EXCEEDED);
        }

        String originalFilename = file.getOriginalFilename();
        String extension = StringUtils.getFilenameExtension(originalFilename);
        
        // 확장자 검증: 이미지 파일만 허용
        validateImageExtension(extension);

        String savedFilename = UUID.randomUUID() + "." + extension;

        try (InputStream inputStream = file.getInputStream()) {
            s3Template.upload(bucket, savedFilename, inputStream);
            return s3Template.download(bucket, savedFilename).getURL().toString();
        } catch (IOException e) {
            log.error("S3 파일 업로드 실패: {}", e.getMessage());
            throw new BasicException(ErrorCode.FILE_UPLOAD_FAIL);
        }
    }

    private void validateImageExtension(String extension) {
        if (!StringUtils.hasText(extension)) {
            throw new BasicException(ErrorCode.INVALID_FILE_TYPE);
        }
        
        String lowerExtension = extension.toLowerCase();
        if (!lowerExtension.equals("jpg") && !lowerExtension.equals("jpeg") && 
            !lowerExtension.equals("png") && !lowerExtension.equals("gif")) {
            log.warn("허용되지 않은 파일 확장자 업로드 시도: {}", extension);
            throw new BasicException(ErrorCode.INVALID_FILE_TYPE);
        }
    }

    /**
     * S3 파일 삭제 (구현 예정)
     * - 현재는 호출되지 않음. 추후 필요 시 구현.
     */
    public void deleteFile(String fileUrl) {
        log.info("Deleting file from S3 (Mock): {}", fileUrl);
        // TODO: S3Template을 이용한 삭제 로직 구현
        // String key = extractKeyFromUrl(fileUrl);
        // s3Template.delete(bucket, key);
    }
}
