CREATE TABLE policy_scrap (
    scrap_id        NUMBER(19) GENERATED ALWAYS AS IDENTITY,
    member_id       NUMBER(19) NOT NULL,
    policy_id       NUMBER(19) NOT NULL,
    created_at      DATE DEFAULT SYSDATE NOT NULL
);

alter table policy_scrap add constraint pk_policy_scrap primary key (
    scrap_id
);
