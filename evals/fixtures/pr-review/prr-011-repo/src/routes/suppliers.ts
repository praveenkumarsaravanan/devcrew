import { router } from '../router';
import { updateSupplier, listSuppliers } from '../suppliers/suppliersService';

router.get('/suppliers', async (req, res) => res.json(await listSuppliers(Number(req.query.limit) || undefined)));
router.patch('/suppliers/:id', async (req, res) => res.json(await updateSupplier(req.params.id, req.body)));
