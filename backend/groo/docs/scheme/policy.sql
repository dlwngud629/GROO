CREATE TABLE policy (
    policy_id       NUMBER(19) GENERATED ALWAYS as identity	not null,
    title           VARCHAR2(200) NOT NULL,
    content         CLOB NOT NULL,
    category        VARCHAR2(100),
    region          VARCHAR2(50),
    min_age         NUMBER(3),
    max_age         NUMBER(3),
    start_date      DATE,
    end_date        DATE,
    crawled_url     VARCHAR2(2000) NOT NULL,
    created_at      DATE DEFAULT SYSDATE NOT NULL
);

alter table policy add constraint pk_policy primary key (
	policy_id
);
