package com.groo.domain.board.repository;

import com.groo.domain.board.entity.Post;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PostRepository extends JpaRepository<Post, Long> {

    Optional<Post> findByPostIdAndDeletedYn(Long postId, String deletedYn);

    List<Post> findByBoardBoardIdAndDeletedYnOrderByPostIdDesc(Long boardId, String deletedYn, Pageable pageable);

    List<Post> findByBoardBoardIdAndDeletedYnAndPostIdLessThanOrderByPostIdDesc(Long boardId, String deletedYn, Long postId, Pageable pageable);

    List<Post> findByBoardBoardIdAndDeletedYnOrderByPostIdDesc(Long boardId, String deletedYn);

    @Query("""
            select p
            from Post p
            where p.board.boardId = :boardId
              and p.deletedYn = 'N'
              and (:memberId is null or p.member.memberId = :memberId)
              and (:keyword is null or lower(p.title) like lower(concat('%', :keyword, '%')))
              and (:cursor is null or p.postId < :cursor)
            order by p.postId desc
            """)
    List<Post> findBoardPosts(
            @Param("boardId") Long boardId,
            @Param("memberId") Long memberId,
            @Param("keyword") String keyword,
            @Param("cursor") Long cursor,
            Pageable pageable
    );

    @Query("""
            select p
            from Post p
            join fetch p.board b
            where p.member.memberId = :memberId
              and p.deletedYn = 'N'
              and (:boardId is null or b.boardId = :boardId)
              and (:keyword is null or lower(p.title) like lower(concat('%', :keyword, '%')))
              and (:cursor is null or p.postId < :cursor)
            order by p.postId desc
            """)
    List<Post> findMyPostsLatest(
            @Param("memberId") Long memberId,
            @Param("boardId") Long boardId,
            @Param("keyword") String keyword,
            @Param("cursor") Long cursor,
            Pageable pageable
    );

    @Query("""
            select p
            from Post p
            join fetch p.board b
            where p.member.memberId = :memberId
              and p.deletedYn = 'N'
              and (:boardId is null or b.boardId = :boardId)
              and (:keyword is null or lower(p.title) like lower(concat('%', :keyword, '%')))
              and (:cursor is null or p.postId > :cursor)
            order by p.postId asc
            """)
    List<Post> findMyPostsOldest(
            @Param("memberId") Long memberId,
            @Param("boardId") Long boardId,
            @Param("keyword") String keyword,
            @Param("cursor") Long cursor,
            Pageable pageable
    );
}
