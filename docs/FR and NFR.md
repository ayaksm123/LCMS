
# Legal Case Management System (LCMS)

---

## 1. Business Problem

The law firm struggles to efficiently manage client information, legal cases, documents, and deadlines due to scattered records and manual processes, leading to errors, delays, and reduced productivity.

## 2. Project Objectives

1. Centralize client, company, case, and property information.
2. Organize and track legal cases, court proceedings, court transfers, and hearings while preserving judicial history.
3. Manage property records and related transactions. *(Later version)*
4. Centralize document storage and document generation. *(Document generation: later version)*
5. Control staff access based on assigned permissions.
6. Provide dashboards to monitor firm activities.
7. Improve searching and filtering of information.
8. Support English and Arabic interfaces and documents.

---

## 3. User Roles

* Principal Attorney (PA / CEO / Owner)
	
	The PA has full control over the system.
* Associate Attorney (Lawyer)
		
	The Associate Attorney can access all clients and companies, and only the cases assigned to them.
* Legal Administrative Assistant (Admin)
				
	The Admin manages administrative information across all modules. Delete records only when permission is granted by the PA.


---

# Functional Requirements

**Version 1 scope:** sections 3.1 to 3.9. Property management, property actions, property documents, and document templates are deferred to a later version (section 3.10). FR-078 is also deferred.

## 3.1 User Management and Access Control


| ID | Functional Requirement |
|---|---|
| FR-001 | The system shall support three roles: Principal Attorney, Associate Attorney, and Legal Administrative Assistant. |
| FR-002 | The system shall grant the PA full read, write, and delete access to all modules. |
| FR-003 | The system shall allow the PA to create staff accounts. |
| FR-004 | The system shall allow the PA to assign a role to each staff account. |
| FR-005 | The system shall allow the PA to assign read-only or read-and-write access to Associate Attorneys. |
| FR-006 | The system shall allow the PA to grant or remove delete permissions for Associate Attorneys and Admins. |
| FR-007 | The system shall display staff accounts with names, roles, access levels, and delete permissions. |
| FR-008 | The system shall allow the PA to edit staff names, roles, and permissions. |
| FR-009 | The system shall allow the PA to delete staff accounts. Deleting an account shall deactivate it: the user can no longer log in, and the records they created keep their history. Cases assigned to a deleted lawyer shall remain in the system with no assigned lawyer. |
| FR-100 | The system shall leave a lawyer's assigned cases with no assigned lawyer when the PA deactivates the lawyer's account or changes the lawyer's role, so the PA can reassign them. Reactivating the account shall not restore the old assignments. |
| FR-010 | The system shall provide the Admin with read-and-write access to all modules. |
| FR-011 | The system shall restrict Associate Attorneys to their assigned cases. |
| FR-012 | The system shall prevent Associate Attorneys from accessing cases that are not assigned to them, and those cases' proceedings, sessions, parties, and documents. All users shall be able to view all clients, companies, shareholders, and their documents. |
| FR-013 | The system shall apply access permissions when users view, add, edit, or delete records. |
| FR-091 | The system shall allow every user to change their own password. |
| FR-092 | The system shall allow the PA to reset the password of a staff account. |
| FR-093 | The system shall allow users with write access to delete case parties, company shareholders, court proceedings, sessions, and documents. These deletions shall not require delete permission. Deleting a proceeding shall also delete its sessions. The initial proceeding shall not be deleted. |

## 3.2 Dashboard


| ID | Functional Requirement |
|---|---|
| FR-014 | The system shall display a summary card for each module the user can access. |
| FR-015 | The system shall allow users to open a module by clicking its summary card. |
| FR-016 | The system shall display hearings scheduled within the next 14 days across the court proceedings of cases assigned to the logged-in lawyer. |
| FR-017 | The system shall group upcoming hearings by day. |
| FR-094 | The system shall display upcoming hearings across all cases to the PA and Admin, and allow them to filter the hearings by lawyer. |
| FR-018 | The system shall display the number of new cases opened during the current year, grouped by case type, for the PA. Each case shall be counted once regardless of the number of proceedings. |
| FR-019 | The system shall display the number of Active cases (FR-042) assigned to each lawyer for the PA. Each case shall be counted once regardless of the number of proceedings. |

