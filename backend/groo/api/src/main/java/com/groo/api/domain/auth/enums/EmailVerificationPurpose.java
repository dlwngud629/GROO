package com.groo.api.domain.auth.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum EmailVerificationPurpose {
    SIGNUP("SIGNUP"),
    PASSWORD_RESET("PWD_RESET");

    private final String prefix;
}
