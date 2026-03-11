# Demo e-commerce Platform

This project demonstrates a simple bookstore using Kotlin, Spring Boot, and JPA.

## Table of Contents
- [Getting Started](#getting-started)
- [Requirements](#requirements)
- [API Overview](#api-overview)
- [Tiltfile Setup](#to-use-the-tiltfile)
- [Testing](#testing)
- [License](#license)

## Getting Started

At the current state of development the "team" have developed
- a web frontend,
- two PostgreSQL databases,
- one Mongo database,
- two query backend-for-frontend (bff) services,
  - one with a response of a book inventory list,
  - one with a response of blog entries that could be used by a feed,
- a "Create-Order-Command" service that will produce a message onto a topic, "Create-Order" in a Kafka message queue,
- a "Command-Event-Action-Audit" service that will listen to the "Create-Order" topic and write these messages to a Mongo database.

### Requirements

- Java 17 or later
- Kotlin 1.9.25 or later
- Spring Boot 3.3.4
- Maven Central for dependency management

### Installing Dependencies

The required dependencies are listed in the `build.gradle.kts` files and include some of the following key libraries:

- Spring Boot Starter Data JPA
- Spring Boot Starter Web
- Jackson Module Kotlin
- Cucumber for BDD testing
- JUnit for unit testing
- Mockito for mocking in tests

You can build individual projects and install dependencies with:

```bash
./gradlew build
```

### API Overview

**GET /v1/blogs** *(planned — see ADR-0002 for current dev path)*

Returns a paginated list of blogs.

Parameters:
- `size` (optional): Number of blog entries to return (default is 10).
- `page` (optional): Page number to return (default is 0).

Response:
```json
{
  "code": 200,
  "status": "OK",
  "data": [
    {
      "id": "a1b2c3d4-...",
      "post": "Sample blog post content"
    }
  ]
}
```

**GET /v1/books** *(planned — see ADR-0002 for current dev path)*

Returns a paginated list of books.

Parameters:
- `size` (optional): Number of books to return (default is 10).
- `page` (optional): Page number to return (default is 0).

Response:
```json
{
  "code": 200,
  "status": "OK",
  "data": [
    {
      "id": "a1b2c3d4-...",
      "title": "The Great Gatsby",
      "isbn": "978-0-7432-7356-5",
      "author": "F. Scott Fitzgerald",
      "publisher": "Scribner",
      "publishedDate": "1925-04-10",
      "numberOfPages": 180,
      "languageWrittenIn": "English",
      "review": "A classic of American literature."
    }
  ]
}
```

**POST /v1/orders** *(planned — see ADR-0002 for current dev path)*

Accepts an order request payload. The payload is published to a Kafka topic and the create-order-audit service writes it to MongoDB.

Request:
```json
{
  "bookId": "a1b2c3d4-e5f6-...",
  "userId": "b2c3d4e5-f6a7-...",
  "quantity": 2,
  "orderDate": "2024-10-22"
}
```

### Tiltfile Setup

To run a local Kubernetes cluster in Docker:

**macOS:**
```bash
brew install kind
brew install tilt
```

**Windows (Chocolatey):**
```powershell
choco install kind
choco install tilt
```

**Linux / manual install:**
- kind: https://kind.sigs.k8s.io/docs/user/quick-start/#installation
- Tilt: https://docs.tilt.dev/install.html

#### Local CI/CD

```bash
kind create cluster --name mcs-talk-demo-platform
```

At the root of the Tiltfile. The `--stream` argument outputs logs:
```bash
tilt up --stream
```

To view the Tilt dashboard:
```
http://localhost:10350
```

### Testing

The projects are configured for behaviour-driven development (BDD) using Cucumber and unit testing with JUnit. Mocking is handled by Mockito.

#### Running Unit Tests
```bash
./gradlew test
```

#### Running BDD Tests
```bash
./gradlew execute-bdd-tests
```
This will run all feature files located in `src/test/resources/features`.

Tilt will manage the tests being run via the Dockerfiles.

### License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
