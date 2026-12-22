import { router } from '../router';
import { updateRegion, listRegions } from '../regions/regionsService';

router.get('/regions', async (req, res) => res.json(await listRegions(Number(req.query.limit) || undefined)));
router.patch('/regions/:id', async (req, res) => res.json(await updateRegion(req.params.id, req.body)));