## 3.3 Client Management

| ID | Functional Requirement |
|---|---|
| FR-020 | The system shall allow users with write access to create client records. |
| FR-021 | The system shall store client information. |
| FR-022 | The system shall allow users with write access to edit client information. |
| FR-023 | The system shall allow users with write access to manage client files. |
| FR-024 | The system shall allow users to search for clients. |
| FR-025 | The system shall allow lawyers to view all clients. |
| FR-026 | The system shall display the client's related cases according to the user's access permissions. |
| FR-027 | The system shall allow users with delete permission to delete client records. |
| FR-028 | The system shall prevent deletion of a client who is linked to a case, and shall tell the user how many cases are linked. Deleting a client with no linked cases shall also delete the client's documents. Before deleting, the system shall show an alert with the number of records that will be deleted and ask the user to confirm. |

## 3.4 Company Management


| ID | Functional Requirement |
|---|---|
| FR-029 | The system shall allow users with write access to create company records. |
| FR-030 | The system shall store company legal registration information. |
| FR-097 | The system shall allow users with write access to record the company type: (Joint-stock company SAL (شركة مساهمة لبنانية ش.م.ل), Limited liability company SARL (شركة محدودة المسؤولية ش.م.م), General partnership (شركة تضامن), Limited partnership (شركة توصية بسيطة), Partnership limited by shares (شركة توصية بالأسهم), Holding company (شركة قابضة), Offshore company (شركة أوف شور), Sole proprietorship (مؤسسة فردية), Civil company (شركة مدنية), Branch of a foreign company (فرع شركة أجنبية), Other (أخرى).) |
| FR-098 | The system shall allow users with write access to record the company status: (Active (قائمة), Suspended (متوقفة عن العمل), Under liquidation (قيد التصفية), Dissolved (منحلّة), Struck off the register (مشطوبة من السجل التجاري).) |
| FR-031 | The system shall allow users with write access to edit company information. |
| FR-032 | The system shall allow users with write access to add and update company shareholders. |
| FR-033 | The system shall allow users with write access to manage company documents. |
| FR-034 | The system shall allow users to search and filter companies. |
| FR-035 | The system shall allow lawyers to view all companies. |
| FR-036 | The system shall allow users with delete permission to delete company records. Deleting a company shall also delete its shareholders and documents. The system shall prevent deletion of a company that has linked cases, and shall tell the user how many cases are linked. Before deleting, the system shall show an alert with the number of records that will be deleted and ask the user to confirm. |

## 3.5 Case Management


| ID | Functional Requirement |
|---|---|
| FR-037 | The system shall allow users with write access to create a legal case, including its general information and initial court information, through a single case creation form. The user shall not be required to create or save a separate proceeding. |
| FR-038 | The system shall allow users with write access to associate each case with an individual or corporate client. |
| FR-039 | The system shall allow users with write access to record and update the Power of Attorney Number (رقم الوكالة). |
| FR-040 | The system shall allow users with write access to record the case type: (Civil (مدني), Criminal (جزائي), Commercial (تجاري), Sharia (شرعي), Administrative (إداري), Personal Status (أحوال شخصية), Constitutional (دستوري), Customs (جمركي), Financial (مالي), Labor (عمل), Enforcement (تنفيذ), Arbitration (تحكيم), Miscellaneous (مختلف).) |
| FR-041 | The system shall allow users with write access to record and update the case opening date. The system shall set the case closing date automatically to the latest proceeding closing date when the case status becomes Closed (FR-042), and shall clear it when the case is no longer Closed. |
| FR-042 | The system shall derive each case's status from its court proceedings (FR-059): Active if at least one proceeding is active; Paused if no proceeding is active and at least one is paused; Closed if all proceedings are closed. Users shall not edit the case status directly. |
| FR-043 | The system shall allow users with write access to add parties associated with a case. |
| FR-044 | The system shall allow users with write access to specify each party's legal role, such as Plaintiff, Defendant, or Opposing Party (مدعي، مدعى عليه، خصم). |
| FR-045 | The system shall allow only the PA to assign one Associate Attorney to a case. Attorney assignment shall be optional during case creation. A case created by an Associate Attorney shall be automatically assigned to that attorney. |
| FR-046 | The system shall allow only the PA to reassign a case to another Associate Attorney. |
| FR-047 | The system shall allow lawyers to view their assigned cases. |
| FR-048 | The system shall allow lawyers with write access to update their assigned cases. |
| FR-049 | The system shall allow users to search and filter cases within the scope of their access permissions, including by official case number, court, and court level of current and previous proceedings. |
| FR-050 | The system shall allow users with delete permission to delete a case. Deleting a case shall also delete its proceedings, sessions, parties, and documents. Before deleting, the system shall show an alert with the number of records that will be deleted and ask the user to confirm. |

