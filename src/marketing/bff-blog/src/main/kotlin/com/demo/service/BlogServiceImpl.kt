package com.demo.service

import com.demo.dto.BlogResponse
import com.demo.dto.ListBlogRequest
import com.demo.persistence.repository.BlogRepository
import org.springframework.stereotype.Service
import org.springframework.data.domain.PageRequest

@Service
class BlogServiceImpl(val blogRepository: BlogRepository) : BlogService {
    override fun list(listBlogRequest: ListBlogRequest): List<BlogResponse> {
        return blogRepository.findAll(PageRequest.of(listBlogRequest.page, listBlogRequest.size))
            .content
            .map { BlogResponse(id = it.id, post = it.post) }
    }
}
