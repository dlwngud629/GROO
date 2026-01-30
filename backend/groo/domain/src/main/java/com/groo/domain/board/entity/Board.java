package com.groo.domain.board.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "board")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Board {

    @Id
    @Column(name = "board_id")
    private Long boardId;

    @Column(name = "board_name", nullable = false, length = 50)
    private String boardName;

    @Column(name = "sort_order", nullable = false)
    private Integer sortOrder;

    @Column(name = "use_yn", nullable = false, columnDefinition = "CHAR(1)")
    private String useYn;

    @Builder
    private Board(Long boardId, String boardName, Integer sortOrder, String useYn) {
        this.boardId = boardId;
        this.boardName = boardName;
        this.sortOrder = sortOrder;
        this.useYn = useYn != null ? useYn : "Y";
    }

    public void update(String boardName, Integer sortOrder, String useYn) {
        if (boardName != null) {
            this.boardName = boardName;
        }
        if (sortOrder != null) {
            this.sortOrder = sortOrder;
        }
        if (useYn != null) {
            this.useYn = useYn;
        }
    }
}
