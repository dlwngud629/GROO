package com.groo.api;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

@SpringBootTest
class ApiApplicationTests {

    @MockitoBean
    private JavaMailSender javaMailSender;

    @MockitoBean
    private RedisConnectionFactory redisConnectionFactory;

	@Test
	void contextLoads() {
	}

}
