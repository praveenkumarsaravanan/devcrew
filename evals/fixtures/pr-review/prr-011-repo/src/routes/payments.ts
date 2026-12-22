import { router } from '../router';
import { updatePayment, listPayments } from '../payments/paymentsService';

router.get('/payments', async (req, res) => res.json(await listPayments(Number(req.query.limit) || undefined)));
router.patch('/payments/:id', async (req, res) => res.json(await updatePayment(req.params.id, req.body)));
