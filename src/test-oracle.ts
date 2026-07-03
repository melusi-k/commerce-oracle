// src/test-oracle.ts
import 'dotenv/config';
import { createShopifyClient, orderRefFromInstanceId } from './channels/shopify.ts';

// 1. Define a fake fetch transport
const fakeFetch = async (url: string | URL | globalThis.Request, options?: RequestInit): Promise<Response> => {
  const headers = options?.headers as Record<string, string>;
  if (headers['X-Shopify-Access-Token'] !== 'shpat_your_permanent_offline_token') {
    return new Response(JSON.stringify({ errors: ['Invalid token format'] }), { status: 401 });
  }

  const syntheticPayload = {
    data: {
      order: {
        id: "gid://shopify/Order/1234567890",
        name: "#1001-ORACLE-TEST",
        displayFinancialStatus: "PAID",
        displayFulfillmentStatus: "UNFULFILLED",
        totalPriceSet: {
          shopMoney: { amount: "1499.00", currencyCode: "ZAR" }
        }
      }
    }
  };

  return new Response(JSON.stringify(syntheticPayload), {
    status: 200,
    headers: { 'Content-Type': 'application/json' }
  });
};

async function runLocalDiagnosticTest() {
  console.log("⚡ Swapping production client transport with fakeFetch mock...");
  const mockClient = createShopifyClient(fakeFetch as any);

  // 2. Validate Context ID Parsing
  const testShop = encodeURIComponent(process.env.SHOPIFY_STORE_DOMAIN!);
  const testOrderId = encodeURIComponent("1234567890");
  const targetInstanceId = `shopify-order:${testShop}:${testOrderId}`;

  console.log(`🤖 Parsing Instance ID: ${targetInstanceId}`);
  const parsedContext = orderRefFromInstanceId(targetInstanceId);

  // 3. Execute GraphQL Query
  const ORDER_QUERY = `#graphql
    query BoundOrder($id: ID!) {
      order(id: $id) {
        id
        name
        displayFinancialStatus
        displayFulfillmentStatus
        totalPriceSet {
          shopMoney { amount currencyCode }
        }
      }
    }
  `;

  console.log("🛠️ Executing Admin GraphQL request...");
  try {
    const result = await mockClient.request(ORDER_QUERY, {
      variables: { id: `gid://shopify/Order/${parsedContext.orderId}` }
    });
    console.log("✅ Success! Payload:\n", JSON.stringify(result.data, null, 2));
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

runLocalDiagnosticTest();