import { router } from '../router';
import { updateContract, listContracts } from '../contracts/contractsService';

router.get('/contracts', async (req, res) => res.json(await listContracts(Number(req.query.limit) || undefined)));
router.patch('/contracts/:id', async (req, res) => res.json(await updateContract(req.params.id, req.body)));
