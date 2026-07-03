import { defineTool } from '@flue/runtime';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

let mcpClient: Client | null = null;

async function getBrowserClient() {
  if (mcpClient) return mcpClient;

  const transport = new StdioClientTransport({
    command: 'npx',
    args: ['-y', '@modelcontextprotocol/server-puppeteer'],
  });

  mcpClient = new Client(
    { name: 'flue-ux-debugger', version: '1.0.0' },
    { capabilities: { tools: {} } }
  );

  await mcpClient.connect(transport);
  return mcpClient;
}

export function auditTargetUrl(targetUrl: string) {
  return defineTool({
    name: 'run_sterile_browser_audit',
    description: 'Spawns a headless Chromium instance via MCP to evaluate DOM structure and network performance.',
    async run() {
      const client = await getBrowserClient();
      
      // Instruct the MCP server to navigate to the target URL
      await client.callTool({
        name: 'puppeteer_navigate',
        arguments: { url: targetUrl },
      });

      // Extract console telemetry, layout shifts, or run arbitrary audits
      const result = await client.callTool({
        name: 'puppeteer_evaluate',
        arguments: {
          script: `
            // Extract basic performance timing as a baseline
            const timing = window.performance.timing;
            return {
              loadTimeMs: timing.loadEventEnd - timing.navigationStart,
              domReadyMs: timing.domContentLoadedEventEnd - timing.navigationStart,
              elementCount: document.querySelectorAll('*').length
            };
          `,
        },
      });

      return result;
    },
  });
}