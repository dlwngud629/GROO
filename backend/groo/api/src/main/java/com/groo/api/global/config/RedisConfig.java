package com.groo.api.global.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.repository.configuration.EnableRedisRepositories;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

/**
 * Redis 설정 클래스
 *
 * [역할]
 * - Redis 서버와의 연결을 설정하고, 데이터를 어떻게 저장할지(직렬화 방식) 결정.
 * - @EnableRedisRepositories: domain 모듈에 있는 Redis용 Repository를 활성화.
 *
 * [성능 & 확장성]
 * - Lettuce: Netty 기반의 비동기 리액티브 라이브러리로 Jedis보다 성능이 뛰어나며 현재 스프링 표준.
 * - 직렬화 방식: Key는 String, Value는 JSON 형식을 사용하여, Redis CLI에서 데이터를 직접 확인할 때 가독성을 높임.
 */
@Configuration
@EnableRedisRepositories(basePackages = "com.groo.domain.token.repository")
public class RedisConfig {

    @Value("${spring.data.redis.host}")
    private String host;

    @Value("${spring.data.redis.port}")
    private int port;

    /**
     * Redis 연결을 위한 ConnectionFactory 빈 등록
     */
    @Bean
    public RedisConnectionFactory redisConnectionFactory() {
        return new LettuceConnectionFactory(host, port);
    }

    /**
     * RedisTemplate 설정
     * - Redis에 데이터를 쓰고 읽을 때 사용하는 도구.
     * - 기본값은 JDK 직렬화 방식인데, 이는 읽기 어렵고 버전 관리가 힘들어서 JSON 방식으로 변경.
     */
    @Bean
    public RedisTemplate<String, Object> redisTemplate() {
        RedisTemplate<String, Object> template = new RedisTemplate<>();
        template.setConnectionFactory(redisConnectionFactory());

        // Key 직렬화 (문자열 그대로 저장)
        template.setKeySerializer(new StringRedisSerializer());
        template.setHashKeySerializer(new StringRedisSerializer());

        // Value 직렬화 (JSON 형식으로 저장)
        // GenericJackson2JsonRedisSerializer를 쓰면 객체 타입 정보까지 저장되어 복원이 쉬움.
        template.setValueSerializer(new GenericJackson2JsonRedisSerializer());
        template.setHashValueSerializer(new GenericJackson2JsonRedisSerializer());

        return template;
    }
}
