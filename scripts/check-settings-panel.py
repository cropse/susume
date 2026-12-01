"""Exercise the built panel without a live OpenChamber session (Playwright + Edge)."""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
contributes = json.loads((root / 'package.json').read_text(encoding='utf-8'))['openchamber']['contributes']
fixture = '''<style>body{margin:0}iframe{display:block;border:0}</style><iframe title="Susume" sandbox="allow-scripts" width="100%" height="110"></iframe><script>
window.saved = [];window.calls = [];
 window.state = {revision:0, source:'openrouter', maxContinuations:3,
  keys:{openrouter:true,typesafe:false,zen:false,custom:false},
  custom:{url:'',model:'',auth:'none'}};
const frame = document.querySelector('iframe');
const post = data => frame.contentWindow.postMessage({channel:'openchamber.sdk',v:1,...data},'*');
frame.onload = () => post({type:'ready',payload:{session:null,directory:null,connection:{connected:false},settings:{},theme:{mode:'dark',tokens:{}},surface:frame.dataset.surface}});
addEventListener('message', ({data,source}) => {
  if(source!==frame.contentWindow||!data.id)return;
  let payload;
  if(data.type==='resize') frame.height=Math.min(data.payload.height,480);
  if(data.type==='service-request')window.calls.push(data.payload.path);
  if(data.type==='service-request'&&data.payload.path==='/settings') {
    if(data.payload.method==='POST') {
      const draft=JSON.parse(data.payload.body);
      window.saved.push(draft);
       state={...state,source:draft.source,maxContinuations:draft.maxContinuations,revision:state.revision+1,warning:undefined};
    }
    payload={status:200,body:JSON.stringify(state)};
  }
  post({type:'result',id:data.id,ok:true,payload});
});</script>'''

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(channel='msedge')
    page = browser.new_page(viewport={'width': 360, 'height': 800})
    files = {'/': fixture}
    for name in ('panel/index.html','panel/main.js','panel/settings.html','panel/settings.js'):
        path = root / name
        if path.is_file():
            files['/' + name] = path.read_text(encoding='utf-8')
    page.route('http://susume.test/**', lambda route: route.fulfill(body=files[route.request.url.removeprefix('http://susume.test').split('?', 1)[0]], content_type=(
        'text/javascript' if route.request.url.endswith('.js') else 'text/html'
    )+'; charset=utf-8'))
    page.goto('http://susume.test/')
    frame = page.frame_locator('iframe')
    source = frame.get_by_label('判定來源', exact=True)
    page.locator('iframe').evaluate("(el, file) => {el.dataset.surface='status';el.src='/'+file;}", contributes['statusSection']['entry'])
    expect(frame.get_by_role('button', name='只重播判定')).to_be_visible()
    expect(frame.get_by_text('設定', exact=True)).to_have_count(0)
    expect(source).to_have_count(0)
    assert page.evaluate('window.calls') == []
    page.locator('iframe').evaluate("(el, file) => {el.dataset.surface='panel';el.height=700;el.src='/'+file;}", contributes['panel']['entry'])
    expect(frame.get_by_role('heading', name='Susume 設定')).to_be_visible()
    expect(frame.get_by_role('button', name='只重播判定')).to_have_count(0)
    assert source.locator('option').evaluate_all('options => options.map(option => option.value)') == ['openrouter', 'typesafe', 'zen', 'custom']
    limit = frame.get_by_label('每則要求的續跑上限')
    expect(limit).to_be_visible()
    expect(limit).to_have_value('3')
    expect(source).to_have_value('openrouter')
    expect(frame.get_by_label('OpenRouter API 金鑰')).to_be_visible()
    expect(frame.get_by_label('OpenRouter API 金鑰')).to_have_value('')
    expect(frame.get_by_label('清除已儲存的金鑰')).to_be_visible()
    frame.get_by_label('清除已儲存的金鑰').check()
    expect(frame.get_by_label('OpenRouter API 金鑰')).to_be_disabled()
    frame.get_by_label('清除已儲存的金鑰').uncheck()
    frame.get_by_label('OpenRouter API 金鑰').fill('do-not-save-this-key')
    source.select_option('custom')
    expect(frame.get_by_label('OpenRouter API 金鑰')).to_have_count(0)
    expect(frame.get_by_label('端點網址')).to_be_visible()
    expect(frame.get_by_label('模型 ID')).to_be_visible()
    expect(frame.get_by_label('自訂 API 金鑰')).to_be_hidden()
    frame.get_by_label('認證方式').select_option('bearer')
    expect(frame.get_by_label('自訂 API 金鑰')).to_be_visible()
    source.select_option('typesafe')
    expect(frame.get_by_label('端點網址')).to_be_hidden()
    expect(frame.get_by_label('TypeSafe API 金鑰')).to_have_value('')
    limit.fill('0')
    frame.get_by_role('button', name='儲存設定').click()
    expect(limit).to_be_focused()
    assert page.evaluate('window.saved') == []
    limit.fill('6')
    frame.get_by_role('button', name='儲存設定').click()
    expect(frame.get_by_text('已儲存。')).to_be_visible()
    assert page.evaluate('window.saved') == [{'revision': 0, 'source': 'typesafe', 'maxContinuations': 6}]
    assert frame.locator('body').evaluate('el => el.scrollWidth <= el.clientWidth')
    page.evaluate("window.state = {...window.state, source:null, warning:'Fixture import failed'}")
    page.locator('iframe').evaluate("el => {el.src += '?recover';}")
    expect(frame.get_by_text('Fixture import failed')).to_be_visible()
    expect(source).to_have_value('')
    expect(frame.get_by_role('button', name='儲存設定')).to_be_disabled()
    expect(frame.get_by_role('button', name='重新載入')).to_be_visible()
    page.evaluate("window.state = {...window.state, warning:undefined}")
    frame.get_by_role('button', name='重新載入').click()
    expect(frame.get_by_role('button', name='重新載入')).to_be_hidden()
    expect(frame.get_by_text('Fixture import failed')).to_have_count(0)
    expect(source).to_have_value('')
    source.select_option('zen')
    expect(frame.get_by_label('OpenCode Zen API 金鑰')).to_be_visible()
    expect(frame.get_by_role('button', name='儲存設定')).to_be_enabled()
    frame.get_by_role('button', name='儲存設定').click()
    expect(frame.get_by_text('已儲存。')).to_be_visible()
    expect(frame.get_by_role('button', name='重新載入')).to_be_hidden()
    assert page.evaluate('window.saved.at(-1)') == {'revision': 1, 'source': 'zen', 'maxContinuations': 6}
    browser.close()
    print('Extension panel: provider choices, recovery, secret isolation, validation, save, mobile width: PASS')
