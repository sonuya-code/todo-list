import { createClient } from '@sanity/client';

export const client = createClient({
  projectId: 'zp0zjcvb', // Get from sanity.io/manage
  dataset: 'production',
  apiVersion: '2026-01-12', // Use current date
  useCdn: true, // Set to false for fresh data
});