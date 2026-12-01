(()=>{var u_=[["--oc-bg","background"],["--oc-elevated","elevated"],["--oc-fg","foreground"],["--oc-muted","muted"],["--oc-subtle","subtle"],["--oc-border","border"],["--oc-hover","hover"],["--oc-selection","selection"],["--oc-focus","focus"],["--oc-primary","primary"],["--oc-muted-surface","mutedSurface"],["--oc-elevated-fg","elevatedForeground"],["--oc-active","active"],["--oc-selection-fg","selectionForeground"],["--oc-primary-fg","primaryForeground"],["--oc-primary-text","primaryText"],["--oc-success-text","successText"],["--oc-warning-text","warningText"],["--oc-error-text","errorText"],["--oc-info-text","infoText"],["--oc-success","success"],["--oc-warning","warning"],["--oc-error","error"],["--oc-info","info"],["--oc-font","font"],["--oc-mono","mono"],["--oc-radius","radius"],["--surface-background","background"],["--surface-elevated","elevated"],["--surface-foreground","foreground"],["--surface-muted-foreground","muted"],["--surface-subtle","subtle"],["--interactive-border","border"],["--interactive-hover","hover"],["--interactive-selection","selection"],["--interactive-focus-ring","focus"],["--primary","primary"],["--surface-muted","mutedSurface"],["--surface-elevated-foreground","elevatedForeground"],["--interactive-active","active"],["--interactive-selection-foreground","selectionForeground"],["--primary-foreground","primaryForeground"],["--primary-text","primaryText"],["--success-text","successText"],["--warning-text","warningText"],["--error-text","errorText"],["--info-text","infoText"],["--status-success","success"],["--status-warning","warning"],["--status-error","error"],["--status-info","info"],["--font-sans","font"],["--font-mono","mono"],["--radius","radius"]],z_=[["--oc-syntax-keyword","--syntax-keyword","syntaxKeyword"],["--oc-syntax-string","--syntax-string","syntaxString"],["--oc-syntax-number","--syntax-number","syntaxNumber"],["--oc-syntax-function","--syntax-function","syntaxFunction"],["--oc-syntax-type","--syntax-type","syntaxType"],["--oc-syntax-comment","--syntax-comment","syntaxComment"],["--oc-syntax-variable","--syntax-variable","syntaxVariable"],["--oc-syntax-operator","--syntax-operator","syntaxOperator"]],Qt=(o,r)=>{r.style.colorScheme=o.mode;for(let[E,O]of u_)r.style.setProperty(E,o.tokens[O]);for(let[E,O,f]of z_){let I=o.tokens[f]??"";r.style.setProperty(E,I),r.style.setProperty(O,I)}r.style.setProperty("font-family",o.tokens.font),r.style.setProperty("font-size",o.tokens.fontSize??"0.875rem"),r.style.setProperty("line-height","1.45"),r.style.setProperty("color",o.tokens.foreground)},jo=(o,r)=>{if(Qt(o.theme,r),r.dataset)r.dataset.ocSurface=o.surface,r.dataset.ocTheme=o.theme.mode};var Zo=`
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [data-oc-scrolling] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [data-oc-scrolling] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [data-oc-scrolling]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [data-oc-scrolling] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;function Jo(o){let r=o.documentElement;if(r.hasAttribute("data-oc-scrollbar-activity"))return;r.setAttribute("data-oc-scrollbar-activity","");let E=new WeakMap;o.addEventListener("scroll",(O)=>{let f=O.target===o?r:O.target;if(!(f instanceof Element))return;if(!f.hasAttribute("data-oc-scrolling"))f.setAttribute("data-oc-scrolling","");let I=E.get(f);if(I!==void 0)clearTimeout(I);E.set(f,setTimeout(()=>{E.delete(f),f.removeAttribute("data-oc-scrolling")},1000))},{capture:!0,passive:!0})}var F_=`(${Jo.toString()})(document);`;var H_={"surface-background":"bg","surface-elevated":"elevated","surface-elevated-foreground":"elevated-fg","surface-foreground":"fg","surface-muted-foreground":"muted","surface-muted":"muted-surface","surface-subtle":"subtle","interactive-border":"border","interactive-hover":"hover","interactive-active":"active","interactive-selection":"selection","interactive-selection-foreground":"selection-fg","interactive-focus-ring":"focus",primary:"primary","primary-foreground":"primary-fg","primary-text":"primary-text","success-text":"success-text","warning-text":"warning-text","error-text":"error-text","info-text":"info-text","status-success":"success","status-warning":"warning","status-error":"error","status-info":"info","font-sans":"font","font-mono":"mono",radius:"radius"},h=(o,r)=>`var(--${o}, var(--oc-${H_[o]}, ${r}))`,_o=h("surface-background","transparent"),lo=h("surface-elevated","transparent"),ao=h("surface-elevated-foreground","inherit"),B=h("surface-foreground","inherit"),$=h("surface-muted-foreground","gray"),B_=h("surface-muted","transparent"),So=h("interactive-border","currentColor"),z=h("interactive-hover","transparent"),Ao=h("interactive-active","transparent"),qo=h("interactive-selection","transparent"),vo=h("interactive-selection-foreground","inherit"),to=h("primary","currentColor"),ot=h("primary-text","inherit"),tt=h("error-text","inherit"),K_=h("font-sans","inherit"),_t=h("font-mono","monospace"),qt=h("radius","9px"),rt=`calc(${qt} - 2px)`,jt=`calc(${qt} - 4px)`,N=(o,r,E="transparent")=>`color-mix(in srgb, ${o} ${r}%, ${E})`,Zt=`background-image: linear-gradient(${z}, ${z});`,ct=(o,r="0.5px")=>`box-shadow: inset 0 0 0 ${r} ${o}, var(--oc-sdk-field-lift);`,Et="border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);",Jt="box-shadow: var(--oc-sdk-lit);",nt=`inset 0 0.5px 0 0 ${N(B,8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`,y_=`
:root {
  --oc-sdk-edge: ${N(B,16)};
  --oc-sdk-field-bg: ${lo};
  --oc-sdk-raised-bg: ${_o};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${N(B,14)};
  --oc-sdk-field-bg: ${N(_o,50,lo)};
  --oc-sdk-raised-bg: ${lo};
  --oc-sdk-field-lift: ${nt};
  --oc-sdk-raised-lift: ${nt};
  --oc-sdk-lit: ${nt};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`,ho=(o)=>{let r=h(`status-${o}`,"currentColor");return`
.oc-sdk[data-tone="${o}"], .oc-sdk [data-tone="${o}"] { --oc-sdk-tone: ${r}; --oc-sdk-tone-text: ${h(`${o}-text`,"inherit")}; }`},c=(o)=>`calc(${o}rem / 14)`,Y_=`
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${c(8)}; height: ${c(32)}; padding: 0 ${c(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${c(6)}; height: ${c(28)}; padding: 0 ${c(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${c(4)}; height: ${c(24)}; padding: 0 ${c(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${c(14)}; height: ${c(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${c(32)}; padding: 0 ${c(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${c(8)} ${c(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${c(34)}; padding-right: ${c(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${c(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${c(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${c(24)}; height: ${c(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${c(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${c(28)}; padding: 0 ${c(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${c(2)}; min-width: ${c(160)}; max-width: calc(100vw - ${c(16)}); max-height: min(${c(320)}, calc(100vh - ${c(16)})); overflow: auto; padding: ${c(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${c(2)} ${c(2)} ${c(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${c(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${c(8)}; width: 100%; padding: ${c(6)} ${c(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${c(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${c(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${c(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${c(14)}; height: ${c(14)}; margin-top: ${c(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${c(36)}; height: ${c(20)}; --oc-sdk-thumb-travel: ${c(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${c(2)}; left: ${c(2)}; width: ${c(16)}; height: ${c(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${c(2)}; padding: ${c(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${c(6)}; height: ${c(28)}; padding: 0 ${c(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${c(1)} ${c(6)}; font-size: ${c(11)}; font-weight: 500; line-height: ${c(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${c(8)}; width: 100%; padding: ${c(6)} ${c(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${c(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${c(16)} ${c(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${c(4)}; padding: ${c(40)} ${c(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${c(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${c(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${c(16)}; height: ${c(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${c(12)}; height: ${c(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${c(12)}; padding: ${c(8)} ${c(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${c(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${c(8)}; width: 100%; margin: ${c(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${c(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${c(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${c(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${c(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${c(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${c(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${c(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${c(36)}; height: ${c(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${c(44)}; }
  .oc-sdk-check { min-height: ${c(36)}; padding: ${c(8)} 0; }
}
`,vt=`${y_}
.oc-sdk { color: ${B}; font-family: ${K_}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${Zt} }
.oc-sdk-mono { font-family: ${_t}; }
.oc-sdk-muted { color: ${$}; }
${ho("success")}${ho("warning")}${ho("error")}${ho("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${to}; --oc-sdk-tone-text: ${ot}; }

.oc-sdk-btn { border-radius: ${rt}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${jt}; }
.oc-sdk-btn[data-variant="default"] { color: ${ot}; background: ${N(to,10,_o)}; border-color: ${N(to,12)}; ${Jt} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${N(to,16,_o)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${N(to,22,_o)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${B_}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${z}, ${z}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${Ao}, ${Ao}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${ao}; ${Et} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${z}, ${z}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${Ao}, ${Ao}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${z}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${Ao}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${h("status-error","red")}; color: ${tt}; background: ${N("var(--oc-sdk-tone)",7,_o)}; border-color: ${N("var(--oc-sdk-tone)",12)}; ${Jt} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${N("var(--oc-sdk-tone)",9,_o)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${N("var(--oc-sdk-tone)",11,_o)}; box-shadow: none; }

.oc-sdk-field-note { color: ${$}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${tt}; }
.oc-sdk-input { border-radius: ${rt}; background: var(--oc-sdk-field-bg); color: ${ao}; ${ct("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${$}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${z}, ${z}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${ct(N(B,26),"1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${ct(h("status-error","red"),"1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${_t}; }

.oc-sdk-search-icon { color: ${$}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${to}; }
.oc-sdk-search-clear { border-radius: ${jt}; color: ${$}; }
.oc-sdk-search-clear:hover { background: ${z}; color: ${B}; }

.oc-sdk-trigger { border-radius: ${rt}; background: var(--oc-sdk-raised-bg); color: ${ao}; ${Et} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${z}, ${z}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${Ao}, ${Ao}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${$}; }
.oc-sdk-trigger-chevron { color: ${$}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${ao}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${lo}; background-clip: padding-box; color: ${ao}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${z}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${qo}; color: ${vo}; }
.oc-sdk-option-check { color: ${B}; }
.oc-sdk-option[data-destructive="true"] { color: ${tt}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${N(h("status-error","red"),10)}; }
.oc-sdk-option-hint { color: ${$}; }
.oc-sdk-popup-empty { color: ${$}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${So}; border-radius: 4px; color: ${B}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${N(B,60,So)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${So}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${_o}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${to}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${Zt} }
.oc-sdk-check-desc { color: ${$}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${N(B,4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${$}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${B}; }
.oc-sdk-tab[aria-selected="true"] { color: ${vo}; background: ${qo}; border-color: ${So}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${ao}; background: var(--oc-sdk-raised-bg); ${Et} }
.oc-sdk-tab-count { color: ${$}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${N(B,6)}; color: ${$}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${N("var(--oc-sdk-tone)",15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${z}; }
.oc-sdk-row[aria-selected="true"] { background: ${qo}; color: ${vo}; }
.oc-sdk-row-lead { font-family: ${_t}; color: ${$}; }
.oc-sdk-row-sub { color: ${$}; }
.oc-sdk-row-meta { color: ${$}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${$}; }

.oc-sdk-empty-body { color: ${$}; }

.oc-sdk-spinner { color: ${$}; }
.oc-sdk-spinner-ring { border-color: ${So}; border-top-color: ${to}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${N("var(--oc-sdk-tone)",10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${$}; }

.oc-sdk-separator { color: ${$}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${N(So,40)}; }

.oc-sdk-progress-label { color: ${$}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${N(B,6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${to}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${h("status-success","currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${h("success-text","inherit")}; }

.oc-sdk-text a { color: ${ot}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${N(So,60)}; }
`,w=`
${Zo}
${Y_}
${vt}`;var o_="oc-sdk-ui-style";var e=(o)=>{let r=document.getElementById(o_);if(r instanceof HTMLStyleElement){if(r.textContent!==o)r.textContent=o;return}Jo(document);let E=document.createElement("style");E.id=o_,E.textContent=o,document.head.appendChild(E)},W=(o,r)=>{let E=document.createElement(o);if(r)E.className=r;return E},no=(o)=>{let r=W("button",o);return r.type="button",r},j=(o,r)=>{let E=r??"";if(o.textContent!==E)o.textContent=E};var Q_=()=>{let o=document.createElement("span");return o.className="oc-sdk-spinner-ring",o.setAttribute("aria-hidden","true"),o},io=(o,r)=>{e(w);let E=r,O=no("oc-sdk oc-sdk-btn"),f=Q_(),I=document.createElement("span");O.append(I),o.append(O);let M=()=>{if(O.dataset.variant=E.variant??"default",O.dataset.size=E.size??"default",O.disabled=Boolean(E.disabled)||Boolean(E.loading),O.dataset.loading=E.loading?"true":"false",O.setAttribute("aria-busy",E.loading?"true":"false"),E.loading&&f.parentNode!==O)O.prepend(f);else if(!E.loading&&f.parentNode===O)f.remove();j(I,E.label)},m=()=>{if(E.disabled||E.loading)return;E.onClick()};return O.addEventListener("click",m),M(),{update:(x)=>{E={...E,...x},M()},dispose:()=>{O.removeEventListener("click",m),O.remove()}}};var k="openchamber.sdk",R=1;var Tt=128,St=65536;var mo=128;var Lo=65536;var dt=8000,At=192000,ft=120000;var t_=(o)=>{let r=[],E=0,O=0;return{push:(f)=>{r.push(f),O+=f.length;while(O-E>o&&r.length>1){let I=r.shift();O-=I?.length??0,E=0}},pull:(f)=>{let I=0;while(I<f.length&&r.length>0){let M=r[0],m=Math.min(f.length-I,M.length-E);if(f.set(M.subarray(E,E+m),I),I+=m,E+=m,E>=M.length)r.shift(),O-=M.length,E=0}f.fill(0,I)},clear:()=>{r.length=0,E=0,O=0},get size(){return O-E}}};var E_=/^[a-z][a-z0-9-]{0,39}$/;var __=(o)=>Object(o)===o&&!Array.isArray(o),Ot=(o,r)=>Object.keys(o).every((E)=>r.includes(E)),r_=(o)=>String(o)===o&&o.length>=1&&o.length<=60,c_=(o)=>String(o)===o&&o.length>=1&&o.length<=80,n_=(o)=>{if(!Array.isArray(o)||o.length>4)return!1;let r=new Set;for(let E of o){if(!__(E)||!E_.test(E.id)||!r_(E.label))return!1;if(E.disabled!==void 0&&E.disabled!==!0&&E.disabled!==!1)return!1;if(r.has(E.id))return!1;if(r.add(E.id),E.kind==="button"){if(!Ot(E,["kind","id","label","disabled"]))return!1;continue}if(E.kind!=="select"||!Ot(E,["kind","id","label","value","options","disabled"]))return!1;if(!c_(E.value)||!Array.isArray(E.options)||E.options.length<1||E.options.length>16)return!1;let O=new Set;for(let f of E.options){if(!__(f)||!Ot(f,["value","label"])||!c_(f.value)||!r_(f.label)||O.has(f.value))return!1;O.add(f.value)}if(!O.has(E.value))return!1}return!0};var T_=["{id}","{segment}","{segments+}"];var lE=new Set(T_);var S_=["turn-finished","turn-failed","permission-asked","question-asked","turn-started","session-created","session-archived","session-deleted"];var NE=new Set(S_);var Po=20000000,Xo=256;var at=(o)=>("bytes"in o)?o.bytes.byteLength:o.content.length,d_=(o,r)=>{if(o.path!==r.path||o.readOnly!==r.readOnly)return!1;if(o.encoding==="text"||r.encoding==="text")return o.encoding==="text"&&r.encoding==="text"&&o.content===r.content;if(o.bytes.byteLength!==r.bytes.byteLength)return!1;for(let E=0;E<o.bytes.byteLength;E+=1)if(o.bytes[E]!==r.bytes[E])return!1;return!0};var A_=/^[A-Za-z0-9_-]{1,80}$/;var f_=["left","right","top","bottom"];var O_=(o,r=0,E={remaining:16000})=>{if(--E.remaining<0||r>=32)return!1;if(o===null)return!0;let O=Array.isArray(o)?o:Object(o)===o?Object.values(o):[];for(let f of O)if(!O_(f,r+1,E))return!1;return!0},it=(o)=>{if(o===null||o===!0||o===!1)return!0;if(Array.isArray(o))return Object.keys(o).every((r)=>/^(0|[1-9]\d*)$/.test(r)&&Number(r)<o.length)&&o.every(it);if(Object(o)===o){let r=Object.getPrototypeOf(o);return(r===null||r===Object.prototype)&&Object.values(o).every(it)}return String(o)===o||Number.isFinite(o)},pt=(o)=>{try{if(String(o.id)!==o.id||!A_.test(o.id)||!Number.isFinite(o.anchor.x)||Math.abs(o.anchor.x)>1e5||!Number.isFinite(o.anchor.y)||Math.abs(o.anchor.y)>1e5||!Number.isFinite(o.anchor.width)||!Number.isFinite(o.anchor.height)||o.anchor.width<=0||o.anchor.height<=0||o.anchor.width>1e5||o.anchor.height>1e5||!Number.isInteger(o.width)||o.width<160||o.width>640||!Number.isInteger(o.height)||o.height<48||o.height>480||o.side!==void 0&&!f_.includes(o.side)||o.focus!==void 0&&o.focus!==!0&&o.focus!==!1||!O_(o.data)||!it(o.data))return!1;return JSON.stringify(o.data).length<=16000}catch{return!1}};var a_=/^[0-9a-f]{7,64}$/i,i_=(o)=>a_.test(o),kt=255,p_=(o,r,E)=>({openCommit:(O)=>i_(O)?o({channel:k,v:R,type:"open-commit",id:r(),payload:{sha:O}}):E("Commit id must be 7 to 64 hex characters."),openWalkthrough:({base:O})=>{let f=O.trim();if(!f||f.length>kt)return E(`Base must contain 1 to ${kt} characters.`);return o({channel:k,v:R,type:"open-walkthrough",id:r(),payload:{base:f}})}});var st=2000;var R_=["file","directory","other","missing"],Ut=(o)=>Boolean(o&&"sessionId"in o),It=(o)=>Boolean(o&&"sent"in o&&!("sessionId"in o));var Vo=500,Do=32000,s_=16000,U_=128,I_=200,x_=2000,M_=16000,b_=80,C_=200,h_=16000;var l_=2000;var xt=20000,wo=1024,eo=2000000;var Wo=64000,uo=8000,Mt=4000;var bt=960000;var $_=999,N_=1e4,xo=500,G_=["HOST_UNAVAILABLE","HOST_TIMEOUT","HOST_REJECTED","DISCONNECTED","DISABLED","BAD_PATH","NO_INTEGRATION","NO_SERVICE","SERVICE_FAILED","REQUEST_FAILED","RESPONSE_TOO_LARGE","NO_SESSION","SESSION_BUSY","NOT_GRANTED","NO_DIRECTORY","NOT_FOUND","FILE_TOO_LARGE","DENIED","NO_MODEL","MODEL_FAILED","UNSUPPORTED"],g_=["stopped","starting","ready","failed"],or=new Set(G_),m_=(o)=>or.has(o),L_=(o)=>o&&m_(o)?o:"HOST_REJECTED",po=(o)=>{if(o===void 0)return!1;if(o===null||o===!0||o===!1)return!0;if(String(o)===o)return!0;if(Number(o)===o)return Number.isFinite(o);if(Array.isArray(o))return o.every(po);if(Object(o)===o)return Object.values(o).every(po);return!1},P_=(o)=>po(o)&&JSON.stringify(o).length<=h_,k_=(o)=>o?.trim().slice(0,C_)??"",ko=(o)=>{let r=o.id.trim().slice(0,U_),E=o.title.trim().slice(0,I_),O=o.url.trim().slice(0,x_),f=o.text?.trim().slice(0,M_),I=o.author?.trim().slice(0,b_),M=o.kind==="pull"?"pull":"issue",m={providerId:o.providerId.trim(),id:r,title:E||r,url:O,kind:M};if(f)m.text=f;if(I)m.author=I;if(M==="pull"){let x=k_(o.branches?.head),F=k_(o.branches?.base);if(x&&F)m.branches={head:x,base:F}}if(P_(o.data))m.data=o.data;return m},Ct=(o)=>{let r=ko(o);if(o.projectId)r.projectId=o.projectId;if(o.navigation)r.navigation=o.navigation;if(o.worktree)r.worktree=o.worktree;return r},ht=(o)=>{let r={text:o.text.trim().slice(0,s_)};if(o.send)r.send=!0;return r},lt=(o)=>{if(o===null||!Number.isFinite(o))return null;return Math.min($_,Math.max(0,Math.round(o)))},$t=(o)=>{if(!Number.isFinite(o))return 0;return Math.min(N_,Math.max(0,Math.ceil(o)))};var Ro=(o)=>o.length>0&&o.length<=wo&&!o.includes("\x00")&&!o.includes("\\");var zo=(o)=>{if(!o.startsWith("/")||o.includes("\x00")||o.includes("\\")||o.includes("://"))return!1;if(o.length>l_)return!1;return!o.split("/").some((E)=>E==="."||E==="..")},tr=new Set(g_),Nt=(o)=>Boolean(o&&"status"in o&&tr.has(String(o.status))&&!("body"in o)),Fo=(o)=>Boolean(o&&"status"in o&&"body"in o&&Number.isInteger(o.status)),Gt=(o)=>Boolean(o&&"content"in o&&String(o.content)===o.content),gt=(o)=>Boolean(o&&"written"in o&&o.written===!0),mt=(o)=>Boolean(o&&"entries"in o&&Array.isArray(o.entries)),_r=new Set(R_),Lt=(o)=>Boolean(o&&"kind"in o&&"size"in o&&_r.has(String(o.kind))&&Number.isFinite(o.size)),Pt=(o)=>Boolean(o&&"text"in o&&String(o.text)===o.text&&!("status"in o)),rr=new Set(["workspace","shells","ready","directory","session","connection","settings","session-lifecycle","item","resolve","action","service-event","status-control-event","popover-closed","file-open","file-snapshot","file-saved","generate-late","microphone-audio","microphone-ended"]),cr=(o)=>Object(o)===o?o:null,Rt=(o)=>String(o)===o&&o.length>0,Er=(o)=>{if(!Rt(o.id))return null;if(o.ok===!0){let r={channel:k,v:R,type:"result",id:o.id,ok:!0};if(Object(o.payload)===o.payload)r.payload=o.payload;return r}if(o.ok===!1&&Rt(o.error))return{channel:k,v:R,type:"result",id:o.id,ok:!1,error:o.error,code:L_(Rt(o.code)?o.code:void 0)};return null},Xt=(o)=>{let r=cr(o);if(!r||r.channel!==k||r.v!==R)return null;if(r.type==="result")return Er(r);if(!rr.has(String(r.type))||Object(r.payload)!==r.payload)return null;return r};var X_=(o)=>("key"in o)&&("metaKey"in o)&&("ctrlKey"in o),nr=(o)=>(o.metaKey||o.ctrlKey)&&!o.altKey&&!o.shiftKey&&o.key.toLowerCase()==="s";class d extends Error{code;constructor(o,r){super(r);this.name="HostRequestError",this.code=o}}var V_=()=>Promise.reject(new d("BAD_PATH",'Request path must start with "/" and stay on the declared origin.')),Ho=()=>Promise.reject(new d("BAD_PATH",`File path must be 1 to ${wo} characters without NUL or backslash.`)),Bo=(o)=>{if(o===void 0)return;if(Object(o)!==o||Array.isArray(o)||o.scope!==void 0&&o.scope!=="instance"&&o.scope!=="device")throw new d("HOST_REJECTED",'Storage scope must be "instance" or "device".');return o.scope==="device"?"device":void 0},a=(o)=>{return o.value+=1,`oc-${o.value}`},Vt=(o={})=>{let r=o.target??("window"in globalThis?window:null);if(!r)throw new d("HOST_UNAVAILABLE","No window. connectHost runs in a browser frame.");let E=o.acceptSource??((t)=>t===r.parent),O=o.requestTimeoutMs??xt,f=new Set,I=new Set,M=new Set,m=new Set,x=new Set,F=new Set,V=new Set,Z=new Set,Y=new Set,L=new Set,X=new Set,ro=new Set,K=[],q=null,v=null,To=new Set,J=new Set,co=null,Eo=null,fo=!1,i=new Map,p=new Map,G=new Map,P=!1,S={value:0},A=null,oo=null,so=!1,Uo=!1,Dt=null,H=null,wt=(t)=>{if(!t)return null;return{sessionId:t.id,phase:t.busy?"started":"completed"}},u=(t)=>{r.parent.postMessage(t,"*")},et=()=>{if(P||r.parent===r||ro.size===0||A?.features?.lateGenerateResults!==!0)return;u({channel:k,v:R,type:"generate-late-listen"})},b=(t,_)=>{for(let T of t)try{T(_)}catch(n){console.error(n)}},Wt=(t)=>{if(!(t instanceof MessageEvent))return;if(!E(t.source))return;let _=Xt(t.data);if(!_)return;if(_.type==="workspace"){let n=p.get(_.payload.subscriptionId);if(n)b([n],_.payload.snapshot);return}if(_.type==="shells"){let n=G.get(_.payload.subscriptionId);if(n)b([n],_.payload.snapshot);return}if(_.type==="microphone-audio"){H?.queue.push(_.payload.samples);return}if(_.type==="microphone-ended"){let n=H;if(!n)return;H=null,n.release(),b(n.endedListeners,_.payload.reason);return}if(_.type==="ready"){if(A=_.payload,oo=wt(_.payload.session),b(f,_.payload),b(I,_.payload.directory),b(M,_.payload.session),oo)b(m,oo);if(b(x,_.payload.connection),b(F,_.payload.settings),b(V,_.payload.item),_.payload.block)b(Z,_.payload.block);et();return}if(_.type==="service-event"){b(Y,_.payload);return}if(_.type==="generate-late"){if(ro.size===0)K.push(_.payload);else b(ro,_.payload);return}if(_.type==="directory"){if(A)A={...A,directory:_.payload.directory};b(I,_.payload.directory);return}if(_.type==="session"){if(A)A={...A,session:_.payload.session};if(!_.payload.session)oo=null;else if(oo?.sessionId!==_.payload.session.id)oo=wt(_.payload.session);b(M,_.payload.session);return}if(_.type==="session-lifecycle"){oo=_.payload,b(m,_.payload);return}if(_.type==="connection"){if(A)A={...A,connection:_.payload.connection};b(x,_.payload.connection);return}if(_.type==="settings"){if(A)A={...A,settings:_.payload.settings};b(F,_.payload.settings);return}if(_.type==="item"){if(A)A={...A,item:_.payload.item};b(V,_.payload.item);return}if(_.type==="status-control-event"){b(L,_.payload);return}if(_.type==="popover-closed"){b(X,_.payload);return}if(_.type==="action"){let n=(U)=>{if(!P)u({channel:k,v:R,type:"action-result",id:_.id,payload:U})},s=v;if(!s){n({ok:!1,error:"This extension does not handle background actions."});return}Promise.resolve().then(()=>s(_.payload)).then(()=>n({ok:!0}),(U)=>{let C=(U instanceof Error?U.message:String(U)).trim();n({ok:!1,error:(C||"Action failed.").slice(0,xo)})});return}if(_.type==="file-open"){let n=_.payload;if(Eo&&d_(Eo,n))return;Eo=n,b(To,_.payload);return}if(_.type==="file-saved"){b(J,_.payload.version);return}if(_.type==="file-snapshot"){let n=(C)=>{if(!P)u({channel:k,v:R,type:"file-snapshot-result",id:_.id,payload:C})},s=(C)=>n({error:(C.trim()||"Could not read the edited file.").slice(0,xo)}),U=co;if(!U){s("This extension does not edit files.");return}Promise.resolve().then(()=>U(_.payload.purpose)).then((C)=>{if(at(C)>Po){s(`The file is over ${Po} ${"bytes"in C?"bytes":"characters"}.`);return}if(C.version.length>Xo){s(`The snapshot version is over ${Xo} characters.`);return}n({snapshot:"bytes"in C?{bytes:C.bytes,version:C.version}:{content:C.content,version:C.version}})},(C)=>s(C instanceof Error?C.message:String(C)));return}if(_.type==="resolve"){let n=(U)=>{u({channel:k,v:R,type:"resolve-result",id:_.id,payload:U})},s=q;if(!s){n({error:"This extension does not resolve commands."});return}Promise.resolve().then(()=>s(_.payload)).then((U)=>n({item:U?ko(U):null}),(U)=>{let C=(U instanceof Error?U.message:String(U)).trim();n({error:(C||"Command failed.").slice(0,xo)})});return}let T=i.get(_.id);if(!T)return;if(clearTimeout(T.timer),i.delete(_.id),_.ok){T.resolve(_.payload);return}T.reject(new d(_.code,_.error))};r.addEventListener("message",Wt),u({channel:k,v:R,type:"hello"});let D=(t,_=O)=>{if(P||r.parent===r)return Promise.reject(new d("HOST_UNAVAILABLE","No host frame. This page is not in an iframe."));return new Promise((T,n)=>{let s=setTimeout(()=>{i.delete(t.id),n(new d("HOST_TIMEOUT","Host did not answer in time."))},_);i.set(t.id,{resolve:T,reject:n,timer:s}),u(t)})},g=(t)=>D(t).then(()=>{return}),l={channel:k,v:R},Ko=(t)=>{if(!P&&r.parent!==r)u(t)},ut=()=>Ko({...l,type:"file-save"}),yo=()=>{if(!P&&r.parent!==r)u({...l,type:"microphone-close",id:a(S)})},e_=async()=>{if(H)throw new d("HOST_REJECTED","The microphone is already open in this frame.");if(A?.features?.microphone!==!0)throw new d("UNSUPPORTED","This OpenChamber cannot share the microphone with extensions.");let t=globalThis.AudioContext;if(typeof t!=="function")throw new d("UNSUPPORTED","This frame has no Web Audio.");let _=new t;if(_.sampleRate<dt||_.sampleRate>At)throw _.close().catch(()=>{return}),new d("UNSUPPORTED",`Audio at ${_.sampleRate} Hz is not supported.`);let T=_.state==="suspended"?_.resume().catch(()=>{return}):void 0,n=t_(Math.round(_.sampleRate/4)),s=_.createScriptProcessor(1024,1,1);s.onaudioprocess=(y)=>n.pull(y.outputBuffer.getChannelData(0));let U=_.createMediaStreamDestination();s.connect(U);let C=new Set,Oo={queue:n,endedListeners:C,release:()=>{s.onaudioprocess=null,s.disconnect(),n.clear();for(let y of U.stream.getTracks())y.stop();_.close().catch(()=>{return})}};H=Oo;try{let y=await D({...l,type:"microphone-open",id:a(S),payload:{sampleRate:_.sampleRate}},ft);if(!y||!("opened"in y)||y.opened!==!0)throw new d("HOST_REJECTED","Host did not open the microphone.");if(await T,H!==Oo)throw new d("DISCONNECTED","The microphone closed while it was opening.")}catch(y){if(H===Oo)H=null;throw Oo.release(),yo(),y}return{stream:U.stream,close:()=>{if(H!==Oo)return;H=null,Oo.release(),yo()},onEnded:(y)=>{return C.add(y),()=>{C.delete(y)}}}},zt=(t)=>{if(!X_(t)||!nr(t))return;t.preventDefault(),ut()},Ft=(t)=>{if(!X_(t)||t.key!=="Escape"||A?.surface!=="popover"||!A.popover)return;t.preventDefault(),yt(A.popover.id,"escape").catch(()=>{return})},Mo=()=>{let t=A?.surface==="popover"?A.popover:void 0;if(!t)return;let _=so||Uo;if(Dt===_)return;Dt=_,Yt(t.id,_).catch(()=>{return})},bo=()=>{if(A?.surface!=="popover"||so)return;so=!0,Mo()},Ht=(t)=>{if(A?.surface!=="popover"||t.relatedTarget!==null||!so)return;so=!1,Mo()},Bt=()=>{if(A?.surface!=="popover"||Uo)return;Uo=!0,Mo()},Kt=()=>{if(A?.surface!=="popover"||!Uo)return;Uo=!1,Mo()},Q=(t,_=1024)=>{if(!t.trim()||t.length>_)throw new d("HOST_REJECTED",`Identity must contain 1 to ${_} characters.`)},Yo=async(t)=>{if(t.kind!=="projects")Q(t.projectId);let _=await D({...l,type:"workspace-read",id:a(S),payload:t});if(!_||!("kind"in _)||!("state"in _)||_.kind!==t.kind)throw new d("HOST_REJECTED","Host did not return workspace data.");return _},Qo=async(t,_)=>{if(t.kind!=="projects")Q(t.projectId);let T=a(S);p.set(T,_);try{await g({...l,type:"workspace-subscribe",id:a(S),payload:{subscriptionId:T,query:t}})}catch(n){if(p.delete(T),!P)u({...l,type:"workspace-unsubscribe",id:a(S),payload:{subscriptionId:T}});throw n}return()=>{if(!p.delete(T)||P)return;u({...l,type:"workspace-unsubscribe",id:a(S),payload:{subscriptionId:T}})}},W_=async(t,_)=>{if(t.kind==="session")Q(t.sessionId);if(t.kind==="project")Q(t.projectId);let T=a(S);G.set(T,_);try{await g({...l,type:"shells-subscribe",id:a(S),payload:{subscriptionId:T,scope:t}})}catch(n){if(G.delete(T),!P)u({...l,type:"shells-unsubscribe",id:a(S),payload:{subscriptionId:T}});throw n}return()=>{if(!G.delete(T)||P)return;u({...l,type:"shells-unsubscribe",id:a(S),payload:{subscriptionId:T}})}},Co=async(t)=>{if("key"in t&&(t.key.length===0||t.key.length>Tt))throw new d("HOST_REJECTED","Storage key must contain 1 to 128 characters.");if(t.op==="set"&&!po(t.value))throw new d("HOST_REJECTED","Storage values must be JSON.");if(t.op==="set"&&new TextEncoder().encode(JSON.stringify(t.value)).length>St)throw new d("HOST_REJECTED","Storage value exceeds 64 KiB.");if(t.scope==="device"&&A?.features?.deviceStorage!==!0)throw new d("UNSUPPORTED","This host does not support device storage.");let _=await D({...l,type:"storage",id:a(S),payload:t});if(!_||!("storage"in _)||_.op!==t.op)throw new d("HOST_REJECTED","Host did not return storage data.");return _},yt=(t,_)=>A?.features?.popovers!==!0&&!(A?.surface==="popover"&&A.popover?.id===t)?Promise.reject(new d("UNSUPPORTED","This host does not support popovers.")):g({...l,type:"popover-close",id:a(S),payload:_?{id:t,reason:_}:{id:t}}),Yt=(t,_)=>A?.features?.popovers!==!0&&!(A?.surface==="popover"&&A.popover?.id===t)?Promise.reject(new d("UNSUPPORTED","This host does not support popovers.")):g({...l,type:"popover-anchor",id:a(S),payload:{id:t,active:_}});return r.addEventListener("keydown",Ft,!0),r.addEventListener("pointerover",bo),r.addEventListener("pointermove",bo),r.addEventListener("pointerout",Ht),r.addEventListener("focus",Bt),r.addEventListener("blur",Kt),{onAction:(t)=>{return v=t,()=>{if(v===t)v=null}},listProjects:async()=>{let t=await Yo({kind:"projects"});if(t.kind!=="projects")throw new d("HOST_REJECTED","Expected projects.");return t},listWorktrees:async(t)=>{let _=await Yo({kind:"worktrees",projectId:t});if(_.kind!=="worktrees")throw new d("HOST_REJECTED","Expected worktrees.");return _},listSessions:async(t)=>{let _=await Yo({kind:"sessions",projectId:t});if(_.kind!=="sessions")throw new d("HOST_REJECTED","Expected sessions.");return _},onProjects:(t)=>Qo({kind:"projects"},(_)=>{if(_.kind==="projects")t(_)}),onWorktrees:(t,_)=>Qo({kind:"worktrees",projectId:t},(T)=>{if(T.kind==="worktrees")_(T)}),onSessions:(t,_)=>Qo({kind:"sessions",projectId:t},(T)=>{if(T.kind==="sessions")_(T)}),onRunningShells:(t,_)=>W_(t,_),readShellOutput:async(t,_)=>{Q(t,mo);let T=_?.cursor;if(T!==void 0&&(!Number.isInteger(T)||T<0))throw new d("HOST_REJECTED","Shell output cursor must be a non-negative integer.");let n=_?.tailBytes;if(n!==void 0&&(!Number.isInteger(n)||n<1||n>Lo))throw new d("HOST_REJECTED",`Shell output tailBytes must be an integer between 1 and ${Lo}.`);let U=await D({...l,type:"shell-output",id:a(S),payload:{shellId:t,cursor:T,tailBytes:n}});if(!U||typeof U.output!=="string"||!Number.isFinite(U.cursor))throw new d("HOST_REJECTED","Host did not return shell output.");return U},stopShell:async(t)=>{if(Q(t,mo),(await D({...l,type:"shell-stop",id:a(S),payload:{shellId:t}}))?.stopped!==!0)throw new d("HOST_REJECTED","Host did not stop the shell.");return{stopped:!0}},openSession:async(t)=>{Q(t),await g({...l,type:"open-session",id:a(S),payload:{sessionId:t}})},storage:{get:async(t,_)=>{let T=Bo(_),n={op:"get",key:t};if(T)n.scope=T;let s=await Co(n);return s.op==="get"&&s.found?s.value:void 0},set:async(t,_,T)=>{let n=Bo(T),s={op:"set",key:t,value:_};if(n)s.scope=n;await Co(s)},delete:async(t,_)=>{let T=Bo(_),n={op:"delete",key:t};if(T)n.scope=T;await Co(n)},keys:async(t)=>{let _=Bo(t),T={op:"keys"};if(_)T.scope=_;let n=await Co(T);if(n.op!=="keys")throw new d("HOST_REJECTED","Expected storage keys.");return n.keys}},onReady:(t)=>{if(f.add(t),A)t(A);return()=>{f.delete(t)}},onDirectory:(t)=>{if(I.add(t),A)t(A.directory);return()=>{I.delete(t)}},onSession:(t)=>{if(M.add(t),A)t(A.session);return()=>{M.delete(t)}},onSessionLifecycle:(t)=>{if(m.add(t),oo)t(oo);return()=>{m.delete(t)}},onConnection:(t)=>{if(x.add(t),A)t(A.connection);return()=>{x.delete(t)}},onSettings:(t)=>{if(F.add(t),A)t(A.settings);return()=>{F.delete(t)}},onItem:(t)=>{if(V.add(t),A)t(A.item);return()=>{V.delete(t)}},onBlock:(t)=>{if(Z.add(t),A?.block)t(A.block);return()=>{Z.delete(t)}},onServiceEvent:(t)=>{return Y.add(t),()=>{Y.delete(t)}},onStatusControl:(t)=>{return L.add(t),()=>{L.delete(t)}},onPopoverClosed:(t)=>{return X.add(t),()=>{X.delete(t)}},setStatusControls:(t)=>{if(A?.features?.statusControls!==!0)return Promise.reject(new d("UNSUPPORTED","This host does not support status controls."));if(!n_(t))return Promise.reject(new d("HOST_REJECTED","Status controls must have unique bounded ids and valid selected options."));return g({...l,type:"status-controls",id:a(S),payload:{controls:t}})},openPopover:(t)=>{if(A?.features?.popovers!==!0)return Promise.reject(new d("UNSUPPORTED","This host does not support popovers."));if(!pt(t))return Promise.reject(new d("HOST_REJECTED","Popover requests need bounded geometry and JSON data."));return g({...l,type:"popover-open",id:a(S),payload:t})},closePopover:yt,setPopoverAnchorActive:Yt,onResolve:(t)=>{return q=t,()=>{if(q===t)q=null}},toast:(t)=>{let _=t.message.trim();if(!_||_.length>Vo)return Promise.reject(new d("HOST_REJECTED",`Toast message must contain 1 to ${Vo} characters.`));if(t.copy&&t.copy!==!0&&(!t.copy.text.length||t.copy.text.length>Do))return Promise.reject(new d("HOST_REJECTED",`Toast copy text must contain 1 to ${Do} characters.`));return g({channel:k,v:R,type:"toast",id:a(S),payload:{...t,message:_}})},openUrl:(t)=>g({channel:k,v:R,type:"open-url",id:a(S),payload:{url:t}}),...p_(g,()=>a(S),(t)=>Promise.reject(new d("HOST_REJECTED",t))),answerBlock:(t)=>g({channel:k,v:R,type:"block-answer",id:a(S),payload:{text:t.trim().slice(0,st)}}),openSurface:(t)=>g({channel:k,v:R,type:"open-surface",id:a(S),payload:{surfaceId:t}}),writeClipboard:(t)=>g({channel:k,v:R,type:"clipboard-write",id:a(S),payload:{text:t}}),compose:(t)=>g({channel:k,v:R,type:"compose",id:a(S),payload:t}),attach:(t)=>g({channel:k,v:R,type:"attach",id:a(S),payload:ko(t)}),startSession:async(t)=>{if(t.projectId!==void 0)Q(t.projectId);let _=t.worktree;if(_&&_!==!0)if(_.kind==="existing")Q(_.directory);else{if(_.name!==void 0)Q(_.name,200);if(_.baseBranch!==void 0)Q(_.baseBranch,200)}let T=await D({channel:k,v:R,type:"start-session",id:a(S),payload:Ct(t)},o.requestTimeoutMs??180000);if(!Ut(T))throw new d("HOST_REJECTED","Host did not return a session.");return T},prompt:(t)=>D({channel:k,v:R,type:"prompt",id:a(S),payload:ht(t)}).then((_)=>{if(!It(_))throw new d("HOST_REJECTED","Host did not return a prompt result.");return _}),sessionLink:(t)=>g({channel:k,v:R,type:"session-link",id:a(S),payload:ko(t)}),close:()=>g({channel:k,v:R,type:"close",id:a(S)}),oauthStart:()=>g({channel:k,v:R,type:"oauth-start",id:a(S)}),oauthDisconnect:()=>g({channel:k,v:R,type:"oauth-disconnect",id:a(S)}),request:(t)=>(zo(t.path)?D({channel:k,v:R,type:"request",id:a(S),payload:t}):V_()).then((_)=>{if(!Fo(_))throw new d("HOST_REJECTED","Host request result was empty.");return _}),serviceRequest:(t)=>(zo(t.path)?D({channel:k,v:R,type:"service-request",id:a(S),payload:t}):V_()).then((_)=>{if(!Fo(_))throw new d("HOST_REJECTED","Host service request result was empty.");return _}),serviceStatus:()=>D({channel:k,v:R,type:"service-status",id:a(S)}).then((t)=>{if(!Nt(t))throw new d("HOST_REJECTED","Host did not return service status.");return t}),readFile:(t)=>(Ro(t)?D({channel:k,v:R,type:"file-read",id:a(S),payload:{path:t}}):Ho()).then((_)=>{if(!Gt(_))throw new d("HOST_REJECTED","Host did not return file content.");return _}),writeFile:(t,_)=>{if(!Ro(t))return Ho();if(_.length>eo)return Promise.reject(new d("FILE_TOO_LARGE",`Content is over ${eo} characters.`));return D({channel:k,v:R,type:"file-write",id:a(S),payload:{path:t,content:_}}).then((T)=>{if(!gt(T))throw new d("HOST_REJECTED","Host did not confirm the write.");return T})},listDir:(t)=>(Ro(t)?D({channel:k,v:R,type:"file-list",id:a(S),payload:{path:t}}):Ho()).then((_)=>{if(!mt(_))throw new d("HOST_REJECTED","Host did not return directory entries.");return _}),stat:(t)=>(Ro(t)?D({channel:k,v:R,type:"file-stat",id:a(S),payload:{path:t}}):Ho()).then((_)=>{if(!Lt(_))throw new d("HOST_REJECTED","Host did not return file status.");return _}),generate:(t)=>{let _=t.prompt.trim(),T=t.system?.trim();if(_.length===0||_.length>Wo)return Promise.reject(new d("HOST_REJECTED",`Prompt must be 1 to ${Wo} characters.`));if(T!==void 0&&(T.length===0||T.length>uo))return Promise.reject(new d("HOST_REJECTED",`System prompt must be 1 to ${uo} characters.`));let n=t.maxOutputTokens===void 0?void 0:Math.min(Mt,Math.max(1,Math.floor(t.maxOutputTokens)));if(n!==void 0&&!Number.isFinite(n))return Promise.reject(new d("HOST_REJECTED","maxOutputTokens must be a number."));let s={prompt:_};if(T!==void 0)s.system=T;if(n!==void 0)s.maxOutputTokens=n;return D({channel:k,v:R,type:"generate",id:a(S),payload:s},o.requestTimeoutMs??bt).then((U)=>{if(!Pt(U))throw new d("HOST_REJECTED","Host did not return generated text.");return U})},onLateGenerateResult:(t)=>{ro.add(t);for(let _ of K.splice(0))b([t],_);return et(),()=>{ro.delete(t)}},openMicrophone:e_,setBadge:(t)=>g({channel:k,v:R,type:"badge",id:a(S),payload:{count:lt(t)}}),setHeight:(t)=>g({channel:k,v:R,type:"resize",id:a(S),payload:{height:$t(t)}}),onFileOpen:(t)=>{if(To.add(t),!fo)fo=!0,r.addEventListener("keydown",zt,!0);if(Eo)t(Eo);return()=>{To.delete(t)}},onFileSnapshot:(t)=>{return co=t,()=>{if(co===t)co=null}},onFileSaved:(t)=>{return J.add(t),()=>{J.delete(t)}},reportFileChange:(t)=>Ko({...l,type:"file-change",payload:{dirty:t.dirty,edited:t.edited}}),requestFileSave:ut,reportFileUnsupported:()=>Ko({...l,type:"file-unsupported"}),dispose:()=>{for(let t of p.keys())u({...l,type:"workspace-unsubscribe",id:a(S),payload:{subscriptionId:t}});p.clear();for(let t of G.keys())u({...l,type:"shells-unsubscribe",id:a(S),payload:{subscriptionId:t}});if(G.clear(),H)yo(),H.release(),H=null;if(P=!0,q=null,v=null,co=null,To.clear(),J.clear(),fo)r.removeEventListener("keydown",zt,!0);r.removeEventListener("message",Wt),r.removeEventListener("keydown",Ft,!0),r.removeEventListener("pointerover",bo),r.removeEventListener("pointermove",bo),r.removeEventListener("pointerout",Ht),r.removeEventListener("focus",Bt),r.removeEventListener("blur",Kt);for(let t of i.values())clearTimeout(t.timer),t.reject(new d("HOST_UNAVAILABLE","Host client was disposed."));i.clear(),f.clear(),I.clear(),M.clear(),m.clear(),x.clear(),F.clear(),V.clear(),Z.clear(),Y.clear(),L.clear(),X.clear(),ro.clear(),K.length=0}}};var D_=["browser.open","browser.snapshot","browser.click","browser.type","browser.select","browser.scroll","browser.back","browser.forward","browser.inspect","browser.capture","browser.resize","browser.close"];var QE=new Set(D_);var w_=["none","agent","user"];var ZE=new Set(w_);var Tr={openrouter:"OpenRouter API 金鑰",typesafe:"TypeSafe API 金鑰",zen:"OpenCode Zen API 金鑰",custom:"自訂 API 金鑰"};function Sr(o){let r=document.querySelector("#settings-form"),E=document.querySelector("#provider-choice"),O=document.querySelector("#provider-fields"),f=document.querySelector("#continuation-limit"),I=document.querySelector("#settings-message"),M=document.querySelector("#reload-settings"),m=0,x=null,F=!1,V,Z,Y,L,X,ro=io(document.querySelector("#save-settings"),{label:"儲存設定",size:"xs",disabled:!0,onClick:fo});function K(i,p=!1){I.textContent=i,I.dataset.error=String(p)}function q(i,p){let G=document.createElement("div"),P=document.createElement("label");return p.id=`susume-setting-${++m}`,P.htmlFor=p.id,P.textContent=i,G.append(P,p),O.append(G),G}function v(i,p,G="",P=""){let S=document.createElement("input");return S.type=p,S.value=G,S.placeholder=P,S.maxLength=2000,S.autocomplete=p==="password"?"new-password":"off",S.spellcheck=!1,q(i,S),S}function To(){O.replaceChildren(),V=Z=Y=X=void 0,L=void 0;let i=E.value;if(!x||!i)return;if(i==="custom")Z=v("端點網址","url",x.custom.url,x.custom.privateUrl?"沿用已儲存的網址":"https://jev.example.com/v1/systemone"),Z.required=!x.custom.privateUrl,Y=v("模型 ID","text",x.custom.model,"jev-latest"),Y.required=!0,Y.maxLength=200,L=document.createElement("select"),L.add(new Option("無認證","none")),L.add(new Option("Bearer API 金鑰","bearer")),L.value=x.custom.auth,q("認證方式",L);if(V=v(Tr[i],"password","",x.keys[i]?"已儲存，留空保留":"輸入 API 金鑰"),x.keys[i]){X=document.createElement("input"),X.type="checkbox";let p=q("清除已儲存的金鑰",X);p.classList.add("clear-key"),p.prepend(X),X.addEventListener("change",()=>{if(X?.checked){if(V.value="",L)L.value="none",L.dispatchEvent(new Event("change"))}if(V)V.disabled=!!X?.checked})}if(L){let p=V,G=L,P=()=>{if(p.parentElement.hidden=G.value==="none",p.parentElement.hidden)p.value=""};L.addEventListener("change",()=>{if(G.value==="bearer"&&X)X.checked=!1,p.disabled=!1;P()}),P()}}function J(i){if(F=i,E.disabled=f.disabled=i||!x,O.querySelectorAll("input,select").forEach((p)=>{p.disabled=i}),V&&X?.checked)V.disabled=!0;M.disabled=i,ro.update({disabled:i||!x||!E.value})}function co(i){if(x=i,i.source===null&&!E.querySelector('option[value=""]')){let p=new Option("請選擇判定來源","");p.disabled=!0,p.hidden=!0,E.prepend(p)}E.value=i.source??"",f.value=String(i.maxContinuations),To()}async function Eo(){if(F)return;J(!0),M.hidden=!0,K("讀取設定…");try{let i=await o.serviceRequest({method:"GET",path:"/settings"});if(i.status!==200)throw Error();let p=JSON.parse(i.body);co(p),M.hidden=!p.warning,K(p.warning??"",!!p.warning)}catch{M.hidden=!1,K("無法讀取設定。",!0)}finally{J(!1)}}E.addEventListener("change",()=>{To(),J(F),K(x?.warning??"",!!x?.warning)}),o.onReady((i)=>{if(jo(i,document.documentElement),!x)Eo()}),M.addEventListener("click",()=>void Eo()),r.addEventListener("keydown",(i)=>{if(i.key==="Enter"&&!i.isComposing&&i.target instanceof HTMLInputElement)i.preventDefault(),fo()});function fo(){if(!x||F||!E.value)return;if(!r.reportValidity())return;let i={revision:x.revision,source:E.value,maxContinuations:f.valueAsNumber,...X?.checked?{clearKey:!0}:{},...V?.value&&L?.value!=="none"?{key:V.value}:{},...Z&&Y&&L?{customUrl:Z.value,customModel:Y.value,customAuth:L.value}:{}};(async()=>{J(!0),K("儲存中…");try{let p=await o.serviceRequest({method:"POST",path:"/settings",body:JSON.stringify(i)}),G=JSON.parse(p.body);if(p.status!==200){M.hidden=p.status!==409&&!x.warning,K(G.note??"無法儲存設定。",!0);return}co(G),M.hidden=!0,K(G.warning?"已儲存。"+G.warning:"已儲存。",!!G.warning)}catch{K("無法儲存設定。",!0)}finally{J(!1)}})()}}Sr(Vt());})();
