package com.groo.api.global.file;

import com.groo.common.response.ApiResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@Tag(name = "File", description = "파일 업로드 관련 API")
@RestController
@RequestMapping("/api/v1/files")
@RequiredArgsConstructor
public class FileController {

    private final FileService fileService;

    @Operation(summary = "파일 업로드", description = "이미지 파일을 업로드하고 접근 가능한 URL을 반환합니다.")
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResult<Map<String, String>>> uploadFile(
            @RequestPart("file") MultipartFile file) {
        
        String fileUrl = fileService.uploadFile(file);
        
        return ResponseEntity.ok(ApiResult.success(
                "파일 업로드가 완료되었습니다.",
                Map.of("url", fileUrl)
        ));
    }
}
