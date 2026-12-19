import { registerBlock } from '../harness'
import { C11 } from '../blocks/c11'
// registerBlock llama a registerRoot() (el empaquetador exige ver ese nombre en la entrada).
registerBlock(11, C11)
