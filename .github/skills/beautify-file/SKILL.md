---
name: beautify-file
description: Guarantee the file follows the conventions of the project and organize imports.
---

# Concepts
**imports** Refers to the symbols that are imported in a file. These imports might be components, interfaces, constants, enums, etc.
**declaration** Refers to the structure for declaring someting in Typscript an interface, a 
varaibale, a constant.
**definitions** Refers to the symbol that actually has a value; It was used a declaration for 
defining a variables or object.

# Constraints of the skill
- Limit you modifications to the file the user asked you for beutify.
- Consider `copilot-instructions.md` at moment of making any modification.

# Inputs
- The file to beautify.


# Processes.
## Beauty process for imports.
1. Identify the imports of the file.
2. Clean imports that are not being used (if the import is used in a _commented code_ then report it otherwise remove that import).
3.1 Organize the imports that actually are being use following this list:
  - Critial imports
  - Libraries
  - Constants
  - Interfaces
  - Dtos
  - Types
  - Guards
  - Actions
  - Hooks
  - UI components
  - Utils
If there is a category that is not listed, follow the following path:
core concepts/business rules/constants -> logic -> UI components -> utils.
You will place a comment i.e. `//Librarires` and then the imports.
3.2 Once all the imports are in the respective place then organize from shorter name lenght
to longer one.


## Beauty process for definitions.
1. Identify all of the following definitions:
- constans
- useStates
- useRefs
- custom hooks
- handlers
- useEffects
2. Organize them in the following order:
- constants
- useStates
- useRefs
- custom hooks
- useEffects
- handlers
You will place a comment i.e. `//constants` and then the definitions.
For `handlers` group the handlers by functionality, first you will place the general 
comment indicating handlers  `// -- hanlders --`, and then what is about `// -- hanlders about map --`.


## About types, interfaces and styles declarations.
1. Find all the types, interfaces and styles.
2. Depending on what you find, you'll create a special file in the same folder 
for the type of the symbol and you will place the declaration in that file.
For example:
You find a type and an interfaces, then you will create 2 files; one called 
types and another interfaces in the same folder of the file that is being edited.
Then you will place the declaration in the respective place.
3. Change the declatarion for the imported declaration from the files using 
the convention at copilot-instructions.md.
