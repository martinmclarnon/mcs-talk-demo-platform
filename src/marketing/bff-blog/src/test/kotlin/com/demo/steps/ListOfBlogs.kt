package com.demo.steps

import com.demo.dto.BlogResponse
import com.demo.dto.ListBlogRequest
import com.demo.service.BlogService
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

class ListOfBlogs {

    @MockBean
    lateinit var blogService: BlogService

    @Autowired
    lateinit var restTemplate: TestRestTemplate

    private lateinit var response: ResponseEntity<String>

    @Given("the blog service returns a list of blogs")
    fun givenAService() {
        whenever(blogService.list(any<ListBlogRequest>()))
            .thenReturn(listOf(BlogResponse("1", "Post 1")))
    }

    @When("the client requests to list blogs with size {int} and page {int}")
    fun whenARequestIsMade(size: Int, page: Int) {
        response = restTemplate.getForEntity(
            "/v1/vqjc110wa0tel38k75lw?size=$size&page=$page",
            String::class.java
        )
    }

    @Then("the response code should be {int}")
    fun thenVerifyResponseCode(code: Int) {
        assertEquals(code, response.statusCode.value())
    }

    @Then("the response status should be {string}")
    fun thenVerifyResponseStatus(expectedStatus: String) {
        val body = com.fasterxml.jackson.databind.ObjectMapper().readTree(response.body)
        assertEquals(expectedStatus, body["status"].asText())
    }
}
