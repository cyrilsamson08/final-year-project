# Admin Bootstrap Procedure — IVD-APS Platform

This document outlines the secure manual bootstrap procedure for designating the initial **ADMIN** account for the IVD-APS platform.

---

### Why Manual Bootstrap?
To prevent unauthorized privilege escalation, standard public registration only assigns the `RESEARCHER` role. The `ADMIN` role cannot be selected through client-side forms and is protected by Firestore Security Rules.

---

### Step-by-Step Procedure to Create the First Admin

1. **Register a Platform Specialist Account**:
   - Navigate to `/register` in the browser.
   - Fill in your details (e.g., Name: `System Administrator`, Email: `admin@ivd-aps.rnd.org`).
   - Choose a secure password (minimum 6 characters) and submit.
   - The user will automatically be assigned the `RESEARCHER` role and status `ACTIVE`.

2. **Open the Firebase Console**:
   - Go to [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Select the project **`ivd-aps-platform`**.

3. **Promote the User in Firestore Database**:
   - In the left sidebar, navigate to **Build** -> **Firestore Database**.
   - Open the **`users`** collection.
   - Find the document corresponding to the newly registered user's `uid` (you can cross-reference the email field).
   - Edit the **`role`** field value from `"RESEARCHER"` to **`"ADMIN"`**.
   - Click **Save**.

4. **Verify Admin Access**:
   - Log out and log back in on the platform.
   - The header, sidebar, and administrative modules will now recognize your account as `ADMIN`.
   - The user can now access the Admin Portal and manage platform permissions.

---

### Role Matrix Reference

| Role | Identifiers | Allowed Access |
|---|---|---|
| **ADMIN** | `"ADMIN"` | Full system access, specialist management, audit trails, and configuration. |
| **PROJECT_MANAGER** | `"PROJECT_MANAGER"` | Project planning, timeline management, workflow coordination. |
| **ENGINEER** | `"ENGINEER"` | CAD modeling, FEA simulation, defect inspection, and analysis execution. |
| **RESEARCHER** | `"RESEARCHER"` | Default registration role. AI Workspace, diagnostic inspection, reports. |
| **VIEWER** | `"VIEWER"` | Read-only inspection analytics and certificate verification. |
