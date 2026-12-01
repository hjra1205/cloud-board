package com.cloudboard.post;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;

public final class PostDtos {

    private PostDtos() {
    }

    public record PostRequest(
            @NotBlank @Size(max = 100) String title,
            @NotBlank String content,
            @NotBlank @Size(max = 50) String author
    ) {
    }

    public record PostResponse(
            Long id,
            String title,
            String content,
            String author,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        static PostResponse from(Post post) {
            return new PostResponse(post.getId(), post.getTitle(), post.getContent(),
                    post.getAuthor(), post.getCreatedAt(), post.getUpdatedAt());
        }
    }
}
