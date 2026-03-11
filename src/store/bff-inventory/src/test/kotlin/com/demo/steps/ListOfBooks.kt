package com.demo.steps

import com.demo.dto.BookResponse
import com.demo.dto.ListBookRequest
import com.demo.service.BookService
import io.cucumber.java.en.Given
import io.cucumber.java.en.Then
import io.cucumber.java.en.When
import org.junit.jupiter.api.Assertions.assertEquals
import org.mockito.kotlin.any
import org.mockito.kotlin.whenever
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.mock.mockito.MockBean
import org.springframework.boot.test.web.client.TestRestTemplate
import org.springframework.http.ResponseEntity
import java.time.Instant
import java.util.Date

class ListOfBooks {

    @MockBean
    lateinit var bookService: BookService

    @Autowired
    lateinit var restTemplate: TestRestTemplate

    private lateinit var response: ResponseEntity<String>

    @Given("the book service returns a list of books")
    fun givenAService() {
        val mockBook = BookResponse(
            "1", "Title 1", "ISBN 1", "Author 1", "Publisher 1",
            Date.from(Instant.now()), 100, "English", "Review 1"
        )
        whenever(bookService.list(any<ListBookRequest>())).thenReturn(listOf(mockBook))
    }

    @When("the client requests to list books with size {int} and page {int}")
    fun whenARequestIsMade(size: Int, page: Int) {
        response = restTemplate.getForEntity(
            "/v1/q91ts0d5hix47glh552o?size=$size&page=$page",
            String::class.java
        )
    }

    @Then("the response code should be {int}")
    fun verifyResponseCode(code: Int) {
        assertEquals(code, response.statusCode.value())
    }

    @Then("the response status should be {string}")
    fun verifyResponseStatus(expectedStatus: String) {
        val body = com.fasterxml.jackson.databind.ObjectMapper().readTree(response.body)
        assertEquals(expectedStatus, body["status"].asText())
    }
}
