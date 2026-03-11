package com.demo.steps

import com.demo.dto.CreateOrderRequest
import com.demo.dto.WebResponse
import com.demo.service.CreateOrderProducerService
import io.cucumber.java.en.Given
import io.cucumber.java.en.Then
import io.cucumber.java.en.When
import org.junit.jupiter.api.Assertions.assertEquals
import org.mockito.kotlin.any
import org.mockito.kotlin.whenever
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.mock.mockito.MockBean
import org.springframework.boot.test.web.client.TestRestTemplate
import org.springframework.http.HttpEntity
import org.springframework.http.HttpHeaders
import org.springframework.http.MediaType
import org.springframework.http.ResponseEntity

class CreateOrder {

    @MockBean
    lateinit var createOrderProducerService: CreateOrderProducerService

    @Autowired
    lateinit var restTemplate: TestRestTemplate

    private lateinit var response: ResponseEntity<String>

    @Given("a valid order payload")
    fun givenValidOrderPayload() {
        whenever(createOrderProducerService.sendCreateOrderEvent(any()))
            .thenReturn(WebResponse(orderId = "O-123", status = "SUCCESS"))
    }

    @When("the client sends a POST request to create the order")
    fun whenARequestIsMade() {
        val payload = CreateOrderRequest(
            bookId = "1",
            userId = "123",
            quantity = 1,
            orderDate = "2015-12-11"
        )
        val headers = HttpHeaders().apply { contentType = MediaType.APPLICATION_JSON }
        response = restTemplate.postForEntity(
            "/v1/x1wwg6t2hdc5ukvejdf5",
            HttpEntity(payload, headers),
            String::class.java
        )
    }

    @Then("the response code should be {int}")
    fun verifyResponseCode(code: Int) {
        assertEquals(code, response.statusCode.value())
    }

    @Then("the response status should be {string}")
    fun verifyResponseStatus(status: String) {
        assertEquals("OK", response.statusCode.reasonPhrase)
    }
}
