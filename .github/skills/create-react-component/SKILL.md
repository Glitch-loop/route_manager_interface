---
name: create-react-component
description: Step-by-step of how to create a react component for the project.
---


# Input
- Image of how the component must look.
- Description of the component.


# Process
1. Understood what the component is for. 
2. Make a description about the components. And ask for validation to the developer.
3. Stop execution and ask if your thoughts are aligned with the design.
3.1 If the user answer affirmatively continue, otherwise ask questions about the component
to get a better idea of the component.
4. Stop execution and ask to the user if this is going to be a `shared component` or a `feature component`.
4.1 If the user selects `shared component` then you will create a folder with the name of the component in `src/shared/components` otherwise if the user asks for a `feature component` then Stop execution. And asks the user to _which feature the component belongs?_. Once the user has provided the component you will create a folder with the name of the component in the respective path (depending the component) `src/app/<feature>/components`.
4. Create a `type` for component props. This will remain in the component file.
5. Start to develop the component.


# Guidelines:
- If it's needed to create a `interface`, `type`, `enum`, etc. You'll have to create the 
folder if it doens't exist and inside of the folder that is intended for the type of the 
artifact you have to place the artifact inside of it.
Example:

I need to create an interface called `UserInterface` and I'm developing a feature 
component called `UserCard` that belongs to the feature `analytics`. So I need to place this interface in the following path: `src/app/analytics/components/UserCard/interfaces/UserInterface`.

- You can create the component from scratch or you can use `Material UI` for using pre-created components.

- If styling is needed, use `tailwind`.