### Case Proceedings and Court Transfers (مراحل التقاضي)

| ID | Functional Requirement |
|---|---|
| FR-051 | The system shall support multiple court proceedings (مراحل التقاضي) associated with a single legal case. |
| FR-052 | The system shall automatically create exactly one initial court proceeding upon successful creation of a new legal case, using the court information entered in the case creation form. Every successfully created case shall have an initial proceeding. |
| FR-053 | The system shall save the case and its initial proceeding as a single atomic operation. If either record fails to be saved, neither record shall be saved. |
| FR-054 | The system shall allow users with write access to record and update the official case number for each court proceeding. The number may be left blank until assigned by the court. |
| FR-055 | The system shall allow users with write access to record and update the court level for each proceeding: Court of First Instance (بداية), Court of Appeal (استئناف), Court of Cassation (تمييز), State Council (مجلس شورى الدولة). |
| FR-056 | The system shall allow users with write access to record the court handling each proceeding. |
| FR-095 | The system shall allow the PA and Admin to add and edit courts and districts. |
| FR-057 | The system shall allow users with write access to record and update the judge name and judge room for each proceeding. |
| FR-058 | The system shall allow users with write access to record and update the opening date, closing date, and status of each court proceeding. The status shall be one of: New, In Progress, Pending, Frozen, Closed, or Resolved. The closing date shall be required when the status is Closed or Resolved, and shall not precede the opening date. |
| FR-059 | The system shall treat New, In Progress, and Pending proceedings as active; Frozen proceedings as paused; and Closed and Resolved proceedings as closed. |
| FR-060 | The system shall allow users with write access to record and update the outcome and remarks of each court proceeding. |
| FR-061 | The system shall allow users with write access to add subsequent court proceedings through the Case Proceedings section of an existing case when a court transition occurs, without creating a duplicate case record. |
| FR-062 | The system shall order the court proceedings of each case by their opening date. The initial proceeding shall come first, and its transition type shall be Initial Filing. No other proceeding shall use the Initial Filing transition type. |
| FR-063 | The system shall allow users with write access to record the transition type (such as initial filing, court transfer, appeal, cassation, remand, or other) and an optional transition reason for each proceeding. |
| FR-064 | The system shall allow users with write access to transfer or advance a case to another court, including a court of the same degree or a previously visited court, by creating a new proceeding instead of overwriting the previous proceeding. |
| FR-065 | The system shall allow users with write access to update the status and closing date of the case's open proceeding as part of a court transition. Only the open proceeding can be closed this way. The case status shall then update automatically according to FR-042. |
| FR-096 | The system shall allow at most one open court proceeding per case. A proceeding is open unless its status is Closed or Resolved. A new open proceeding shall be added only after the open one is closed, or in the same step that closes it. A closed proceeding shall not be reopened while another proceeding of the case is open. |
| FR-066 | The system shall preserve the court information, official case numbers, judges, dates, outcomes, and sessions of previous proceedings when a new proceeding is created. |
| FR-067 | The system shall retain the existing client or company, assigned lawyer, power of attorney information, case parties, and case documents when a new proceeding is created, unless separately updated by an authorized user. |
| FR-068 | The system shall display the chronological history of court proceedings for each case, identify its active proceedings, and allow authorized users to view the details and sessions of each proceeding. |
| FR-069 | The system shall apply existing case-level access permissions to all associated proceedings and sessions. |
| FR-070 | The system shall record the user and timestamp when a court proceeding is created or updated. |

