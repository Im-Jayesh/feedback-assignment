import * as fs from 'fs';
import * as path from 'path';

// Load .env.local manually
try {
  const envFile = fs.readFileSync(path.resolve(process.cwd(), '.env.local'), 'utf-8');
  for (const line of envFile.split('\n')) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
        process.env[key] = val;
      }
    }
  }
} catch (e) {}

import { getAIProvider } from '../src/lib/ai/provider';

async function testAI() {
  console.log('Testing AI Provider with .env.local...');
  console.log('AI_PROVIDER:', process.env.AI_PROVIDER);
  console.log('GEMINI_API_KEY set:', !!process.env.GEMINI_API_KEY);
  
  const provider = getAIProvider();
  console.log('Provider instance:', provider.constructor.name);

  // Test 1: Explicit feature request
  console.log('\n--- TEST 1: Clear Feature Request ---');
  try {
    const res1 = await provider.analyze('Please add SAML SSO integration for Okta and Azure AD so we can manage user access across our enterprise team.');
    console.log('Category:', res1.category);
    console.log('Feedback Type:', res1.feedbackType);
    console.log('Sentiment:', res1.sentiment);
    console.log('Priority:', res1.priority);
    console.log('Feature requests count:', res1.featureRequests.length);
    console.log('Feature request detail:', JSON.stringify(res1.featureRequests, null, 2));
    console.log('Summary:', res1.summary);
  } catch (err: any) {
    console.error('Test 1 failed:', err.message);
  }

  // Test 2: Pure Bug Report (NO feature request)
  console.log('\n--- TEST 2: Pure Bug Report (No feature request) ---');
  try {
    const res2 = await provider.analyze('The login button throws a 500 internal server error whenever I click it on Chrome version 122. I cannot log in.');
    console.log('Category:', res2.category);
    console.log('Feedback Type:', res2.feedbackType);
    console.log('Sentiment:', res2.sentiment);
    console.log('Priority:', res2.priority);
    console.log('Feature requests count (expected 0):', res2.featureRequests.length);
    console.log('Feature requests array:', res2.featureRequests);
    console.log('Summary:', res2.summary);
  } catch (err: any) {
    console.error('Test 2 failed:', err.message);
  }

  // Test 3: Ambiguous / Short text
  console.log('\n--- TEST 3: Ambiguous / Short feedback ("it\'s fine i guess") ---');
  try {
    const res3 = await provider.analyze("it's fine i guess");
    console.log('Category:', res3.category);
    console.log('Feedback Type:', res3.feedbackType);
    console.log('Sentiment:', res3.sentiment);
    console.log('Priority:', res3.priority);
    console.log('Feature requests count:', res3.featureRequests.length);
    console.log('Summary:', res3.summary);
  } catch (err: any) {
    console.error('Test 3 failed:', err.message);
  }
  // Test 4: Long invoice feedback with follow-up update
  console.log('\n--- TEST 4: Comprehensive Long Feedback with Follow-up ---');
  try {
    const res4 = await provider.analyze(`Hi team, we've been using your platform for our 45-person finance team over the past 3 months. While the individual invoice generation is smooth, the lack of a bulk export feature to CSV/QuickBooks is becoming a huge blocker for us during month-end closing.
Right now, our accountants have to manually open and download each invoice one by one, which took over 6 hours last Friday alone. We really need:
- Multi-select checkboxes on the invoice table to export selected records.
- Automated scheduled exports to an SFTP or email every month.
If this isn't supported by Q3, our leadership is considering migrating to a competitor like Chargebee. Please let us know if this is on your immediate roadmap.

UPDATE (Follow-up meeting with Finance Director - August 18):
Following our quarterly review, our CFO raised the priority of this request. They also highlighted two additional requirements:
1. ERP Integration: Direct REST API webhook or automated sync with NetSuite / QuickBooks Online so month-end entries post automatically.
2. Custom Column Mapping: Ability to include custom GL codes and cost center tags in exported CSV.
We have a board meeting on Sept 15 where tool renewals are finalized. If we have confirmation that bulk export and NetSuite sync will ship in Q3, we will sign a 2-year enterprise renewal ($48,000 ARR). Otherwise, we will begin migration to Chargebee.`);
    console.log('Category:', res4.category);
    console.log('Feedback Type:', res4.feedbackType);
    console.log('Sentiment:', res4.sentiment);
    console.log('Priority:', res4.priority);
    console.log('Feature requests count:', res4.featureRequests.length);
    console.log('Feature requests:', JSON.stringify(res4.featureRequests, null, 2));
    console.log('Key Insights count:', res4.keyInsights.length);
    console.log('Risks count:', res4.risks.length);
    console.log('Risks:', res4.risks);
    console.log('Summary:', res4.summary);
  } catch (err: any) {
    console.error('Test 4 failed:', err.message);
  }
}

testAI();

