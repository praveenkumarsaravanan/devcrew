import { events } from '../events';
import { onJobSubmittedAudit } from './audit/auditWorker';
import { onJobSubmittedPricing } from './pricing/pricingWorker';
import { onJobSubmittedCrewNotice } from './notifications/crewNotice';
import { on_invoiceReminder } from './invoiceReminder';
import { on_surveySender } from './surveySender';
import { on_permitExpiry } from './permitExpiry';
import { on_stockAlert } from './stockAlert';

export function registerWorkers() {
  events.subscribe('job.submitted', onJobSubmittedAudit);
  events.subscribe('job.submitted', onJobSubmittedPricing);
  events.subscribe('job.submitted', onJobSubmittedCrewNotice);
  events.subscribe('invoice.due', on_invoiceReminder);
  events.subscribe('job.closed', on_surveySender);
  events.subscribe('permit.expiring', on_permitExpiry);
  events.subscribe('part.low', on_stockAlert);
}
