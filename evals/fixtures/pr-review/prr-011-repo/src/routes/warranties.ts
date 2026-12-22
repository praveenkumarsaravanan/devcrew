import { router } from '../router';
import { updateWarranty, listWarrantys } from '../warranties/warrantiesService';

router.get('/warranties', async (req, res) => res.json(await listWarrantys(Number(req.query.limit) || undefined)));
router.patch('/warranties/:id', async (req, res) => res.json(await updateWarranty(req.params.id, req.body)));
