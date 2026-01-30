package com.groo.api.domain.board.service;

import com.groo.api.domain.board.dto.BoardCreateRequest;
import com.groo.api.domain.board.dto.BoardCreateResponse;
import com.groo.api.domain.board.dto.BoardListResponse;
import com.groo.api.domain.board.dto.BoardListResponse.BoardItem;
import com.groo.api.domain.board.dto.BoardUpdateRequest;
import com.groo.common.error.ErrorCode;
import com.groo.common.exception.BasicException;
import com.groo.domain.board.entity.Board;
import com.groo.domain.board.service.BoardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BoardApiService {

    private final BoardService boardService;

    @Transactional
    public BoardCreateResponse createBoard(BoardCreateRequest request) {
        validateRequiredString(request.getBoardName());
        validateRequiredNumber(request.getSortOrder());
        validateUseYn(request.getUseYn());

        Board board = boardService.createBoard(
                request.getBoardName(),
                request.getSortOrder(),
                request.getUseYn()
        );

        return new BoardCreateResponse(board.getBoardId());
    }

    @Transactional
    public void updateBoard(Long boardId, BoardUpdateRequest request) {
        validateOptionalString(request.getBoardName());
        validateUseYn(request.getUseYn());

        boardService.updateBoard(
                boardId,
                request.getBoardName(),
                request.getSortOrder(),
                request.getUseYn()
        );
    }

    @Transactional
    public void deleteBoard(Long boardId) {
        boardService.deleteBoard(boardId);
    }

    @Transactional(readOnly = true)
    public BoardListResponse getBoards() {
        List<Board> boards = boardService.getActiveBoards();
        List<BoardItem> items = boards.stream()
                .map(board -> new BoardItem(board.getBoardId(), board.getBoardName()))
                .toList();
        return new BoardListResponse(items);
    }

    private void validateUseYn(String useYn) {
        if (useYn == null) {
            return;
        }
        if (!"Y".equals(useYn) && !"N".equals(useYn)) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private void validateRequiredString(String value) {
        if (value == null || value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private void validateOptionalString(String value) {
        if (value != null && value.isBlank()) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }

    private void validateRequiredNumber(Integer value) {
        if (value == null) {
            throw new BasicException(ErrorCode.INVALID_INPUT_VALUE);
        }
    }
}
