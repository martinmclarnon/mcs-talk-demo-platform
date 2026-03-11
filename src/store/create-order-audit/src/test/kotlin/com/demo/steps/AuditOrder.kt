package com.demo.steps

import com.demo.dto.CreateOrderRequest
import com.demo.service.CreateOrderConsumerServiceImpl
import com.demo.service.DocumentDBService
import io.cucumber.java.en.Given
import io.cucumber.java.en.Then
import io.cucumber.java.en.When
import org.mockito.kotlin.any
import org.mockito.kotlin.eq
import org.mockito.kotlin.verify
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.mock.mockito.MockBean
import org.springframework.kafka.support.Acknowledgment

class AuditOrder {

    @MockBean
    lateinit var documentDBService: DocumentDBService

    @MockBean
    lateinit var ack: Acknowledgment

    @Autowired
    lateinit var createOrderConsumerService: CreateOrderConsumerServiceImpl

    private lateinit var createOrderRequest: CreateOrderRequest

    @Given("a valid order message with bookId {string}, userId {string}, quantity {string}, and orderDate {string}")
    fun givenAValidOrderMessage(bookId: String, userId: String, quantity: String, orderDate: String) {
        createOrderRequest = CreateOrderRequest(bookId, userId, quantity.toInt(), orderDate)
    }

    @When("the message is consumed")
    fun whenTheMessageIsConsumed() {
        createOrderConsumerService.createOrderListener(createOrderRequest, ack)
    }

    @Then("the document is saved in the audit repository with bookId {string}, userId {string}, quantity {string}, and orderDate {string}")
    fun thenTheDocumentIsSaved(bookId: String, userId: String, quantity: String, orderDate: String) {
        val expected = CreateOrderRequest(bookId, userId, quantity.toInt(), orderDate)
        verify(documentDBService).insertDocument(any(), eq(expected))
    }
}
