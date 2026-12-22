import { router } from '../router';
import { updateTimesheet, listTimesheets } from '../timesheets/timesheetsService';

router.get('/timesheets', async (req, res) => res.json(await listTimesheets(Number(req.query.limit) || undefined)));
router.patch('/timesheets/:id', async (req, res) => res.json(await updateTimesheet(req.params.id, req.body)));
