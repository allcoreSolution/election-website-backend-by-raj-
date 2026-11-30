import Contact from '../models/Contact.js';
import { crud } from '../controllers/crud.js';
import { submission } from '../controllers/submission.js';
import makeRoutes from './makeRoutes.js';
const c = crud(Contact, { search: ['name', 'email', 'subject'] });
c.create = submission(Contact, ['name', 'email', 'phone', 'organization', 'subject', 'message'], 'Contact Inquiry');
export default makeRoutes(c, { publicCreate: true });
