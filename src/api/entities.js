// src/api/entities.js

// Replace base44 import with Django client
import {
  Project,
  Task,
  TimeEntry,
  Proposal,
  Invoice,
  Expense,
  Settings,
  Client,
  ProjectRequest,
  Notification,
  UserInvitation,
  User
} from './client';

// Export entities (same structure as before)
export { Project };
export { Task };
export { TimeEntry };
export { Proposal };
export { Invoice };
export { Expense };
export { Settings };
export { Client };
export { ProjectRequest };
export { Notification };
export { UserInvitation };

// Export auth as User
export { User };