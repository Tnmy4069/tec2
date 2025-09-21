# **TEC Portal – Final System Design (Polished)**

---

## **1\. User Roles**

* **Super Admin ✅**

  * Manages Admin & Evaluator accounts (add, remove, reset passwords)  
  * Views **full audit logs** of all actions (team updates, submissions, evaluations, result publishing)

* **Admin**

  * Manages teams, tasks, announcements, phases  
  * Approves & publishes evaluator results  
  * Controls leaderboard visibility and custom message

* **Evaluator**

  * Reviews task submissions  
  * Adds remarks & points (Draft/Publish state ✅)  
  * Cannot publish results directly (Admin final approval required)

* **Leader**

  * Registers team  
  * Manages team profile & invites members  
  * Submits tasks

* **Member**

  * Joins via team code/link  
  * Views tasks, submits deliverables

---

## 

## **2\. Registration & Login Flow**

### **Leader Registration**

Fields:

* E-Cell / Team Name  
* Leader Name  
* Leader Phone  
* Leader Email  
* Institute Name  
* City  
* Year  
* Branch  
* E-Cell Instagram Link  
* E-Cell LinkedIn Link  
* Password (save in raw text)

Flow:

1. Leader registers → system validates → generates **unique 5-digit Team Code** (starting sequentially from `12300`, checked for collision) \+ Join Link

2. Leader shares code/link with team members

---

### **Member Registration (Simplified )**

1. Enter **Team Code / Join Link** → pre-fill team details

2. Fill Name, Phone, Email, Year, Branch, Password

3. Join team → redirected to dashboard

---

## 

## **3\. User Dashboard (Leader \+ Member)**

### **homepage**

* Show **Current Phase Tasks** with status (Not Submitted, Submitted, Evaluated Pending, Published)

* Show **Leaderboard (if enabled)** directly on home

  * Filter by phase  
  * Tie-break alphabetically  
  * Show rank trend (↑/↓ arrow)

---

### **Unified Profile Section**

* **Team Info:** E-Cell name, institute, links, logo, faculty details, members list, team strength (“5 members joined”) ✅  
  * Editable only by Leader

* **My Profile:** name, email, phone, year, branch, password  
  * Editable by user

---

### **Tasks Section (Phase-Based ✅)**

* Show Phases with **Start/End Dates**   
* Upcoming phases are clickable → show **Coming Soon banner ✅**

* Each phase shows:

  * Task list (card style)  
    * On card show Task name, deadline and status  
  * Progress bar (“2/4 tasks submitted”) ✅  
  * Submission deadlines  
  * Attachments

---

### **Submissions**

* File name, uploader name, timestamp  
* Status flow:  
   **Not Submitted → Submitted → Evaluated (Pending Publish) → Published**

* Remarks & points visible **only after admin publishes results**

**Announcements**

* Admin posts announcements  
* Admin can also Post Role wise Announcements visible to (rest admins/ evaluator/ leader/member) \[checkbox selection\]  
* Option for users to reply privately (visible only to admin)  
* Sorted by date

---

### **Community Forum**

* A Chat only For Evaluator accessible to Admin and all evaluators only)  
* Direct chat with Admins  
* Team chat  
* Global forum (threaded) with:

  * **Moderation tools for Admins ✅** (delete message, block users)  
  * **Emoji reactions / upvotes ✅**

---

### **Support Section**

* Raise ticket/query with priority (Low/Medium/High)  
* Track status (Open, In Progress, Resolved)  
* Notifications for admin replies

---

## 

## **4\. Admin Dashboard**

* **Admin Dashboard homepage : Show Counts** (Total Teams, Total Participants, Total Evaluators, Total Admin, Phase wise Submissions counts)

  More stats and stuff

  Under that big cards button of following things 

* **Teams & Members:** Full CRUD

* **Announcements**: Post/Edit/Delete

* **Tasks Management:**

  * Create Phases   
  * Create tasks under **Phases** (Phase 1 Task 1, Task 2… Phase 2…)   
  * Assign tasks to all teams

* **Evaluation Management:**

  * View all submissions   
  * Can Evaluate them directly  
  * Approve or edit evaluator’s remarks/points  
  * **Bulk Publish Results**  – show all approved evaluations at once (toggle ON/OFF Task wise)

* **Leaderboard Control:**

  * Toggle Leaderboard visibility ✅

  * If turning OFF, ask admin for a custom message (e.g. *“Leaderboard will be visible after Phase 1 is complete”*)

  * Show that message to users in place of leaderboard

* **Support Management:** View/respond/close tickets

* **Evaluator Assignment:** Assign evaluators per phase or per task with Bulk assign option also  
* 

---

## 

## **5\. Evaluator Dashboard**

* **Task Review Panel:**

  * Filter by team, phase, task  
  * Save evaluations as **Draft ✅**

* **Evaluate Submission:**

  * Open file  
  * Files will be PDF file so open in IFRAME  
  * Add remark, assign points  
  * Save as draft OR mark ready for admin approval

---

## **6\. Super Admin Dashboard ✅**

* Manage Admin and Evaluator accounts (create, disable, reset password)

* View **Audit Logs:**

  * Team profile edits  
  * Member joins/leaves  
  * Task submissions  
  * Evaluator reviews  
  * Admin approvals & leaderboard changes
