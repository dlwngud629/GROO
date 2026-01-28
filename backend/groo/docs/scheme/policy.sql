-- Policy Domain 스키마 (현재 엔티티 기준)

CREATE TABLE policy (
    policy_id NUMBER (19) GENERATED ALWAYS AS IDENTITY NOT NULL,
    external_id VARCHAR2 (50) NOT NULL, -- Open API 서비스ID (중복 체크용)
    title VARCHAR2 (200) NOT NULL,
    content CLOB NOT NULL,
    category VARCHAR2 (100),
    region VARCHAR2 (50),
    min_age NUMBER (3), -- 나이 필터링용
    max_age NUMBER (3), -- 나이 필터링용
    start_date DATE,
    end_date DATE,
    detail_url VARCHAR2 (2000) NOT NULL, -- 정책 상세 URL
    created_at DATE DEFAULT SYSDATE NOT NULL
);

ALTER TABLE policy ADD CONSTRAINT pk_policy PRIMARY KEY (policy_id);

ALTER TABLE policy
ADD CONSTRAINT uk_policy_external_id UNIQUE (external_id);