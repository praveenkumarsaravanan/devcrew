import { router } from '../router';
import { updateIncident, listIncidents } from '../incidents/incidentsService';

router.get('/incidents', async (req, res) => res.json(await listIncidents(Number(req.query.limit) || undefined)));
router.patch('/incidents/:id', async (req, res) => res.json(await updateIncident(req.params.id, req.body)));
