---
name: generate-report
description: Skill for generating a report. This skill provides the setp-by-step for retrieving the information from the backend and how to create the report with order. 
---

# Context
This project considers as report a generated document that represent the data in some 
way that give information to the reader.

This is agnostic to any extension; .pdf, .xlsx, .xml, .csv.

# Input
- Name of the report (pay attention it may have a static name or it may contain dynamic 
names such as; dates, subjetc names, ids, etc).
- Design of the report; User will pass an image detaling you how the report must be 
generated and what must contain.
- Feature where the report will belong.
- Extension of the file.
- Data:
 - User might provide the `data` to use directly.
 - User might provide the params to let you get information from `actions`.

# Process
1. Check the provided information. Understand what the user wants to present in the 
report and what is the intention (main idea) of the report.
2. Understand the `design` the user provides you; `Look the corners`; does the corner have
to show information (`pagination`, `date`, `names`)? Look the header and the footer of 
the page; Identify what is the data; Do you identify the `information that must show` the 
report and where it comes from? Look how the `information must be presented`; Is it a 
table? Is it a logbook? Is it just a bunch of information? Do you know from where you 
will get the data for generating the report? Be sure if you know where will get the data for generating the report; will the data be provided by an `state`? or Will you have to 
`fetch` from some action? Did the user provide the `extension` of the report?
3. If you don't get the idea about the report, stop execution and ask your questions. Be 
sure you have grasped the main idea, understanding what the report must show and if the 
desing communicates the information clearly and effectively. Be sure where will you 
locate the report and its artifacts. Once you don't have any doubts about the report pass 
to the next step.
4. Before you implement something present the main design be sure of presenting the 
following information:
  - Main idea of the report.
  - Describe the general ideas of the design (detaling the desing of how the informaiton 
  must be displayed).
  - Composition of the name of the report (if it has a static name or if it has dynamic 
  values) .
  - Data source of the report:
    - If the data is already provided, the `state(s)` where the data resides.
    - If you will retrieve the information, then the `states` where the `parameters` 
    resides and the specific `actions` that you will request for retrieving the 
    information.
  - Detail the information that will located at the header, footer and corners.
  - Extension of the report (`.pdf`, `.xml`, `.csv`, etc).
  - Page orientation.
If the user denies the summarize, the stop and review the information (`step 1`).
4. In the `feature` where will belong the report, if doesn't exist create a folder called 
`reports`; `src/app/<name_of_feature>/reports`.
5. Insde `src/app/<name_of_feature>/reports`, create a folder with the name of the 
report. If the report conatins `dynamic values` such as `names`, `dates`, `ids`, etc. 
Keep name the folder with the abstract idea, in the end of the report place the suffix 
`report`. 
6. Inside the folder you have created early (`src/app/<name_of_feature>/reports/<report_ name>`) create the new report.
  - If you need to create specific `utils`, `interfaces`, `types`, etc. for the reports 
  get done place these ones in their respective files inside the folder you hace created 
  earlier.
  - If you need to retrieve information from actions, you can find them at `src/app/shared/actions`.
  - When you will pass the information to the report be sure it is the `extension` that the user wanted.

If you need more information about the project consult: `copilot-instructions.md` at `.github`.
 