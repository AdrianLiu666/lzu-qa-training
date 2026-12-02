(() => {
'use strict';
const unsafe=document.getElementById('unsafe'),safe=document.getElementById('safe'),status=document.getElementById('status');
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// Fixed teaching string only. Both frames are opaque-origin sandboxes with no network permissions.
const payload='<script>document.getElementById("marker").textContent="脚本已执行";</script>';
const shell=body=>`<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline';"><style>body{font:16px system-ui;padding:8px}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><h3 id="marker">脚本未执行</h3>${body}`;
function reset(){unsafe.srcdoc=shell('<p>等待运行</p>');safe.srcdoc=shell('<p>等待运行</p>');status.textContent='尚未运行，请先说自己的预期。';}
document.getElementById('run').addEventListener('click',()=>{unsafe.srcdoc=shell(payload);safe.srcdoc=shell('<pre>'+escapeText(payload)+'</pre>');status.textContent='已加载固定样例。分别观察两个沙盒中的执行标记；不作为项目漏洞证据。';});
document.getElementById('reset').addEventListener('click',reset);reset();
})();
