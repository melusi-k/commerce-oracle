import 'dotenv/config';
import { defineAgent } from '@flue/runtime';
import { auditTargetUrl } from '../tools/browser-mcp';

export default defineAgent(() => {
  const target = 'https://www.ackermans.co.za'; 

  return {
    model: 'google/gemini-2.5-flash',
    instructions: `You are the Commerce UX/CRO Debugger.
    Analyze the raw performance telemetry from the sterile Chromium instance.
    Identify any immediate conversion-blocking bottlenecks. Keep the analysis highly technical and brief.`,
    tools: [auditTargetUrl(target)],
  };
});