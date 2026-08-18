import * as fs from 'fs';
import * as path from 'path';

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

import prisma from '../src/lib/db';

async function checkMetrics() {
  console.log('=== CHECKING DASHBOARD & INSIGHTS METRICS AGAINST DB ===\n');

  // DB Direct Counts
  const totalFeedbackDB = await prisma.feedback.count();
  const positiveSentimentDB = await prisma.aIAnalysis.count({
    where: { sentiment: { in: ['POSITIVE', 'VERY_POSITIVE'] } }
  });
  const negativeSentimentDB = await prisma.aIAnalysis.count({
    where: { sentiment: { in: ['NEGATIVE', 'FRUSTRATED'] } }
  });
  const highPriorityDB = await prisma.aIAnalysis.count({
    where: { priority: 'HIGH' }
  });
  const openActionsDB = await prisma.actionItem.count({
    where: { status: { in: ['OPEN', 'IN_PROGRESS', 'BLOCKED'] } }
  });
  const completedActionsDB = await prisma.actionItem.count({
    where: { status: 'COMPLETED' }
  });
  const unresolvedFeedbackDB = await prisma.feedback.count({
    where: { status: { in: ['NEW', 'IN_REVIEW', 'IN_PROGRESS'] } }
  });
  const recentFeedbackDB = await prisma.feedback.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    select: { id: true, title: true, createdAt: true }
  });

  console.log('--- DIRECT DB COUNTS ---');
  console.log('Total feedback:', totalFeedbackDB);
  console.log('Positive sentiment:', positiveSentimentDB);
  console.log('Negative sentiment:', negativeSentimentDB);
  console.log('High priority:', highPriorityDB);
  console.log('Open actions:', openActionsDB);
  console.log('Completed actions:', completedActionsDB);
  console.log('Unresolved feedback:', unresolvedFeedbackDB);
  console.log('Recent feedback titles:', recentFeedbackDB.map(f => f.title));

  // Fetch /api/dashboard
  const dashRes = await fetch('http://localhost:3000/api/dashboard');
  const dashData = await dashRes.json();
  console.log('\n--- API /api/dashboard ---');
  console.log('Dashboard API data:', JSON.stringify(dashData.data || dashData, null, 2));

  // Fetch /api/insights
  const insRes = await fetch('http://localhost:3000/api/insights');
  const insData = await insRes.json();
  console.log('\n--- API /api/insights ---');
  console.log('Insights API keys:', Object.keys(insData.data || insData));
  console.log('Category breakdown:', (insData.data || insData).byCategory);
  console.log('Sentiment breakdown:', (insData.data || insData).bySentiment);
  console.log('Source breakdown:', (insData.data || insData).bySource);
  console.log('Top issues:', (insData.data || insData).topIssues);
  console.log('Feature requests count:', (insData.data || insData).featureRequests?.length);
  console.log('High priority count:', (insData.data || insData).highPriorityFeedbacks?.length);
  console.log('Open actions count:', (insData.data || insData).openActions?.length);
}

checkMetrics().finally(() => prisma.$disconnect());
