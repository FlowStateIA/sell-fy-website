import { registerBlock } from '../harness'
import { C1 } from '../blocks/c1'
// registerBlock llama a registerRoot() (el empaquetador exige ver ese nombre en la entrada).
registerBlock(1, C1)
