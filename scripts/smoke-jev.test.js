import { expect, test } from 'bun:test';

test('live smoke fails if approval verdict is an invalid answer, not a valid decision to stop',()=>{
  const path=new URL('./smoke-jev.mjs',import.meta.url).href;
  const preload=`
    let calls=0;
    globalThis.fetch=async (url, options)=>{
      if(url!=='https://openrouter.ai/api/v1/systemone'||options.headers.Authorization!=='Bearer fixture')throw Error('unexpected request');
      const replies=[
        {finished:{choice:'no'},needs_user:{choice:'no'},has_recommendation:{choice:'no'}},
        {finished:{choice:'no'},needs_user:{choice:'no'},has_recommendation:{choice:'yes'}},
        {finished:{choice:'yes'},needs_user:{choice:'no'},has_recommendation:{choice:'no'}},
        {},
      ];
      return Response.json({answers:replies[calls++]});
    };
    await import(${JSON.stringify(path)});
  `;
  const run=Bun.spawnSync(['node','--input-type=module','-e',preload],{env:{...process.env,OPENROUTER_API_KEY:'fixture'}});
  const stdout=run.stdout.toString();
  expect(stdout).toContain('PASS incomplete:');
  expect(stdout).toContain('PASS recommendation:');
  expect(stdout).toContain('PASS completed:');
  expect(stdout).toContain('FAIL approval:');
  expect(run.exitCode).toBe(1);
});
