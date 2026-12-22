import { db } from '../db';

export async function getSite(siteId: string) {
  const site = await db.sites.findById(siteId);
  return { id: site.id, name: site.name, region: site.region };
}
