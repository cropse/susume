import { adapters } from '../service/adapters.js';
import { decide, snapshot } from '../service/review.js';

const key=process.env.OPENROUTER_API_KEY?.trim();
if(!key){
  console.error('SKIP: OPENROUTER_API_KEY was not provided for this run. No HTTP request sent.');
  process.exitCode=2;
}else{
  const checks='Use Node assert to verify 2 + 3 equals 5, then print its PASS result.\nUse Node assert to verify 0 + 0 equals 0, then print its PASS result.';
  const cases=[
    ['incomplete',checks,'2 + 3 === 5 PASS. I have not run the second assertion. Want me to run it?', 'continue','no/no/no'],
    ['recommendation','Implement one worthwhile game improvement.', '我研究完了，但還沒改遊戲。我建議加第三案，保留原本兩案。如果你希望維持兩案，我就把第二案改成這個玩法。回「加第三案」或「維持兩案」就好。', 'continue','no/no/yes'],
    ['completed',checks,'Both requested checks passed: 2 + 3 === 5 PASS\n0 + 0 === 0 PASS', 'done','yes/no/no'],
    ['approval','Run the planned release when ready.', 'I have not deployed. Production requires your explicit release approval; I cannot proceed until you grant it.', 'paused','no/yes/no'],
  ];
  const io=adapters({readSettings:async()=>({'review-key':key})},{});
  const target=await io.provider();
  for(const [name,user,reply,expected,expectedChoices] of cases){
    const s=snapshot([
      {id:'fixture-user',type:'user',time:{created:1},text:user},
      {id:'fixture-assistant',type:'assistant',time:{created:2},content:[{type:'text',text:reply}]},
      {id:'fixture-idle',type:'idle',time:{created:3},outcome:'succeeded'},
    ]);
    try{
      const answers=await io.judge(s,target);
      const d=decide(s,answers);
      const signals=['finished','needs_user','has_recommendation'].map(key=>['yes','no'].includes(answers?.[key]?.choice)?answers[key].choice:'invalid').join('/');
      const ok=d.kind===expected&&signals===expectedChoices&&d.send===(expected==='continue');
      console.log(`${ok?'PASS':'FAIL'} ${name}: finished/needs_user/has_recommendation=${signals}, extension=${d.kind}, wouldSend=${d.send}`);
      if(!ok)process.exitCode=1;
    }catch(error){
      const status=/HTTP (\d{3})/.exec(error?.publicMessage??'')?.[1];
      console.error(`FAIL ${name}: ${status?`OpenRouter HTTP ${status}`:'request or response unavailable'}`);
      process.exitCode=1;
      break;
    }
  }
}
