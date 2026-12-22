import { router } from '../router';
import { updatePermit, listPermits } from '../permits/permitsService';

router.get('/permits', async (req, res) => res.json(await listPermits(Number(req.query.limit) || undefined)));
router.patch('/permits/:id', async (req, res) => res.json(await updatePermit(req.params.id, req.body)));
