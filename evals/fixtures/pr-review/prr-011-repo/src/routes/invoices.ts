import { router } from '../router';
import { updateInvoice, listInvoices } from '../invoices/invoicesService';

router.get('/invoices', async (req, res) => res.json(await listInvoices(Number(req.query.limit) || undefined)));
router.patch('/invoices/:id', async (req, res) => res.json(await updateInvoice(req.params.id, req.body)));
