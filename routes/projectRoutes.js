import Project from '../models/Project.js';
import { crud } from '../controllers/crud.js';
import makeRoutes from './makeRoutes.js';
export default makeRoutes(crud(Project, { search: ['title', 'category', 'client'], publicFilter: { published: true } }), { publicRead: true });
