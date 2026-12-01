const questions=['finished','needs_user','has_recommendation','explains_root_cause'] as const;
type Signal={choice:'yes'|'no'|null;confidence:number|null;probabilities?:{yes:number|null;no:number|null}};
export type ReplayDiagnostics={judgeStatus:'not_called'|'failed'|'answered';stale?:boolean;signals?:Partial<Record<typeof questions[number],Signal>>};

export function replayDiagnostics({judgeStatus,stale,signals}:ReplayDiagnostics):string[]{
  if(judgeStatus==='not_called')return ['尚未呼叫 Jev'];
  if(judgeStatus==='failed')return ['Jev 呼叫失敗，沒有判定結果'];
  return [stale?'Jev 判定（上一輪，已失效）':'Jev 判定',...questions.map(key=>{
    const signal=signals?.[key];
    const choice=signal?.choice??'未回傳有效判定';
    const scores=[['confidence',signal?.confidence],['P(yes)',signal?.probabilities?.yes],['P(no)',signal?.probabilities?.no]]
      .flatMap(([label,value])=>typeof value==='number'?[`${label} ${value.toFixed(3)}`]:[]);
    return `${key}: ${choice}`+(scores.length?' · '+scores.join(' · '):signal?.choice?' · 未提供分數':'');
  })];
}
