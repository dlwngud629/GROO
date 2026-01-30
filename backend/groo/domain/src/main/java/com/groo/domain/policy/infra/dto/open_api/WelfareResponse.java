package com.groo.domain.policy.infra.dto.open_api;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlElementWrapper;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlProperty;
import com.fasterxml.jackson.dataformat.xml.annotation.JacksonXmlRootElement;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

import java.util.ArrayList;
import java.util.List;

/**
 * [Open API DTO] 전체 응답 구조
 * XML 구조: <wantedList><servList>...</servList><servList>...</servList></wantedList>
 */
@Getter
@ToString
@NoArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@JacksonXmlRootElement(localName = "wantedList")
public class WelfareResponse {

    @JacksonXmlElementWrapper(useWrapping = false)
    @JacksonXmlProperty(localName = "servList")
    @JsonProperty("servList")
    private List<WelfareItem> servList = new ArrayList<>();

    @JacksonXmlProperty(localName = "totalCount")
    private Integer totalCount;

    @JacksonXmlProperty(localName = "pageNo")
    private Integer pageNo;

    @JacksonXmlProperty(localName = "resultCode")
    private String resultCode;

    @JacksonXmlProperty(localName = "resultMessage")
    private String resultMessage;

    /**
     * 편의 메서드: 기존 코드 호환성을 위해 getItems() 제공
     */
    public List<WelfareItem> getItems() {
        return servList != null ? servList : new ArrayList<>();
    }
}
