package com.demo.controller

import com.demo.dto.CreateOrderRequest
import com.demo.service.CreateOrderProducerService
import org.slf4j.LoggerFactory
import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*

@RequestMapping("/v1/x1wwg6t2hdc5ukvejdf5")
@RestController
class OrderController(
    private val createOrderProducerService: CreateOrderProducerService
) {

    @PostMapping
    fun createOrder(@RequestBody createOrderRequest: CreateOrderRequest): ResponseEntity<*> {
        log.info("{}", createOrderRequest)
        createOrderProducerService.sendCreateOrderEvent(createOrderRequest)
        return ResponseEntity<Any>(HttpStatus.OK)
    }

    companion object {
        private val log = LoggerFactory.getLogger(OrderController::class.java)
    }
}
