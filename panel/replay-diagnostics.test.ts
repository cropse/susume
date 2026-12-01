import {expect,test} from 'bun:test';
import {replayDiagnostics} from './replay-diagnostics';

test('replay diagnostics render four fixed rows and distinguish zero, missing, failed and stale',()=>{
  expect(replayDiagnostics({judgeStatus:'answered',stale:true,signals:{
    explains_root_cause:{choice:'no',confidence:null,probabilities:{yes:0,no:1}},
    finished:{choice:'yes',confidence:0},
  }})).toEqual([
    'Jev 判定（上一輪，已失效）','finished: yes · confidence 0.000',
    'needs_user: 未回傳有效判定','has_recommendation: 未回傳有效判定',
    'explains_root_cause: no · P(yes) 0.000 · P(no) 1.000',
  ]);
  expect(replayDiagnostics({judgeStatus:'not_called'})).toEqual(['尚未呼叫 Jev']);
  expect(replayDiagnostics({judgeStatus:'failed'})).toEqual(['Jev 呼叫失敗，沒有判定結果']);
  expect(replayDiagnostics({judgeStatus:'answered',signals:{finished:{choice:'no',confidence:null}}})[1]).toBe('finished: no · 未提供分數');
});
