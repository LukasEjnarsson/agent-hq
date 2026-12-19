# ASP.NET Core Web API

## Struktur

```
src/
  Api/              # endpoints/controllers, Program.cs, DI-registrering, middleware
  Application/      # use cases, DTO:er, validering, interfaces
  Domain/           # entiteter, värdeobjekt, domänregler (inga beroenden utåt)
  Infrastructure/   # EF Core, externa tjänster, implementationer av interfaces
tests/
  Api.Tests/  Application.Tests/
```

För små projekt räcker ett API-projekt med feature-mappar (`Features/Products/...`). Följ det projektet redan har.

## C#

- Senaste C#/.NET som projektet använder. `Nullable` enable, `ImplicitUsings` enable.
- File-scoped namespaces. `record` för DTO:er och värdeobjekt.
- `async`/`await` hela vägen. Ta emot och skicka vidare `CancellationToken`. Ingen `.Result` eller `.Wait()`.
- Namn: `PascalCase` för typer och medlemmar, `_camelCase` för privata fält, `Async`-suffix på asynkrona metoder.
- Primary constructors för DI när det är läsbart.

## API-design

- Minimal APIs eller controllers, men konsekvent inom projektet. Gruppera endpoints per feature (`MapGroup("/api/products")`).
- Exponera aldrig EF-entiteter direkt: mappa till response-DTO:er.
- Validering med FluentValidation eller DataAnnotations vid gränsen.
- Fel som `ProblemDetails` (RFC 7807) via global exception handler. Inga stacktraces i produktion.
- Rätt statuskoder: 201 med `Location` vid skapande, 204 vid tomt svar, 404, 409 och 422 där det passar.
- Paginering på listor (`?page=&pageSize=`, maxgräns).
- OpenAPI/Swagger påslaget i dev.

## Data

- EF Core med migrationer. `AsNoTracking()` för läsfrågor. Undvik N+1: använd `Include` eller projektion med `Select`.
- Pengar som `decimal`. Tider som `DateTimeOffset`, lagrade i UTC.
- Transaktioner runt operationer som ändrar flera aggregat.

## Säkerhet

- Authorization på alla endpoints som inte uttryckligen är publika (`RequireAuthorization()` som default-policy).
- CORS bara för kända origins. Hemligheter i user-secrets lokalt och Key Vault/App Settings i Azure.
- Rate limiting på publika endpoints, särskilt login och checkout.

## Tester

- xUnit. `WebApplicationFactory` för integrationstester av endpoints. Testcontainers eller SQLite in-memory för databasen.
- Arrange/Act/Assert. Ett beteende per test. Namn: `Method_Scenario_ExpectedResult`.

## Loggning

- `ILogger<T>` med strukturerad loggning (`logger.LogInformation("Order {OrderId} created", id)`). Logga aldrig personuppgifter eller hemligheter.
