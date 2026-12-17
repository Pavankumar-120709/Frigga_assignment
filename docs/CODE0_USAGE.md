# Code0 AI Development Experience

This document tracks real development activities performed using the **Code0 VS Code Extension** (`frigga.code0`) during the development and review of **DevTrack**.

> **Note:** Fill in each activity below based on your actual Code0 interactions in VS Code. Do not fabricate prompts, suggestions, or outcomes.

---

## Activity 1: Reviewing MongoDB Schemas and Relationships

- **Development Task:** Review `User`, `Project`, and `Task` Mongoose schemas and indexes.
- **Why the Task Was Required:** Ensure proper `ObjectId` references, password hashing security, and dynamic project progress calculation without data inconsistency.
- **How Code0 Assisted:** _[Describe how you invoked Code0 in VS Code (e.g., inline chat, code review, or explanation).]_
- **What Code0 Suggested or Generated:** _[Summarize Code0's actual output or recommendations.]_
- **What I Independently Checked:** _[Describe what you verified in the Mongoose models, controllers, and MongoDB behavior.]_
- **What Changes I Made After Reviewing the Output:** _[List any edits made to `server/models/` or `server/controllers/`.]_
- **Final Verified Outcome:** _[Record the verified test or runtime result.]_

---

## Activity 2: Improving Express REST API Validation & Error Handling

- **Development Task:** Audit `express-validator` rules and centralized error middleware.
- **Why the Task Was Required:** Prevent invalid MongoDB ObjectIds, malformed dates, and cross-user unauthorized access from causing unhandled errors.
- **How Code0 Assisted:** _[Describe your real Code0 prompt/session.]_
- **What Code0 Suggested or Generated:** _[Summarize Code0's actual suggestions.]_
- **What I Independently Checked:** _[Describe the Supertest edge cases you checked.]_
- **What Changes I Made After Reviewing the Output:** _[List any edits made to `server/validators/` or `server/middleware/`.]_
- **Final Verified Outcome:** _[Record the verified result.]_

---

## Activity 3: Building / Refining Reusable React Components

- **Development Task:** Review or refactor `ProjectModal`, `TaskModal`, or `KanbanBoard` drag-and-drop state handling.
- **Why the Task Was Required:** Ensure clean state synchronization, optimistic UI updates, and graceful rollback on API failure.
- **How Code0 Assisted:** _[Describe your real Code0 interaction.]_
- **What Code0 Suggested or Generated:** _[Summarize Code0's actual output.]_
- **What I Independently Checked:** _[Describe browser testing and React DevTools / console checks.]_
- **What Changes I Made After Reviewing the Output:** _[List any edits made to `client/src/components/` or `client/src/pages/`.]_
- **Final Verified Outcome:** _[Record the verified result.]_

---

## Activity 4: Writing and Reviewing Automated Tests

- **Development Task:** Review or expand Jest/Supertest backend tests and Vitest frontend tests.
- **Why the Task Was Required:** Verify authentication, authorization, CRUD lifecycles, and dashboard calculations automatically.
- **How Code0 Assisted:** _[Describe your real Code0 interaction.]_
- **What Code0 Suggested or Generated:** _[Summarize Code0's actual output.]_
- **What I Independently Checked:** _[Describe running `npm test` and inspecting test coverage/assertions.]_
- **What Changes I Made After Reviewing the Output:** _[List any new or updated test cases.]_
- **Final Verified Outcome:** _[Record the verified test output.]_
