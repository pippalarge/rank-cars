import {route,need,hash,cars,results} from './_lib.js';
// Only someone whose own vote is stored can see the leaderboard.
export default route('POST',async b=>{
  const votes=await hash('votes');
  need(typeof b.voter==='string'&&votes.some(v=>v.id===b.voter),'Submit your ranking to see the leaderboard.',403);
  const list=cars(await hash('sugs'));
  return {cars:list,voters:votes.length,results:results(list,votes)};
});
