import { getSettings, listStats, listCaseStudies, listCapabilities, listPosts } from '../lib/db.mjs';

export const revalidate = 60; // ISR: pages refresh at most every 60s

export async function getSiteData() {
  const [settings, stats, cases, caps, posts] = await Promise.all([
    Promise.resolve(getSettings()),
    Promise.resolve(listStats(true)),
    Promise.resolve(listCaseStudies(true)),
    Promise.resolve(listCapabilities(true)),
    Promise.resolve(listPosts(true)),
  ]);
  return { settings, stats, cases, caps, posts };
}