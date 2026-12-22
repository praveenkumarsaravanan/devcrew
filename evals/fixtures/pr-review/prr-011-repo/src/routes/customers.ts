import { router } from '../router';
import { updateCustomer, listCustomers } from '../customers/customersService';

router.get('/customers', async (req, res) => res.json(await listCustomers(Number(req.query.limit) || undefined)));
router.patch('/customers/:id', async (req, res) => res.json(await updateCustomer(req.params.id, req.body)));
