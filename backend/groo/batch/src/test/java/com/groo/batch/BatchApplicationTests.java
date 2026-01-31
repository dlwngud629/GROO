package com.groo.batch;

import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@Disabled("DB 연결 환경(Oracle) 문제로 인해 로컬 빌드 시 제외")
@SpringBootTest
class BatchApplicationTests {

    @Test
    void contextLoads() {
    }

}
