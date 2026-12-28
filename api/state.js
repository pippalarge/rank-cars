import {route,hash,cars,redis} from './_lib.js';
// The car list and the number of voters. Results are only in results.js, for people who have voted.
export default route('GET',async()=>({cars:cars(await hash('sugs')),voters:await redis('HLEN','votes')}));
