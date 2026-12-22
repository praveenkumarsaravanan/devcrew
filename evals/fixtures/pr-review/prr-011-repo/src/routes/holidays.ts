import { router } from '../router';
import { updateHoliday, listHolidays } from '../holidays/holidaysService';

router.get('/holidays', async (req, res) => res.json(await listHolidays(Number(req.query.limit) || undefined)));
router.patch('/holidays/:id', async (req, res) => res.json(await updateHoliday(req.params.id, req.body)));
