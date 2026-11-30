import Consultation from '../models/Consultation.js';
import { crud } from '../controllers/crud.js';
import { submission } from '../controllers/submission.js';
import makeRoutes from './makeRoutes.js';
const c = crud(Consultation, { search: ['name', 'email', 'service'] });
c.create = submission(Consultation, ['name', 'email', 'phone', 'organization', 'service', 'date', 'time', 'requirements'], 'Consultation Booking');
export default makeRoutes(c, { publicCreate: true });
