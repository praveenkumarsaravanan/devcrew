import { router } from '../router';
import { updateChecklist, listChecklists } from '../checklists/checklistsService';

router.get('/checklists', async (req, res) => res.json(await listChecklists(Number(req.query.limit) || undefined)));
router.patch('/checklists/:id', async (req, res) => res.json(await updateChecklist(req.params.id, req.body)));
