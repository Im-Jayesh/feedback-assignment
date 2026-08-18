import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const BASE_URL = 'http://localhost:3000';

async function runApiAudit() {
  console.log('=== STARTING API & BACKEND AUDIT ===\n');

  // 1. Authentication
  console.log('--- SECTION 1: AUTHENTICATION ---');
  const testUserEmail = `audit_${Date.now()}@example.com`;
  
  // Register: new user
  try {
    const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Audit User',
        email: testUserEmail,
        password: 'StrongPassword123!',
      }),
    });
    const regData = await regRes.json();
    console.log('1.1 Register new user status:', regRes.status, 'Has user in body:', !!regData.user);
    console.log('1.1 Password hash in register response:', regData.user?.passwordHash !== undefined ? 'EXPOSED' : 'NONE');
  } catch (err: any) {
    console.error('1.1 Register failed:', err);
  }

  // Register: duplicate email
  try {
    const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Audit User Duplicate',
        email: testUserEmail,
        password: 'StrongPassword123!',
      }),
    });
    const dupData = await dupRes.json();
    console.log('1.2 Duplicate register status:', dupRes.status, 'Error message:', dupData.error || dupData.message);
  } catch (err: any) {
    console.error('1.2 Duplicate register fetch err:', err);
  }

  // Register: weak / missing password
  try {
    const weakRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Audit User Weak',
        email: `weak_${Date.now()}@example.com`,
        password: '123',
      }),
    });
    const weakData = await weakRes.json();
    console.log('1.3 Weak password status:', weakRes.status, 'Error message:', weakData.error || weakData.message || weakData.details);
  } catch (err: any) {
    console.error('1.3 Weak password fetch err:', err);
  }

  // Login: correct credentials
  let authCookie = '';
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: 'StrongPassword123!',
      }),
    });
    const rawSetCookie = loginRes.headers.get('set-cookie');
    if (rawSetCookie) {
      authCookie = rawSetCookie.split(';')[0];
    }
    const loginData = await loginRes.json();
    console.log('1.4 Login success status:', loginRes.status, 'Cookie set:', !!authCookie, 'Cookie:', authCookie);
    console.log('1.4 Password hash in login response:', loginData.user?.passwordHash !== undefined ? 'EXPOSED' : 'NONE');
  } catch (err: any) {
    console.error('1.4 Login failed:', err);
  }

  // Login: wrong password error message
  try {
    const wrongPassRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testUserEmail,
        password: 'WrongPassword!',
      }),
    });
    const wrongPassData = await wrongPassRes.json();
    console.log('1.5 Wrong password status:', wrongPassRes.status, 'Message:', wrongPassData.error || wrongPassData.message);
  } catch (err: any) {
    console.error('1.5 Wrong password fetch err:', err);
  }

  // Login: non-existent user error message
  try {
    const nonUserRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'nonexistent_user_9999@example.com',
        password: 'WrongPassword!',
      }),
    });
    const nonUserData = await nonUserRes.json();
    console.log('1.5 Nonexistent user status:', nonUserRes.status, 'Message:', nonUserData.error || nonUserData.message);
  } catch (err: any) {
    console.error('1.5 Nonexistent user fetch err:', err);
  }

  // Logout
  try {
    const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: authCookie },
    });
    console.log('1.6 Logout status:', logoutRes.status, 'Set-Cookie clearing:', logoutRes.headers.get('set-cookie'));
  } catch (err: any) {
    console.error('1.6 Logout failed:', err);
  }

  // Unauthenticated API access
  const unauthEndpoints = [
    '/api/feedback',
    '/api/actions',
    '/api/notes',
    '/api/dashboard',
    '/api/insights'
  ];
  for (const ep of unauthEndpoints) {
    try {
      const res = await fetch(`${BASE_URL}${ep}`);
      console.log(`1.8 Unauth GET ${ep}: status ${res.status}`);
    } catch (err: any) {
      console.log(`1.8 Unauth GET ${ep}: error ${err}`);
    }
  }

  // Check DB directly for bcrypt hash
  const dbUser = await prisma.user.findUnique({ where: { email: testUserEmail } });
  console.log('1.9 DB user passwordHash starts with $2b$:', dbUser?.passwordHash?.startsWith('$2b$'));

  // SECTION 2: FEEDBACK MANAGEMENT (API)
  console.log('\n--- SECTION 2 & 16: FEEDBACK MANAGEMENT & VALIDATION ---');
  let createdFeedbackId = '';
  try {
    const createRes = await fetch(`${BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        title: 'Audit Feedback Title',
        customerName: 'Alice Auditor',
        customerEmail: 'alice@audit.com',
        feedbackDate: new Date().toISOString(),
        source: 'CUSTOMER_SUPPORT',
        content: '<p>This is a rich text audit content with <strong>bold</strong> and <em>italics</em>.</p>',
        category: 'BUG',
        status: 'NEW'
      }),
    });
    const createData = await createRes.json();
    createdFeedbackId = createData?.data?.id || createData?.id;
    console.log('2.1 Create feedback status:', createRes.status, 'ID:', createdFeedbackId);
    console.log('2.1 PasswordHash in create response:', JSON.stringify(createData).includes('passwordHash'));
  } catch (err: any) {
    console.error('2.1 Create feedback failed:', err);
  }

  // Detail
  let initialUpdatedAt = '';
  try {
    const detailRes = await fetch(`${BASE_URL}/api/feedback/${createdFeedbackId}`, {
      headers: { Cookie: authCookie },
    });
    const detailData = await detailRes.json();
    const item = detailData?.data || detailData;
    initialUpdatedAt = item.updatedAt;
    console.log('2.3 Get detail status:', detailRes.status, 'Title:', item.title, 'Content preserved:', item.content?.includes('<strong>bold</strong>'));
    console.log('2.3 PasswordHash in detail response:', JSON.stringify(detailData).includes('passwordHash'));
  } catch (err: any) {
    console.error('2.3 Get detail failed:', err);
  }

  // Edit & updatedAt check
  await new Promise((r) => setTimeout(r, 1100)); // wait >1s for updatedAt change
  try {
    const editRes = await fetch(`${BASE_URL}/api/feedback/${createdFeedbackId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        title: 'Audit Feedback Title Edited',
        category: 'PERFORMANCE'
      }),
    });
    const editData = await editRes.json();
    const updatedItem = editData?.data || editData;
    console.log('2.4 Edit feedback status:', editRes.status, 'Title:', updatedItem.title, 'updatedAt changed:', updatedItem.updatedAt !== initialUpdatedAt);
  } catch (err: any) {
    console.error('2.4 Edit feedback failed:', err);
  }

  // Search API test
  try {
    const searchRes = await fetch(`${BASE_URL}/api/feedback?search=Alice`, {
      headers: { Cookie: authCookie },
    });
    const searchData = await searchRes.json();
    const items = searchData?.data || searchData?.feedbacks || searchData;
    console.log('2.7 Search by customerName API results count:', Array.isArray(items) ? items.length : items?.length, 'Found title:', items?.[0]?.title);
  } catch (err: any) {
    console.error('2.7 Search API failed:', err);
  }

  // SECTION 8 & 16: ACTION MANAGEMENT
  console.log('\n--- SECTION 8: ACTION MANAGEMENT ---');
  let createdActionId = '';
  try {
    const actionRes = await fetch(`${BASE_URL}/api/actions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        feedbackId: createdFeedbackId,
        description: 'Audit action item to investigate bug'
      }),
    });
    const actionData = await actionRes.json();
    const action = actionData?.data || actionData;
    createdActionId = action.id;
    console.log('8.1 Create action with no owner/dueDate/priority status:', actionRes.status);
    console.log('8.4 Default owner:', action.owner, '(expected Unassigned)');
    console.log('8.5 Default dueDate:', action.dueDate, '(expected null/undefined)');
    console.log('8.6 Default priority:', action.priority, '(expected MEDIUM)');
    console.log('8.7 Default status:', action.status, '(expected OPEN)');
  } catch (err: any) {
    console.error('8.1 Create action failed:', err);
  }

  // Edit action
  try {
    const editActRes = await fetch(`${BASE_URL}/api/actions/${createdActionId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        description: 'Updated action description',
        owner: 'Sarah Dev',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        dueDate: new Date(Date.now() + 86400000).toISOString()
      }),
    });
    const editActData = await editActRes.json();
    console.log('8.2 Edit action status:', editActRes.status, 'Updated owner:', editActData?.data?.owner || editActData?.owner);
  } catch (err: any) {
    console.error('8.2 Edit action failed:', err);
  }

  // SECTION 13: INTERNAL NOTES
  console.log('\n--- SECTION 13: INTERNAL NOTES ---');
  let createdNoteId = '';
  try {
    const noteRes = await fetch(`${BASE_URL}/api/feedback/${createdFeedbackId}/notes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        content: 'This is an internal team note about the reproduction steps.'
      }),
    });
    const noteData = await noteRes.json();
    const note = noteData?.data || noteData;
    createdNoteId = note.id;
    console.log('13.1 Create note status:', noteRes.status, 'Content:', note.content, 'Author:', note.createdBy?.name || note.createdById);
  } catch (err: any) {
    console.error('13.1 Create note failed:', err);
  }

  // Check if PUT /api/notes/[id] exists
  try {
    const editNoteRes = await fetch(`${BASE_URL}/api/notes/${createdNoteId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        content: 'Updated internal team note content.'
      }),
    });
    const editNoteData = await editNoteRes.json();
    console.log('13.3 Edit note status:', editNoteRes.status, 'Updated:', editNoteData?.data?.content || editNoteData?.content);
  } catch (err: any) {
    console.log('13.3 Edit note error:', err);
  }

  // Delete note
  try {
    const delNoteRes = await fetch(`${BASE_URL}/api/notes/${createdNoteId}`, {
      method: 'DELETE',
      headers: { Cookie: authCookie },
    });
    console.log('13.4 Delete note status:', delNoteRes.status);
  } catch (err: any) {
    console.error('13.4 Delete note failed:', err);
  }

  // SECTION 16: SERVER-SIDE VALIDATION & ERROR HANDLING
  console.log('\n--- SECTION 16: VALIDATION & ERROR HANDLING ---');
  // Invalid category in feedback creation
  try {
    const invCatRes = await fetch(`${BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: JSON.stringify({
        title: 'Invalid Category Test',
        customerName: 'Test',
        customerEmail: 'test@example.com',
        feedbackDate: new Date().toISOString(),
        source: 'CUSTOMER_SUPPORT',
        content: 'Content',
        category: 'INVALID_CATEGORY_VALUE'
      }),
    });
    const invCatData = await invCatRes.json();
    console.log('16.7 Invalid category rejected status:', invCatRes.status, 'Message:', invCatData);
  } catch (err: any) {
    console.error('16.7 Invalid category error:', err);
  }

  // Malformed JSON
  try {
    const rawRes = await fetch(`${BASE_URL}/api/feedback`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: authCookie,
      },
      body: '{"title": "broken json'
    });
    const text = await rawRes.text();
    console.log('16.9 Malformed JSON status:', rawRes.status, 'Response snippet:', text.substring(0, 120));
    console.log('16.9 Leaks Prisma / stack trace / internal path:', text.includes('node_modules') || text.includes('PrismaClient') || text.includes('/Users/'));
  } catch (err: any) {
    console.error('16.9 Malformed JSON error:', err);
  }

  // Clean up test feedback
  if (createdFeedbackId) {
    try {
      const delRes = await fetch(`${BASE_URL}/api/feedback/${createdFeedbackId}`, {
        method: 'DELETE',
        headers: { Cookie: authCookie },
      });
      console.log('2.5 Delete feedback API status:', delRes.status);
    } catch (err: any) {
      console.error('2.5 Delete feedback API failed:', err);
    }
  }

  // Clean up user
  await prisma.user.delete({ where: { email: testUserEmail } }).catch(() => {});
}

runApiAudit().finally(() => prisma.$disconnect());
