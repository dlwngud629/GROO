package com.groo.api.global.file;

import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import io.awspring.cloud.s3.S3Resource;
import io.awspring.cloud.s3.S3Template;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;

import java.io.IOException;
import java.io.InputStream;
import java.net.URL;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

@ExtendWith(MockitoExtension.class)
class FileServiceTest {

    @InjectMocks
    private FileService fileService;

    @Mock
    private S3Template s3Template;


    @Test
    @DisplayName("파일 업로드 성공")
    void uploadFile_Success() throws IOException {
        // given
        MockMultipartFile file = new MockMultipartFile(
                "file", "test.jpg", "image/jpeg", "content".getBytes());
        String bucket = "test-bucket";
        ReflectionTestUtils.setField(fileService, "bucket", bucket);

        S3Resource s3Resource = mock(S3Resource.class);
        given(s3Template.download(eq(bucket), any(String.class))).willReturn(s3Resource);
        given(s3Resource.getURL()).willReturn(new URL("https://s3.url/test.jpg"));

        // when
        String url = fileService.uploadFile(file);

        // then
        assertThat(url).isEqualTo("https://s3.url/test.jpg");
        verify(s3Template).upload(eq(bucket), any(String.class), any(InputStream.class));
    }

    @Test
    @DisplayName("빈 파일 업로드 시 예외 발생")
    void uploadFile_Empty_Fail() {
        // given
        MockMultipartFile file = new MockMultipartFile(
                "file", "", "image/jpeg", new byte[0]);

        // when & then
        assertThatThrownBy(() -> fileService.uploadFile(file))
                .isInstanceOf(BasicException.class)
                .extracting("errorCode")
                .isEqualTo(ErrorCode.INVALID_FILE_TYPE);
    }
}
