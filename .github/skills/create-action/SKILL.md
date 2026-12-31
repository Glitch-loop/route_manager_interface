---
name: create-action
description: Create or update a backend action in src/shared/actions using the documented API contract and project DTOs.
---

# Context

Actions perform operations against an API or service. They are grouped by domain
in `src/shared/actions`, for example `productActions.ts` and `userActions.ts`.
Use an existing domain file when possible; otherwise create one named
`<domain>Actions.ts`.

# Process

1. Identify the requested endpoint and operation. If the user does not provide
   the data source, find the backend documentation in
   `.github/copilot-instructions.md`.
2. Read the endpoint documentation, including the HTTP method, path, parameters,
   request body, required and optional fields, authentication, and response. Check
   referenced schemas, not just endpoint summaries. If the contract is unavailable
   or unclear, ask the user rather than guessing.
3. Inspect the existing action file, relevant DTOs, raw response types, mappers,
   and callers. Determine the action's input and output types and compare them
   with the backend contract. Distinguish the creation request schema from the
   response schema; they may contain different fields.
4. Describe the proposed action, its input type and request mapping to the user.
   Identify any server-generated fields the input type would require. Confirm
   whether UI integration is in scope and, for PATCH operations, whether the
   action should support partial updates or send a complete DTO. Stop and ask
   for confirmation before implementation. If the user requests changes, resolve
   any remaining uncertainty before proceeding.
5. For retrieval actions, check
   `src/shared/mappers/rawApiResponseToDTOMapper.ts` for the relevant raw response,
   DTO, and translation. If any are missing, stop and ask how to proceed.
6. Implement the action in the appropriate domain file and update directly
   affected callers and documentation where necessary.
7. When suitable test tooling exists, add focused, durable tests for new
   behavior, including request mapping, relevant edge cases, and error handling.
   Run those tests and an appropriate type-check or other existing project
   checks. Report failures, including unrelated pre-existing errors, without
   claiming that a failed check passed. Do not send real write requests merely
   to test an action unless the user has authorized them.

# Implementation guidelines

- Use `apiClient` from `@/infrastructure/datasources/BackendDatasource` and
  follow existing server action and import conventions.
- Prefer existing DTOs for action inputs when appropriate, and honor an input
  type explicitly requested by the user. Compare DTOs with the corresponding
  backend response schemas and update them and their direct dependencies only
  when the documented contract requires it.
- If a creation input DTO requires server-generated fields that the request
  does not accept, flag this to the user and propose an input type that does not
  require those fields. Honor an explicitly requested input type.
- If an endpoint accepts a body, define a request interface below the imports
  and above the action, unless an existing suitable request type can be reused.
  Map the action input explicitly to the documented request fields rather than
  assuming the input DTO and request body have the same shape.
- When a request field must be derived from a DTO, verify the rule in the backend
  documentation or existing project logic. Ask the user if the rule is unclear,
  including how to handle missing, multiple, or ambiguous values. Do not invent
  defaults or silently choose a value.
- Check the data source's response handling before deciding whether to access
  an envelope or its data. Preserve documented response behavior and surface
  failures explicitly; do not replace errors with success-shaped defaults.
