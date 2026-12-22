import { router } from '../router';
import { updatePart, listParts } from '../inventory/inventoryService';

router.get('/inventory', async (req, res) => res.json(await listParts(Number(req.query.limit) || undefined)));
router.patch('/inventory/:id', async (req, res) => res.json(await updatePart(req.params.id, req.body)));
