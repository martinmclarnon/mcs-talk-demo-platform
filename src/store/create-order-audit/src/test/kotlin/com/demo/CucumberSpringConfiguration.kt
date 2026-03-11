package com.demo

import io.cucumber.spring.CucumberContextConfiguration
import org.springframework.boot.autoconfigure.EnableAutoConfiguration
import org.springframework.boot.autoconfigure.data.mongo.MongoDataAutoConfiguration
import org.springframework.boot.autoconfigure.data.mongo.MongoRepositoriesAutoConfiguration
import org.springframework.boot.autoconfigure.mongo.MongoAutoConfiguration
import org.springframework.boot.test.context.SpringBootTest

@CucumberContextConfiguration
@SpringBootTest
@EnableAutoConfiguration(exclude = [
    MongoAutoConfiguration::class,
    MongoDataAutoConfiguration::class,
    MongoRepositoriesAutoConfiguration::class
])
class CucumberSpringConfiguration
