import Testimonial from '../models/Testimonial.js';
import { crud } from '../controllers/crud.js';
import makeRoutes from './makeRoutes.js';
export default makeRoutes(crud(Testimonial, { search: ['name', 'quote'], publicFilter: { published: true } }), { publicRead: true });
