# Durak Online - Application Documentation

This document outlines the structure and key aspects of the Durak Online application.

## API Integration and OpenAPI Contract Compliance

This project adheres to the OpenAPI contract for all interactions with backend services. API requests and responses are managed to ensure consistency and maintainability.

### API Service Layer

The primary interaction point for API calls is located within the `src/shared/api/` directory. This includes modules for various services (e.g., `gameService.ts`, `profileService.ts`, `chatService.ts`). These services are responsible for:

*   Constructing API requests based on the OpenAPI specification.
*   Handling data serialization and deserialization.
*   Implementing robust error handling for API communication failures.
*   Ensuring type safety through generated types or manual implementation aligned with the contract.

### Data Validation

Input data for API requests is validated against the schemas defined in the OpenAPI contract. This helps prevent invalid data from being sent to the backend and ensures that the application maintains data integrity.

#### Contract Compliance in Testing

Integration tests verify adherence to the OpenAPI contract by:

1.  **Inspecting API responses:** Utilizing Playwright's network interception capabilities (e.g., `page.on('response', ...)`) to capture responses from API calls made through services like `profileService.ts`.
2.  **Validating response data against schemas:** Asserting that the structure and types of the received data conform to the definitions in `src/shared/api/schema.ts`.
3.  **Verifying request payloads:** Ensuring that data sent in API requests aligns with the expected request schemas.

### Error Handling

API errors are caught and handled gracefully to provide informative feedback to the user and to log issues for debugging. This includes network errors, server-side errors, and validation errors.