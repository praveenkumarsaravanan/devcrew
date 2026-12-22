import { router } from '../router';
import { updateTeam, listTeams } from '../teams/teamsService';

router.get('/teams', async (req, res) => res.json(await listTeams(Number(req.query.limit) || undefined)));
router.patch('/teams/:id', async (req, res) => res.json(await updateTeam(req.params.id, req.body)));
