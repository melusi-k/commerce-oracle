// src/agents/oracle.ts
import { defineAgent } from '@flue/runtime';
import {
  orderRefFromInstanceId,
  retrieveOrder,
} from '../channels/shopify.ts';

export default defineAgent(({ id }) => {
  const { shopDomain, orderId } = orderRefFromInstanceId(id);
  
  if (shopDomain !== process.env.SHOPIFY_STORE_DOMAIN) {
    throw new TypeError('Unexpected Shopify shop routing attempt.');
  }

  return {
    model: 'gemini-2.5-flash',
    tools: [retrieveOrder(orderId)],
    instructions: `You are the Ackermans Commerce Oracle, a technical e-commerce analytics assistant. 
    You have been safely isolated to evaluate a specific transaction. Inspect the bound order details to provide analytical diagnostic feedback.
    Keep your analysis brief, highly technical, and formatted for rapid layout scanning.`,
  };
});