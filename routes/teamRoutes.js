import Team from '../models/Team.js';
import { crud } from '../controllers/crud.js';
import makeRoutes from './makeRoutes.js';
export default makeRoutes(crud(Team, { search: ['name', 'role'], sort: 'order name', publicFilter: { published: true } }), { publicRead: true });
