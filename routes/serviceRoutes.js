import Service from '../models/Service.js';
import { crud } from '../controllers/crud.js';
import makeRoutes from './makeRoutes.js';
export default makeRoutes(crud(Service, { search: ['title', 'short'], sort: 'order title', publicFilter: { published: true } }), { publicRead: true });