## 3.6 Hearings and Sessions


| ID | Functional Requirement |
|---|---|
| FR-071 | The system shall allow users with write access to add hearing dates associated with a specific court proceeding of a case. |
| FR-072 | The system shall allow users with write access to record a summary for each court session associated with its court proceeding. |
| FR-073 | The system shall allow lawyers to view upcoming hearings across the court proceedings of their assigned cases. |
| FR-074 | The system shall allow authorized users to view all case sessions in one place and filter them by court proceeding. |

## 3.7 Document Management


| ID | Functional Requirement |
|---|---|
| FR-075 | The system shall allow users with write access to upload documents related to clients. |
| FR-076 | The system shall allow users with write access to upload documents related to companies. |
| FR-077 | The system shall allow users with write access to upload documents directly to a legal case. All case-related documents shall remain associated with the case rather than individual proceedings and shall be accessible in one centralized case document list, subject to existing access permissions. |
| FR-078 | The system shall allow users with write access to upload documents related to other entities. *(Later version)* |
| FR-099 | The system shall allow users with write access to record a category for each document: (Power of attorney (وكالة), Contract (عقد), Identity document (مستند هوية), Company records (مستندات الشركة), Pleading or memo (لائحة أو مذكرة), Judgment or decision (حكم أو قرار), Evidence (مستند إثبات), Court notification (تبليغ), Correspondence (مراسلة), Financial document (مستند مالي), Other (أخرى).) |
| FR-079 | The system shall allow users to download documents they are authorized to access. |
| FR-080 | The system shall allow read-only users to download documents they are authorized to access. |

## 3.8 Search and Filtering


| ID | Functional Requirement |
|---|---|
| FR-081 | The system shall provide one general search box within each module. |
| FR-082 | The system shall search across all visible columns in the module's list. |
| FR-083 | The system shall allow users to filter records using advanced search criteria. |
| FR-084 | The system shall display only records the logged-in user is authorized to access in search and filter results. |

## 3.9 Language Management

| ID | Functional Requirement |
|---|---|
| FR-085 | The system shall provide English and Arabic interfaces. |
| FR-086 | The system shall allow users to switch between English and Arabic. |
| FR-087 | The system shall display the English interface from left to right (LTR). |
| FR-088 | The system shall display the Arabic interface from right to left (RTL). |
| FR-089 | The system shall display menus, labels, buttons, and system messages in the selected language. |
| FR-090 | The system shall allow users to enter, store, and display English and Arabic text. |

## 3.10 Deferred to a Later Version

These requirements are out of scope for version 1. They keep their own IDs (FUT-xx) so they can be numbered into the FR list when they are scheduled.

### Real Estate / Property Management

