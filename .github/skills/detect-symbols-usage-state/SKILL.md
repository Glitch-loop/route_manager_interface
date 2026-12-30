---
name: detect-symbols-usage-state
description: List unused symbols (functions, interfaces, types, react components) in a scope. 
---

# Input
- Scope: a file or folder to inspect (it can be attached when calling to this skill). Ask if not provided.

# Action
Report only; do not delete symbols.

# Concepts
- **Candidate**: A symbol declared inside the scope.
- **Unused list**: List of candidates with no references found in the project.
- **Used list**: List of candidate with references found in the project.

# Process
1. Find candidates in the scope.
2. Once you get the all the candidates, for each candidate, 
you will look for all the implementations of current candidate 
alongside the application using the tool "find all implementation" from 
Visual Code.
2.1 If you find the current candidate is not being used (even if it is 
imported but not actually being used in the code) then add to 
the unused list, otherwise, it will be in used list.
3. Once you have traversed for each symbol you will display in the chat:
`path and name of the file`
- Unused list; A minimal status, i.e. Imported but not called
- Used list; Where it is being used.

