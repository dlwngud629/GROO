package com.groo.domain.board.repository;

import com.groo.domain.board.entity.PostComment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PostCommentRepository extends JpaRepository<PostComment, Long> {

    List<PostComment> findByPostPostIdOrderByPostCommentIdAsc(Long postId);

    Optional<PostComment> findByPostPostIdAndPostCommentId(Long postId, Long postCommentId);

    @Query("""
            select pc
            from PostComment pc
            join fetch pc.post p
            join fetch p.board b
            where pc.member.memberId = :memberId
              and p.deletedYn = 'N'
              and (:boardId is null or b.boardId = :boardId)
              and (:keyword is null or lower(p.title) like lower(concat('%', :keyword, '%')))
              and (:cursor is null or pc.postCommentId < :cursor)
            order by pc.postCommentId desc
            """)
    List<PostComment> findMyCommentsLatest(
            @Param("memberId") Long memberId,
            @Param("boardId") Long boardId,
            @Param("keyword") String keyword,
            @Param("cursor") Long cursor,
            Pageable pageable
    );

    @Query("""
            select pc
            from PostComment pc
            join fetch pc.post p
            join fetch p.board b
            where pc.member.memberId = :memberId
              and p.deletedYn = 'N'
              and (:boardId is null or b.boardId = :boardId)
              and (:keyword is null or lower(p.title) like lower(concat('%', :keyword, '%')))
              and (:cursor is null or pc.postCommentId > :cursor)
            order by pc.postCommentId asc
            """)
    List<PostComment> findMyCommentsOldest(
            @Param("memberId") Long memberId,
            @Param("boardId") Long boardId,
            @Param("keyword") String keyword,
            @Param("cursor") Long cursor,
            Pageable pageable
    );
}