| ID | Functional Requirement |
|---|---|
| FUT-01 | The system shall allow users with write access to create property records. |
| FUT-02 | The system shall allow users with write access to record property shareholders. |
| FUT-03 | The system shall allow users with write access to record the property type: (Residential (سكني), Commercial (تجاري), Industrial (صناعي), Land (أرض), Agricultural (زراعي), Miscellaneous (مختلف). |
| FUT-04 | The system shall allow users with write access to record the property's legal status: (Clear Title (سليم), Under Dispute (محل نزاع), Pending Subdivision (قيد الإفراز), Pending Consolidation (قيد الضم), Under Follow-up (قيد المتابعة). |
| FUT-05 | The system shall allow users with write access to record the property's location and governorate. |
| FUT-06 | The system shall allow users with write access to record the Property Number (رقم العقار) and the Title Deed Number (رقم السند). |
| FUT-07 | The system shall allow users with write access to record real rights (الحقوق العينية) on a property. |
| FUT-08 | The system shall allow users with write access to upload documents related to properties. |

### Property Actions and Transactions

| ID | Functional Requirement |
|---|---|
| FUT-09 | The system shall allow users with write access to create property actions linked to a property. |
| FUT-10 | The system shall allow users with write access to record the action type, such as registration, transfer, sale, mortgage, or separation (إفراز). |
| FUT-11 | The system shall allow users with write access to record and update the status of each property action. |
| FUT-12 | The system shall allow users with write access to record the person responsible for each property action. |
| FUT-13 | The system shall allow users with write access to record financial information for each property action. |
| FUT-14 | The system shall display a list of all property actions to the PA. |
| FUT-15 | The system shall allow lawyers to view property actions related to each property. |

### Template Management

| ID | Functional Requirement |
|---|---|
| FUT-16 | The system shall allow users with template creation permission to create predefined document templates. |
| FUT-17 | The system shall allow users with template editing permission to edit predefined document templates. |
| FUT-18 | The system shall allow users to generate documents from predefined templates using stored information. |
| FUT-19 | The system shall manage document template permissions separately from general write permissions. |
| FUT-20 | The system shall allow only the PA to assign and change document template permissions. |

### Bilingual Document Generation

| ID | Functional Requirement |
|---|---|
| FUT-21 | The system shall allow authorized users to create legal document templates in English and Arabic. |
| FUT-22 | The system shall allow authorized users to edit English and Arabic document templates. |
| FUT-23 | The system shall allow users to select English or Arabic when generating legal documents. |
| FUT-24 | The system shall fill document templates with stored client, company, case, or property information. When court-specific information is required, the system shall use the selected court proceeding of the case. |
| FUT-25 | The system shall support right-to-left formatting in Arabic documents and left-to-right formatting in English documents. |

---

# Non-Functional Requirements

---

## 1. Performance

| ID | Non-Functional Requirement |
|---|---|
| NFR-001 | The system shall retrieve client, case, and company records in less than 3 seconds. |
| NFR-002 | The system shall support efficient uploading and downloading of documents. |

## 2. Security and Confidentiality

| ID | Non-Functional Requirement |
|---|---|
| NFR-003 | The system shall protect confidential client information, legal cases, and documents from unauthorized access. |
| NFR-004 | The system shall require user authentication before granting access. |
| NFR-005 | The system shall enforce role-based access control (RBAC). |
| NFR-006 | The system shall encrypt data transmitted between users and the system using HTTPS. |
| NFR-007 | The system shall securely store sensitive information and uploaded documents. |
| NFR-008 | The system shall automatically expire inactive user sessions after 15 minutes. |
| NFR-009 | The system shall protect against common security threats, including unauthorized access and malicious file uploads. |
| NFR-020 | The system shall end all open sessions of a user at once when the PA deactivates or deletes the account, changes its role or permissions, or resets its password. |
| NFR-021 | The system shall lock login for a username for 15 minutes after 5 wrong passwords in a row. Unknown usernames shall be locked the same way, so the lock does not reveal which usernames exist. |

## 3. Network and Access Restrictions

| ID | Non-Functional Requirement |
|---|---|
| NFR-010 | The system shall only be accessible through the law firm's authorized office Wi-Fi network or an approved VPN connection. |
| NFR-011 | The system shall block access from unauthorized external networks. |
| NFR-012 | The system shall enforce network restrictions independently of user login credentials. |

## 4. Data Protection and Reliability

| ID | Non-Functional Requirement |
|---|---|
| NFR-013 | The system shall support secure backups of the database and uploaded documents. |

## 5. Usability

| ID | Non-Functional Requirement |
|---|---|
| NFR-014 | The system shall provide a simple and user-friendly interface. |
| NFR-015 | The system shall support Arabic and English. |


## 6. Scalability and SaaS Readiness

| ID | Non-Functional Requirement |
|---|---|
| NFR-016 | The system shall be designed to support future expansion into a Software as a Service (SaaS) platform. |
| NFR-017 | The system shall support adding multiple law firms in the future without major changes to the system architecture. |
| NFR-018 | The system shall ensure that each law firm's data, users, cases, and documents remain isolated from other law firms. |
| NFR-019 | The system shall support increasing numbers of users, cases, and documents without significant performance degradation. |
