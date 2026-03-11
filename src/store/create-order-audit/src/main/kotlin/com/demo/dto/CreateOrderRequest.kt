package com.demo.dto

data class CreateOrderRequest(
    val bookId: String,
    val userId: String,
    val quantity: Int,
    val orderDate: String
)
