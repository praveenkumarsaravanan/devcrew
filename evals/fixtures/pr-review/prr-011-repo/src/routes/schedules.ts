import { router } from '../router';
import { updateSlot, listSlots } from '../schedules/schedulesService';

router.get('/schedules', async (req, res) => res.json(await listSlots(Number(req.query.limit) || undefined)));
router.patch('/schedules/:id', async (req, res) => res.json(await updateSlot(req.params.id, req.body)));
