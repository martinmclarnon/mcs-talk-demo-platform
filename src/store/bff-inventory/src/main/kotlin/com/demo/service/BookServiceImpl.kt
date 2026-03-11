package com.demo.service

import com.demo.persistence.entity.Book
import com.demo.dto.BookResponse
import com.demo.dto.ListBookRequest
import com.demo.persistence.repository.BookRepository
import org.springframework.data.domain.PageRequest
import org.springframework.stereotype.Service

@Service
class BookServiceImpl(val bookRepository: BookRepository) : BookService {
    override fun list(listBookRequest: ListBookRequest): List<BookResponse> {
        return bookRepository.findAll(PageRequest.of(listBookRequest.page, listBookRequest.size))
            .content
            .map { convertBookToBookResponse(it) }
    }

    private fun convertBookToBookResponse(book: Book) = BookResponse(
        id = book.id,
        title = book.title,
        isbn = book.isbn,
        author = book.author,
        publisher = book.publisher,
        publishedDate = book.publishedDate,
        numberOfPages = book.numberOfPages,
        languageWrittenIn = book.languageWrittenIn,
        review = book.review
    )
}
