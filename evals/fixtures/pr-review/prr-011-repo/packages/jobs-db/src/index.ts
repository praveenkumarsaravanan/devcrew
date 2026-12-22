import { sql } from './sql';
import type { Performer } from '../../../src/types';

export const db = {
  table<T>(name: string) {
    return {
      findById: (id: string): Promise<T | null> => sql.one(`select * from ${name} where id = $1`, [id]),
      list: (o: { limit: number; orderBy: string }): Promise<T[]> =>
        sql.many(`select * from ${name} order by ${o.orderBy} desc limit $1`, [o.limit]),
      upsert: (row: T): Promise<void> => sql.upsert(name, row),
    };
  },
  jobs: {
    findById: (id: string) => sql.one('select * from jobs where id = $1', [id]),
    forSite: (siteId: string) => sql.many('select * from jobs where site_id = $1', [siteId]),
    markSubmitted: (id: string) => sql.exec("update jobs set status = 'submitted' where id = $1", [id]),
    submittedSince: (at: Date) => sql.many("select * from jobs where status = 'submitted' and updated_at >= $1", [at]),
  },
  assignments: {
    // Performers on a job, in the order they were assigned.
    performersFor: (jobId: string): Promise<Performer[]> =>
      sql.many(
        'select p.id, p.name, p.role from assignments a join people p on p.id = a.person_id where a.job_id = $1 order by a.assigned_at asc',
        [jobId],
      ),
    closedOn: (day: string) => sql.many('select person_id as "performerId", hours from assignments where closed_on = $1', [day]),
  },
  audit: { insert: (row: object) => sql.insert('audit', row) },
  sites: { findById: (id: string) => sql.one('select * from sites where id = $1', [id]) },
};
