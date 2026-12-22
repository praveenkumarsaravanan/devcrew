import { router } from '../router';
import { updateQuoteRequest, listQuoteRequests } from '../quotes/quotesService';

router.get('/quotes', async (req, res) => res.json(await listQuoteRequests(Number(req.query.limit) || undefined)));
router.patch('/quotes/:id', async (req, res) => res.json(await updateQuoteRequest(req.params.id, req.body)));
