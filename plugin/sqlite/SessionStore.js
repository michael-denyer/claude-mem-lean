var __CM_FILENAME__ = typeof __filename !== "undefined" ? __filename : require("node:path").resolve(process.argv[1] || "");
var __CM_DIRNAME__ = typeof __dirname !== "undefined" ? __dirname : require("node:path").dirname(__CM_FILENAME__);
var __IMPORT_META_URL__ = require("node:url").pathToFileURL(__CM_FILENAME__).href;
"use strict";var ht=Object.defineProperty;var Rr=Object.getOwnPropertyDescriptor;var hr=Object.getOwnPropertyNames;var Ar=Object.prototype.hasOwnProperty;var Nr=(t,e)=>{for(var s in e)ht(t,s,{get:e[s],enumerable:!0})},Or=(t,e,s,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of hr(e))!Ar.call(t,r)&&r!==s&&ht(t,r,{get:()=>e[r],enumerable:!(n=Rr(e,r))||n.enumerable});return t};var Ir=t=>Or(ht({},"__esModule",{value:!0}),t);var Bi={};Nr(Bi,{SessionStore:()=>ns,rollupObservationFileLists:()=>gr,splitTurnDiscoveryTokens:()=>ss});module.exports=Ir(Bi);var br=new Set,Cr=0;function oe(t,e,s="additive",n){Cr++;for(let r of br)r({scope:t,reason:e,kind:s,...n?{changes:n}:{}})}var ts=require("bun:sqlite"),Ce=require("crypto");var x=require("path"),ps=require("os"),Je=require("fs"),ms=require("url");var Es=require("fs"),us=require("os"),It=require("path");var L=require("fs"),os=require("crypto"),B=require("path");var Lr=null;function Dr(t){return(Lr??process.stderr.write.bind(process.stderr))(t)}function pe(t){Dr(t)}var Wi=Promise.resolve(!1);var At=process.platform==="win32";function De(t){return t.replace(/^\uFEFF/,"")}function Nt(t){return JSON.parse(De(t))}function Me(t){return Nt((0,L.readFileSync)(t,"utf-8"))}function Mr(t){(0,L.existsSync)(t)||(0,L.mkdirSync)(t,{recursive:!0})}function is(t){try{return(0,L.realpathSync)(t)}catch(e){if(e.code!=="ENOENT")throw e;let s=(0,B.dirname)(t);return s===t?t:(0,B.join)(is(s),(0,B.basename)(t))}}function yr(t){let e=t,s=new Set;try{for(;(0,L.lstatSync)(e).isSymbolicLink();){let n=(0,B.resolve)(e);if(s.has(n))throw Object.assign(new Error(`Symlink loop at ${e}`),{code:"ELOOP"});s.add(n);try{return(0,L.realpathSync)(e)}catch(r){if(r.code!=="ENOENT")throw r;let o=r instanceof Error?r:new Error(String(r));pe(`claude-mem: realpathSync failed for ${e}, resolving symlink manually: ${o.message}
`);let i=(0,L.readlinkSync)(e);e=(0,B.resolve)(is((0,B.dirname)((0,B.resolve)(e))),i)}}}catch(n){if(n.code!=="ENOENT")throw n}return e}var vr=new Set(["EPERM","EBUSY","EACCES"]),rs=[10,20,40,80,160,320];function Ur(t){Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,t)}function wr(t,e,s=L.renameSync,n=At){if(!n)return s(t,e);for(let r=0;;r++)try{s(t,e);return}catch(o){let i=o.code??"";if(r>=rs.length||!vr.has(i))throw o;Ur(rs[r])}}function xr(t,e,s={}){let n=yr(t);Mr((0,B.dirname)(n));let r=(0,B.dirname)(n),o=(0,B.basename)(n),i=(0,B.join)(r,`.${o}.${process.pid}.${(0,os.randomBytes)(6).toString("hex")}.tmp`),a=s.mode;if(a===void 0)try{a=(0,L.statSync)(n).mode&511}catch{}let _;try{_=a!==void 0?(0,L.openSync)(i,"wx",a):(0,L.openSync)(i,"wx"),a!==void 0&&!At&&(0,L.fchmodSync)(_,a);let c=0;for(;c<e.length;){let E=(0,L.writeSync)(_,e,c,e.length-c);if(E===0)throw new Error(`writeSync stalled at ${c}/${e.length} bytes`);c+=E}if((0,L.fsyncSync)(_),(0,L.closeSync)(_),_=void 0,wr(i,n),!At){let E;try{E=(0,L.openSync)(r,"r"),(0,L.fsyncSync)(E)}catch(d){let m=d instanceof Error?d:new Error(String(d));pe(`claude-mem: directory fsync failed for ${r}: ${m.message}
`)}finally{if(E!==void 0)try{(0,L.closeSync)(E)}catch{}}}}catch(c){if(_!==void 0)try{(0,L.closeSync)(_)}catch{}try{(0,L.unlinkSync)(i)}catch{}throw c}}function ee(t,e,s={}){xr(t,Buffer.from(JSON.stringify(e,null,2)+`
`,"utf-8"),s)}var as=require("os"),cs=require("path");function q(t,e=process.platform,s=(0,as.homedir)()){return typeof t!="string"||t.length===0?t:t==="~"?s:t.startsWith("~/")||e==="win32"&&t.startsWith("~\\")?(0,cs.join)(s,t.slice(2)):t}var _s=t=>t!==null&&typeof t=="object"&&!Array.isArray(t);function Ot(t){let e=t.env;return _s(e)&&Object.keys(e).some(s=>s.startsWith("CLAUDE_MEM_"))?"nested":"flat"}function de(t){return Ot(t)==="nested"?t.env:t}function ds(t){return Ot(t)!=="nested"?t:Object.fromEntries(Object.entries(t).filter(([e])=>!e.startsWith("CLAUDE_MEM_")))}function bt(){if(process.env.CLAUDE_MEM_DATA_DIR)return q(process.env.CLAUDE_MEM_DATA_DIR);let t=(0,It.join)((0,us.homedir)(),".claude-mem"),e=(0,It.join)(t,"settings.json");try{if((0,Es.existsSync)(e)){let s=Me(e);if(s===null||typeof s!="object"||Array.isArray(s))return t;let n=de(s);if(typeof n.CLAUDE_MEM_DATA_DIR=="string"&&n.CLAUDE_MEM_DATA_DIR)return q(n.CLAUDE_MEM_DATA_DIR)}}catch{}return t}function Pr(){return typeof __CM_DIRNAME__<"u"?__CM_DIRNAME__:(0,x.dirname)((0,ms.fileURLToPath)(__IMPORT_META_URL__))}var oa=Pr(),k=bt(),kr=(0,x.join)((0,ps.homedir)(),".claude"),Fr=process.env.CLAUDE_CONFIG_DIR||kr,ia=(0,x.join)(Fr,"plugins","marketplaces","michael-denyer"),$r=(0,x.join)(k,"logs"),Qe=(0,x.join)(k,"settings.json"),Ts="claude-mem.db";var Ct=(0,x.join)(k,Ts),Br=(0,x.join)(k,"observer-sessions"),Ee=(0,x.basename)(Br);var ls=448;function ye(t){if((0,Je.mkdirSync)(t,{recursive:!0,mode:ls}),process.platform!=="win32")try{(0,Je.chmodSync)(t,ls)}catch{}}var Lt={dataDir:()=>k,workerPid:()=>(0,x.join)(k,"worker.pid"),workerHeartbeat:()=>(0,x.join)(k,"worker-heartbeat.json"),serverPid:()=>(0,x.join)(k,".server-beta.pid"),serverPort:()=>(0,x.join)(k,".server-beta.port"),serverRuntime:()=>(0,x.join)(k,".server-beta.runtime.json"),settings:()=>(0,x.join)(k,"settings.json"),database:()=>(0,x.join)(k,Ts),backups:()=>(0,x.join)(k,"backups","auto"),pendingRestore:()=>(0,x.join)(k,"backups","restore-pending.json"),lastRestore:()=>(0,x.join)(k,"backups","last-restore.json"),combinedCerts:()=>(0,x.join)(k,"combined_certs.pem"),transcriptsConfig:()=>(0,x.join)(k,"transcript-watch.json"),transcriptsState:()=>(0,x.join)(k,"transcript-watch-state.json"),corpora:()=>(0,x.join)(k,"corpora"),supervisorRegistry:()=>(0,x.join)(k,"supervisor.json"),envFile:()=>(0,x.join)(k,".env"),logsDir:()=>$r};var H=require("fs"),Ze=require("path");var Mt=(o=>(o[o.DEBUG=0]="DEBUG",o[o.INFO=1]="INFO",o[o.WARN=2]="WARN",o[o.ERROR=3]="ERROR",o[o.SILENT=4]="SILENT",o))(Mt||{});function Hr(t){let e=(t||"INFO").toString().toUpperCase(),s=Mt[e];return typeof s=="number"?s:1}function re(t){return t.replace(/\r/g,"\\r").replace(/\n/g,"\\n")}function Gr(t){return"  "+t.replace(/\r/g,"\\r").replace(/\n(?![ \t]+at )/g,"\\n")}var Dt=class{level=null;useColor;logFilePath=null;logFileInitialized=!1;logFileDate=null;logFd=null;constructor(){this.useColor=process.stdout.isTTY??!1}ensureLogFileInitialized(){let e=new Date().toISOString().split("T")[0];if(this.logFileInitialized&&this.logFileDate===e)return;let s=this.logFileDate!==e;this.closeLogFd(),this.logFileInitialized=!1,this.logFileDate=e;try{let n=Lt.logsDir();(0,H.existsSync)(n)||ye(n),this.logFilePath=(0,Ze.join)(n,`claude-mem-${e}.log`),this.logFileInitialized=!0}catch(n){s&&console.error("[LOGGER] Failed to initialize log file:",n instanceof Error?n.message:String(n)),this.logFilePath=null}}closeLogFd(){if(this.logFd!==null){try{(0,H.closeSync)(this.logFd)}catch{}this.logFd=null}}appendLine(e,s){if(this.logFd!==null){let n=!1;try{let r=(0,H.fstatSync)(this.logFd),o=(0,H.statSync)(e);n=r.ino===o.ino&&r.dev===o.dev}catch{}n||this.closeLogFd()}this.logFd===null&&((0,H.mkdirSync)((0,Ze.dirname)(e),{recursive:!0}),this.logFd=(0,H.openSync)(e,"a"));try{let n=Buffer.from(s,"utf8");for(;n.length>0;){let r=(0,H.writeSync)(this.logFd,n);if(r<=0)throw new Error("log write accepted 0 bytes");n=n.subarray(r)}}catch(n){throw this.closeLogFd(),n}}getLevel(){if(this.level===null)try{let e=Lt.settings();if((0,H.existsSync)(e)){let s=de(Me(e));this.level=Hr(s.CLAUDE_MEM_LOG_LEVEL)}else this.level=1}catch(e){console.error("[LOGGER] Failed to load log level from settings:",e instanceof Error?e.message:String(e)),this.level=1}return this.level}safeStringify(e,s,n=6){let r=new WeakSet,o=(i,a)=>{if(typeof i=="bigint")return`${i}n`;if(i===null||typeof i!="object")return i;let _=i.toJSON,c=typeof _=="function"?_.call(i):i;if(typeof c=="bigint")return`${c}n`;if(c===null||typeof c!="object")return c;if(r.has(c))return"[Circular]";if(a>=n)return Array.isArray(c)?"[Array]":"[Object]";r.add(c);try{if(Array.isArray(c))return c.map(d=>o(d,a+1));let E={};for(let d of Object.keys(c))try{E[d]=o(c[d],a+1)}catch{E[d]="[unreadable]"}return E}finally{r.delete(c)}};try{return JSON.stringify(o(e,0),null,s)??String(e)}catch{return Array.isArray(e)?`[${e.length} items]`:"[unserializable]"}}formatData(e){if(e==null)return"";if(typeof e=="string")return e;if(typeof e=="number"||typeof e=="boolean")return e.toString();if(typeof e=="object"){if(e instanceof Error)return this.getLevel()===0?`${e.message}
${e.stack}`:e.message;if(Array.isArray(e))return`[${e.length} items]`;let s=Object.keys(e);return s.length===0?"{}":s.length<=3?this.safeStringify(e):`{${s.length} keys: ${s.slice(0,3).join(", ")}...}`}return String(e)}formatTool(e,s){if(!s)return e;let n=s;if(typeof s=="string")try{n=JSON.parse(s)}catch{n=s}if(n===null)return e;if(e==="Bash"&&n.command)return`${e}(${n.command})`;if(n.file_path)return`${e}(${n.file_path})`;if(n.notebook_path)return`${e}(${n.notebook_path})`;if(e==="Glob"&&n.pattern)return`${e}(${n.pattern})`;if(e==="Grep"&&n.pattern)return`${e}(${n.pattern})`;if(n.url)return`${e}(${n.url})`;if(n.query)return`${e}(${n.query})`;if(e==="Task"){if(n.subagent_type)return`${e}(${n.subagent_type})`;if(n.description)return`${e}(${n.description})`}return e==="Skill"&&n.skill?`${e}(${n.skill})`:e==="LSP"&&n.operation?`${e}(${n.operation})`:e}formatTimestamp(e){let s=e.getFullYear(),n=String(e.getMonth()+1).padStart(2,"0"),r=String(e.getDate()).padStart(2,"0"),o=String(e.getHours()).padStart(2,"0"),i=String(e.getMinutes()).padStart(2,"0"),a=String(e.getSeconds()).padStart(2,"0"),_=String(e.getMilliseconds()).padStart(3,"0");return`${s}-${n}-${r} ${o}:${i}:${a}.${_}`}log(e,s,n,r,o){if(e<this.getLevel())return;this.ensureLogFileInitialized();let i=this.formatTimestamp(new Date),a=Mt[e].padEnd(5),_=s.padEnd(6),c="";r?.correlationId?c=`[${re(String(r.correlationId))}] `:r?.sessionId&&(c=`[session-${re(String(r.sessionId))}] `);let E="";o!=null&&(o instanceof Error?(E=` ${re(o.message)}`,this.getLevel()===0&&o.stack&&(E+=`
${Gr(o.stack)}`)):this.getLevel()===0&&typeof o=="object"?E=`
`+this.safeStringify(o,2):E=" "+re(this.formatData(o)));let d="";if(r){let{sessionId:S,memorySessionId:A,correlationId:g,...R}=r;Object.keys(R).length>0&&(d=` {${Object.entries(R).map(([N,O])=>typeof O!="object"||O===null||O instanceof Error||O instanceof Date?`${re(N)}=${re(String(O))}`:`${re(N)}=${re(Array.isArray(O)?this.safeStringify(O):this.formatData(O))}`).join(", ")}}`)}let m=`[${i}] [${a}] [${_}] ${c}${re(n)}${d}${E}`;if(this.logFilePath)try{this.appendLine(this.logFilePath,m+`
`)}catch(S){let A=S instanceof Error?S:new Error(String(S));pe(`[LOGGER] Failed to write to log file: ${A.message}
${A.stack??""}
`)}else pe(m+`
`)}debug(e,s,n,r){this.log(0,e,s,n,r)}info(e,s,n,r){this.log(1,e,s,n,r)}warn(e,s,n,r){this.log(2,e,s,n,r)}error(e,s,n,r){this.log(3,e,s,n,r)}dataIn(e,s,n,r){this.info(e,`\u2192 ${s}`,n,r)}dataOut(e,s,n,r){this.info(e,`\u2190 ${s}`,n,r)}success(e,s,n,r){this.info(e,`\u2713 ${s}`,n,r)}failure(e,s,n,r){this.error(e,`\u2717 ${s}`,n,r)}},l=new Dt;var Ss=require("node:crypto");function fs(t,e,s,n){return"history-"+(0,Ss.createHash)("sha256").update(JSON.stringify([t,e,s,n])).digest("hex")}function gs(t,e){return e===t||e.startsWith(t+"-")}function te(t){let e=t.projects?.length?t.projects:t.project?[t.project]:[];return[...new Set(e.filter(s=>s.trim().length>0))]}function se(t,e,s){let n=e.map(()=>"?").join(",");return s.includeMerged?{sql:`(${t}.project COLLATE NOCASE IN (${n}) OR ${t}.merged_into_project COLLATE NOCASE IN (${n}))`,params:[...e,...e]}:{sql:`${t}.project COLLATE NOCASE IN (${n})`,params:[...e]}}function ve(t){return t.replace(/[A-Z]/g,e=>e.toLowerCase())}function Ue(t,e,{includeStoredSpellings:s=!0}={}){let n=te({projects:e});return n.length===0?[]:t.transaction(()=>{let r=new Set(n),o=new Set(n.map(ve));for(;;){let i=!1;for(let a of Wr(t,[...r],s)){let _=ve(a);(s||!o.has(_))&&r.add(a),o.has(_)||(o.add(_),i=!0)}if(!i)return[...r]}})()}function Wr(t,e,s){let n=e.map((i,a)=>`?${a+1}`).join(","),r=s?[`SELECT DISTINCT project AS key FROM sdk_sessions WHERE project COLLATE NOCASE IN (${n})`,`SELECT DISTINCT project FROM observations WHERE project COLLATE NOCASE IN (${n})`,`SELECT DISTINCT merged_into_project FROM observations WHERE merged_into_project COLLATE NOCASE IN (${n})`,`SELECT DISTINCT project FROM session_summaries WHERE project COLLATE NOCASE IN (${n})`,`SELECT DISTINCT merged_into_project FROM session_summaries WHERE merged_into_project COLLATE NOCASE IN (${n})`]:[];r.push(`SELECT candidates.key FROM (
        SELECT DISTINCT project AS key FROM observations WHERE merged_into_project COLLATE NOCASE IN (${n})
        UNION
        SELECT DISTINCT project AS key FROM session_summaries WHERE merged_into_project COLLATE NOCASE IN (${n})
      ) candidates
      WHERE candidates.key COLLATE NOCASE NOT IN (${n})
        AND NOT EXISTS (
        SELECT 1 FROM observations
        WHERE project COLLATE NOCASE = candidates.key AND rowid NOT IN (
          SELECT rowid FROM observations WHERE merged_into_project COLLATE NOCASE IN (${n})
        )
      ) AND NOT EXISTS (
        SELECT 1 FROM session_summaries
        WHERE project COLLATE NOCASE = candidates.key AND rowid NOT IN (
          SELECT rowid FROM session_summaries WHERE merged_into_project COLLATE NOCASE IN (${n})
        )
      )`);let o=t.prepare(r.join(" UNION "));try{return o.all(...e).map(a=>a.key)}finally{o.finalize()}}function we(t,e,s){let n=te(e);if(n.length>0)return se(t,n,s);if(e.viewerSearch)return{sql:`${t}.project != ?`,params:[Ee]}}function yt(t,e){let s=e.viewerSearch?Ue(t,te(e)):e.projects;return we("s",{...e,projects:s},{includeMerged:!1})}function $(t){return t<1e12?t*1e3:t}var W=1e12;function v(t){return`CASE WHEN ${t} < ${W} THEN ${t} * 1000 ELSE ${t} END`}var vt=v("up.created_at_epoch"),Rs=`(${vt} + ${1e4})`;function hs(t){let e=t==="seconds",s=e?`(${vt} / 1000.0)`:vt,n=e?`(${Rs} / 1000.0)`:Rs;return`
    SELECT 1
    FROM user_prompts duplicate
    WHERE duplicate.native_prompt_id IS NULL
      AND duplicate.session_db_id = up.session_db_id
      AND duplicate.prompt_text = up.prompt_text
      AND duplicate.created_at_epoch ${e?"<":">="} ${W}
      AND duplicate.created_at_epoch BETWEEN ${s} AND ${n}
      AND (duplicate.created_at_epoch > ${s} OR duplicate.id > up.id)`}var xe=`
  (up.native_prompt_id IS NOT NULL OR NOT EXISTS (
    ${hs("milliseconds")}
    UNION ALL
    ${hs("seconds")}
  ))
`;var jr={hasToolError:!1,validationIssueCount:0};function Kr(t){let e=t;if(typeof e=="string"){if(!e.trim())return null;try{e=JSON.parse(e)}catch{return null}}return e===null||typeof e!="object"||Array.isArray(e)?null:e}function Yr(t){return typeof t=="number"&&Number.isSafeInteger(t)&&t>0?t:0}function Ut(t){let e=`${t}.metadata`,s=`json_extract(${e}, '$.validationIssueCount')`;return`(CASE WHEN json_valid(${e}) THEN (
    CASE WHEN json_type(${e}) = 'object' THEN (
      (json_type(${e}, '$.is_error') = 'true' AND json_extract(${e}, '$.is_error') = 1)
      OR (json_type(${e}, '$.validationIssues') = 'array' AND json_array_length(${e}, '$.validationIssues') > 0)
      OR (
        json_type(${e}, '$.validationIssueCount') IN ('integer', 'real')
        AND ${s} > 0
        AND ${s} <= ${Number.MAX_SAFE_INTEGER}
        AND CAST(${s} AS INTEGER) = ${s}
      )
    ) ELSE 0 END
  ) ELSE 0 END)`}function wt(t){let e=Kr(t);if(!e)return{...jr};let s=Array.isArray(e.validationIssues)?e.validationIssues.length:0,n=s>0?s:Yr(e.validationIssueCount);return{hasToolError:e.is_error===!0||n>0,validationIssueCount:n}}var et=require("crypto");function xt(t){return typeof t=="string"&&t.trim()!==""}function Ns(t,e,s){let n=[t||"",e||"",s||""];return n.some(r=>r.includes("\0"))?"tuple-"+(0,et.createHash)("sha256").update(JSON.stringify(n)).digest("hex"):Pt(t,e,s)}function Pt(t,e,s){return(0,et.createHash)("sha256").update([t||"",e||"",s||""].join("\0")).digest("hex").slice(0,16)}function As(t){if(typeof t!="string")return t??[];try{return JSON.parse(t)}catch{return t}}function me(t,e){return"details-"+(0,et.createHash)("sha256").update(JSON.stringify([t,e.type,e.subtitle??null,As(e.facts),As(e.concepts)])).digest("hex")}function kt(t){if(!t)return[];try{let e=JSON.parse(t);return Array.isArray(e)?e:[String(e)]}catch(e){return l.debug("DB","File list is not JSON; treating value as a single path",{value:t},e instanceof Error?e:new Error(String(e))),[t]}}function Os(t){if(!t)return[];try{let e=JSON.parse(t);return Array.isArray(e)?e.filter(s=>typeof s=="string"&&s.length>0):[]}catch{return[]}}function Is(t,e,s,n){t.prepare("DELETE FROM observation_files WHERE observation_id = ?").run(e);let r=new Set([...Os(s),...Os(n)]);if(r.size===0)return;let o=t.prepare("INSERT OR IGNORE INTO observation_files(path, observation_id) VALUES (?, ?)");for(let i of r)o.run(i,e)}function bs(t){if(!t)return[];try{let e=JSON.parse(t);return Array.isArray(e)?e.filter(s=>typeof s=="string"&&s.length>0&&!Number.isNaN(Date.parse(s))):[]}catch{return[]}}function Ft(t=new Date){return t.toISOString().slice(0,10)}function Cs(t,e=new Date,s=10){let n=Ft(e);if(t.includes(n))return t;let r=[...t,n];return r.length>s?r.slice(r.length-s):r}function Ls(t){let e=Ft(new Date(t));return{dates:JSON.stringify([e]),lastReinforced:e}}function Te(t,e,s=new Date){let n=t.prepare("SELECT reinforcement_dates FROM observations WHERE id = ?").get(e);if(!n)return!1;let r=bs(n.reinforcement_dates),o=Cs(r,s);return o===r?!1:(t.prepare("UPDATE observations SET reinforcement_dates = ?, last_reinforced = ? WHERE id = ?").run(JSON.stringify(o),o[o.length-1],e),!0)}var ys=require("crypto");var h="claude";function Vr(t){return["antigravity-cli","antigravity","antigravity-ide","agy"].includes(t)}function qr(t){return t.trim().toLowerCase().replace(/\s+/g,"-")}function y(t){if(!t)return h;let e=qr(t);return e?e==="transcript"||e.includes("codex")?"codex":e.includes("cursor")?"cursor":e.includes("claude")?"claude":e.includes("kimi")?"kimi":e==="pi-mono"?"pi":Vr(e)||e.startsWith("antigravity-")?"antigravity-cli":e:h}function Ds(t){let e=["claude","codex","antigravity-cli","cursor","kimi"];return[...t].sort((s,n)=>{let r=e.indexOf(s),o=e.indexOf(n);return r!==-1||o!==-1?r===-1?1:o===-1?-1:r-o:s.localeCompare(n)})}var zr=new Set(["dumb_search","claude_mem_search","claude_mem_timeline","claude_mem_get_observations","mem_search","search","timeline","get_observations","get_summaries","get_tool_uses","get_transcript_segment","reobserve_transcript","save_meta_observation","session_start_context","observation_search","observation_context","memory_search","memory_context","get_review_stack","import_review_cards"]),Jr=/(?:^|[-_:./])(?:claude[-_]mem|mcp[-_]search|cmem)(?:$|[-_:./])/i;function Qr(t){return Jr.test(t)}function Zr(t){if(!t.startsWith("mcp__"))return null;let e=t.split("__");return e.length<3||!Qr(e[1])?null:e.slice(2).join("__")}function $t(t){if(!t)return!1;if(t.startsWith("memory_")||t==="claude_mem_search"||t==="claude_mem_timeline"||t==="claude_mem_get_observations"||t==="dumb_search"||t==="mem_search"||t==="get_summaries"||t==="get_transcript_segment"||t==="reobserve_transcript"||t==="save_meta_observation"||t==="get_review_stack"||t==="import_review_cards")return!0;let e=Zr(t);return e!==null&&zr.has(e)}var eo=64*1024;function Ms(t,e=eo){let s=Buffer.byteLength(t,"utf8");if(s<=e)return t;let n=Buffer.allocUnsafe(e),r=n.write(t,"utf8");return`${n.subarray(0,r).toString("utf8")}\u2026[truncated: ${s} bytes]`}function to(t,e,s){return(0,ys.createHash)("sha256").update(t||"").update("\0").update(e||"").update("\0").update(s||"").digest("hex").slice(0,16)}function vs(t){t.run(`
    CREATE TABLE IF NOT EXISTS tool_uses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tool_use_id TEXT NOT NULL,
      content_session_id TEXT NOT NULL,
      memory_session_id TEXT,
      session_db_id INTEGER,
      project TEXT NOT NULL,
      platform_source TEXT NOT NULL DEFAULT '${h}',
      tool_name TEXT NOT NULL,
      tool_input TEXT,
      tool_response TEXT,
      cwd TEXT,
      prompt_number INTEGER,
      agent_type TEXT,
      agent_id TEXT,
      observation_id INTEGER,
      or_generation_id TEXT,
      or_session_id TEXT,
      content_hash TEXT,
      created_at TEXT NOT NULL,
      created_at_epoch INTEGER NOT NULL,
      UNIQUE(platform_source, content_session_id, tool_use_id)
    )
  `),t.transaction(()=>{let s=t.query("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'tool_uses'").get(),n=/UNIQUE\s*\(\s*content_session_id\s*,\s*tool_use_id\s*\)/i;if(!n.test(s.sql))return;let r=t.query(`SELECT sql FROM sqlite_master
      WHERE tbl_name = 'tool_uses' AND type IN ('index', 'trigger') AND sql IS NOT NULL`).all(),o=t.query("SELECT seq FROM sqlite_sequence WHERE name = 'tool_uses'").get();t.run(s.sql.replace(/^CREATE TABLE\s+(?:"tool_uses"|tool_uses)\s*\(/i,"CREATE TABLE tool_uses_platform_new (").replace(n,"UNIQUE(platform_source, content_session_id, tool_use_id)")),t.run("INSERT INTO tool_uses_platform_new SELECT * FROM tool_uses"),t.run("DROP TABLE tool_uses"),t.run("ALTER TABLE tool_uses_platform_new RENAME TO tool_uses");for(let i of r)t.run(i.sql);o&&t.run("UPDATE sqlite_sequence SET seq = MAX(seq, ?) WHERE name = 'tool_uses'",[o.seq])}).immediate(),t.query("PRAGMA table_info(tool_uses)").all().some(s=>s.name==="mcp_tool_name")||t.run("ALTER TABLE tool_uses ADD COLUMN mcp_tool_name TEXT"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_project ON tool_uses(project)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_project_nocase_created ON tool_uses(project COLLATE NOCASE, created_at_epoch DESC, id DESC)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_memory_session ON tool_uses(memory_session_id)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_content_session ON tool_uses(content_session_id)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_session_db_id ON tool_uses(session_db_id)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_tool_name ON tool_uses(tool_name)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_created_at_epoch ON tool_uses(created_at_epoch)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_observation_id ON tool_uses(observation_id)"),t.run("CREATE INDEX IF NOT EXISTS idx_tool_uses_or_generation_id ON tool_uses(or_generation_id)")}function Us(t,e){if(!e.toolUseId||!e.contentSessionId||!e.toolName||$t(e.toolName))return null;let s=e.createdAtEpoch??Date.now(),n=new Date(s).toISOString(),r=to(e.toolName,e.toolInput,e.toolResponse),o=e.toolInput!=null?Ms(e.toolInput):null,i=e.toolResponse!=null?Ms(e.toolResponse):null,a=t.prepare(`
    INSERT INTO tool_uses (
      tool_use_id, content_session_id, memory_session_id, session_db_id, project,
      platform_source, tool_name, tool_input, tool_response, cwd, prompt_number,
      agent_type, agent_id, or_generation_id, or_session_id, content_hash,
      mcp_tool_name, created_at, created_at_epoch
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(platform_source, content_session_id, tool_use_id) DO UPDATE SET
      memory_session_id = CASE WHEN tool_uses.observation_id IS NULL
        THEN COALESCE(excluded.memory_session_id, tool_uses.memory_session_id)
        ELSE tool_uses.memory_session_id END,
      session_db_id     = COALESCE(excluded.session_db_id, tool_uses.session_db_id),
      project           = CASE WHEN excluded.project != '' THEN excluded.project ELSE tool_uses.project END,
      platform_source   = excluded.platform_source,
      tool_input        = COALESCE(excluded.tool_input, tool_uses.tool_input),
      tool_response     = COALESCE(excluded.tool_response, tool_uses.tool_response),
      cwd               = COALESCE(excluded.cwd, tool_uses.cwd),
      prompt_number     = COALESCE(excluded.prompt_number, tool_uses.prompt_number),
      agent_type        = COALESCE(excluded.agent_type, tool_uses.agent_type),
      agent_id          = COALESCE(excluded.agent_id, tool_uses.agent_id),
      or_generation_id  = COALESCE(excluded.or_generation_id, tool_uses.or_generation_id),
      or_session_id     = COALESCE(excluded.or_session_id, tool_uses.or_session_id),
      mcp_tool_name     = COALESCE(excluded.mcp_tool_name, tool_uses.mcp_tool_name),
      content_hash      = excluded.content_hash
    RETURNING id
  `).all(e.toolUseId,e.contentSessionId,e.memorySessionId??null,e.sessionDbId??null,e.project??"",y(e.platformSource),e.toolName,o,i,e.cwd??null,e.promptNumber??null,e.agentType??null,e.agentId??null,e.orGenerationId??null,e.orSessionId??null,r,e.mcpToolName??null,n,s)[0]??null;return a?a.id:null}function ws(t,e){let s=e.toolUseIds.filter(o=>typeof o=="string"&&o.length>0);if(s.length===0)return 0;let n=s.map(()=>"?").join(","),r=t.prepare(`
    UPDATE tool_uses
    SET observation_id = COALESCE(observation_id, ?),
        memory_session_id = CASE WHEN observation_id IS NULL
          THEN COALESCE(?, memory_session_id)
          ELSE COALESCE(memory_session_id, ?)
        END
    WHERE content_session_id = ?
      AND platform_source = ?
      AND tool_use_id IN (${n})
      AND (observation_id IS NULL OR observation_id = ?)
  `).run(e.observationId,e.memorySessionId??null,e.memorySessionId??null,e.contentSessionId,y(e.platformSource),...s,e.observationId);return Number(r.changes??0)}function xs(t){return t?{clause:`COALESCE(NULLIF(platform_source, ''), '${h}') = ?`,param:y(t)}:null}var so=100;function Ps(t,e,s={}){let n=[],r=[];for(let d of e){if(typeof d=="number"&&Number.isInteger(d)){n.push(d);continue}if(typeof d=="string"&&d.trim().length>0){let m=Number(d);Number.isInteger(m)&&String(m)===d.trim()&&n.push(m),r.push(d.trim())}}if(n.length===0&&r.length===0)return[];let o=[],i=[];n.length>0&&(o.push(`id IN (${n.map(()=>"?").join(",")})`),i.push(...n)),r.length>0&&(o.push(`tool_use_id IN (${r.map(()=>"?").join(",")})`),i.push(...r));let a=[`(${o.join(" OR ")})`],_=te(s);if(_.length){let d=se("tool_uses",_,{includeMerged:!1});a.push(d.sql),i.push(...d.params)}s.contentSessionId&&(a.push("content_session_id = ?"),i.push(s.contentSessionId));let c=xs(s.platformSource);c&&(a.push(c.clause),i.push(c.param));let E=s.limit&&s.limit>0?Math.floor(s.limit):so;return t.prepare(`
    SELECT * FROM tool_uses
    WHERE ${a.join(" AND ")}
    ORDER BY ${v("created_at_epoch")} DESC, id DESC
    LIMIT ${E}
  `).all(...i)}function ks(t,e={}){return $s(t,e,"*")}function Fs(t,e={}){return $s(t,e,`
    id, tool_use_id, tool_name, project, content_session_id, memory_session_id,
    platform_source, agent_id, agent_type, observation_id, or_generation_id,
    or_session_id, prompt_number, created_at, created_at_epoch,
    COALESCE(length(CAST(tool_input AS BLOB)), 0) AS tool_input_bytes,
    COALESCE(length(CAST(tool_response AS BLOB)), 0) AS tool_response_bytes
  `)}function $s(t,e,s){let n=[],r=[];if(e.project&&(n.push("project COLLATE NOCASE = ?"),r.push(e.project)),e.contentSessionId&&(n.push("content_session_id = ?"),r.push(e.contentSessionId)),e.memorySessionId&&(n.push("memory_session_id = ?"),r.push(e.memorySessionId)),typeof e.sessionDbId=="number"&&(n.push("session_db_id = ?"),r.push(e.sessionDbId)),e.toolName){let g=Array.isArray(e.toolName)?e.toolName:[e.toolName];g.length>0&&(n.push(`tool_name IN (${g.map(()=>"?").join(",")})`),r.push(...g))}e.agentId&&(n.push("agent_id = ?"),r.push(e.agentId));let o=xs(e.platformSource);o&&(n.push(o.clause),r.push(o.param));let i=e.orderBy==="date_asc"?"ASC":"DESC",a=Math.min(Math.max(Math.floor(e.limit??50),1),500),_=Math.max(Math.floor(e.offset??0),0),c=(g,R)=>{let I=[...n,g],N=[...r];return typeof e.dateStart=="number"&&(I.push("created_at_epoch >= ?"),N.push(e.dateStart/R)),typeof e.dateEnd=="number"&&(I.push("created_at_epoch <= ?"),N.push(e.dateEnd/R)),t.prepare(`
      SELECT id, created_at_epoch FROM tool_uses
      WHERE ${I.join(" AND ")}
      ORDER BY created_at_epoch ${i}, id ${i}
      LIMIT ?
    `).all(...N,_+a)},E=[...c(`created_at_epoch >= ${W}`,1),...c(`created_at_epoch < ${W}`,1e3)],d=i==="ASC"?1:-1;E.sort((g,R)=>d*($(g.created_at_epoch)-$(R.created_at_epoch))||d*(g.id-R.id));let m=E.slice(_,_+a).map(g=>g.id);if(m.length===0)return[];let S=t.prepare(`SELECT ${s} FROM tool_uses WHERE id IN (${m.map(()=>"?").join(",")})`).all(...m),A=new Map(m.map((g,R)=>[g,R]));return S.sort((g,R)=>A.get(g.id)-A.get(R.id))}function Bs(t,e={}){let s=[],n=[];e.project&&(s.push("project COLLATE NOCASE = ?"),n.push(e.project)),e.contentSessionId&&(s.push("content_session_id = ?"),n.push(e.contentSessionId)),e.agentId&&(s.push("agent_id = ?"),n.push(e.agentId)),typeof e.dateStart=="number"&&(s.push(`${v("created_at_epoch")} >= ?`),n.push(e.dateStart)),typeof e.dateEnd=="number"&&(s.push(`${v("created_at_epoch")} <= ?`),n.push(e.dateEnd));let r=s.length>0?`WHERE ${s.join(" AND ")}`:"";return t.prepare(`
    SELECT tool_name, COUNT(DISTINCT tool_use_id) AS uses
    FROM tool_uses
    ${r}
    GROUP BY tool_name
    ORDER BY uses DESC, tool_name ASC
  `).all(...n)}function Hs(t){t.run(`CREATE TABLE IF NOT EXISTS remote_deliverable_reviews (
    platform_source TEXT NOT NULL, content_session_id TEXT NOT NULL, card_key TEXT PRIMARY KEY
  )`),t.run("CREATE INDEX IF NOT EXISTS idx_remote_deliverable_reviews_session ON remote_deliverable_reviews(platform_source, content_session_id)"),t.run(`
    CREATE TABLE IF NOT EXISTS deliverables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project TEXT NOT NULL,
      content_session_id TEXT NOT NULL,
      platform_source TEXT NOT NULL,
      agent_id TEXT,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      source_path TEXT NOT NULL,
      bucket_path TEXT NOT NULL,
      bytes INTEGER NOT NULL,
      sha256 TEXT NOT NULL,
      declared INTEGER NOT NULL DEFAULT 0,
      list_name TEXT,
      field TEXT,
      tool_use_id TEXT,
      occurred_at_epoch INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      created_at_epoch INTEGER NOT NULL
    )
  `),t.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_deliverables_session_copy ON deliverables(platform_source, content_session_id, bucket_path)"),t.run("CREATE INDEX IF NOT EXISTS idx_deliverables_project ON deliverables(project COLLATE NOCASE, created_at_epoch)"),t.run("CREATE INDEX IF NOT EXISTS idx_deliverables_created ON deliverables(created_at_epoch DESC)"),t.run(`CREATE TABLE IF NOT EXISTS deliverable_review_files (
    deliverable_id INTEGER PRIMARY KEY REFERENCES deliverables(id) ON DELETE CASCADE,
    card_key TEXT NOT NULL UNIQUE,
    preview_due INTEGER
  )`),t.run("CREATE INDEX IF NOT EXISTS idx_deliverable_review_previews ON deliverable_review_files(preview_due) WHERE preview_due IS NOT NULL"),t.run("CREATE TABLE IF NOT EXISTS deliverable_review_backfill (singleton INTEGER PRIMARY KEY CHECK(singleton=1), last_id INTEGER NOT NULL)")}function Gs(t,e){let s=e.createdAtEpoch??Date.now(),n=t.prepare(`
    INSERT OR IGNORE INTO deliverables (
      project, content_session_id, platform_source, agent_id, title, kind, source_path, bucket_path, bytes, sha256,
      declared, list_name, field, tool_use_id, occurred_at_epoch, created_at, created_at_epoch
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(e.project,e.contentSessionId,e.platformSource,e.agentId??null,e.title,e.kind,e.sourcePath,e.bucketPath,e.bytes,e.sha256,e.declared?1:0,e.listName??null,e.field??null,e.toolUseId??null,e.occurredAtEpoch,new Date(s).toISOString(),s);if(n.changes>0){let o=Number(n.lastInsertRowid);return l.debug("DB","Deliverable recorded",{id:o,project:e.project,bucketPath:e.bucketPath}),{id:o,inserted:!0}}return e.declared&&t.prepare(`
      UPDATE deliverables SET declared = 1, title = ?, kind = ?, agent_id = ?,
        source_path = ?, list_name = ?, field = ?, tool_use_id = ?, occurred_at_epoch = ?
      WHERE platform_source = ? AND content_session_id = ? AND bucket_path = ? AND declared = 0
    `).run(e.title,e.kind,e.agentId??null,e.sourcePath,e.listName??null,e.field??null,e.toolUseId??null,e.occurredAtEpoch,e.platformSource,e.contentSessionId,e.bucketPath),{id:t.prepare("SELECT id FROM deliverables WHERE platform_source = ? AND content_session_id = ? AND bucket_path = ?").get(e.platformSource,e.contentSessionId,e.bucketPath)?.id??0,inserted:!1}}function Ws(t,e){return!Number.isSafeInteger(e)||e<1?null:t.prepare("SELECT * FROM deliverables WHERE id = ?").get(e)??null}function Xs(t,e){let s=o=>o.replace(/[A-Z]/g,i=>i.toLowerCase()),n=new Set(e.map(s)),r=e.at(-1);return t.map(o=>r&&n.has(s(o.project))?{...o,scope_project:r}:o)}function js(t){t.run(`
    CREATE TABLE IF NOT EXISTS work_state_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      project TEXT NOT NULL,
      list_name TEXT NOT NULL,
      fields TEXT NOT NULL,
      created_at TEXT NOT NULL,
      created_at_epoch INTEGER NOT NULL
    )
  `),t.run("CREATE INDEX IF NOT EXISTS idx_work_state_entries_project ON work_state_entries(project COLLATE NOCASE, list_name, id)")}function Ks(t,e){let s=e.createdAtEpoch??Date.now(),n=t.prepare(`
    INSERT INTO work_state_entries (project, list_name, fields, created_at, created_at_epoch)
    VALUES (?, ?, ?, ?, ?)
  `).run(e.project,e.listName,JSON.stringify(e.fields),new Date(s).toISOString(),s),r=Number(n.lastInsertRowid);return l.debug("DB","Work state entry appended",{id:r,project:e.project,listName:e.listName}),r}function Ys(t,e,s){if(e.length===0)return[];let n=e.map(()=>"?").join(", "),r=s===void 0?"":" AND list_name = ?",o=t.prepare(`
    SELECT id, project, list_name, fields, created_at_epoch
    FROM work_state_entries
    WHERE project COLLATE NOCASE IN (${n})${r}
    ORDER BY created_at_epoch, id
  `);try{return o.all(...e,...s===void 0?[]:[s]).map(a=>({...a,fields:JSON.parse(a.fields)}))}finally{o.finalize()}}var K=require("fs"),Y=require("path"),Bt=require("os");var tt={HEALTH_CHECK:3e3,API_REQUEST:3e4,SESSION_INIT_HOOK_CAP:15e3,SESSION_INIT_REQUEST:1e4,SESSION_INIT_REQUEST_MAX:14e3,HOOK_READINESS_WAIT:1e4,POST_SPAWN_WAIT:15e3,READINESS_WAIT:3e4,PORT_IN_USE_WAIT:3e3,POWERSHELL_COMMAND:1e4,WINDOWS_MULTIPLIER:1.5};function no(t=process.platform){return t==="win32"?8e3:5e3}function Vs(t=process.platform){return tt.SESSION_INIT_HOOK_CAP-no(t)}function qs(t){return process.platform==="win32"?Math.round(t*tt.WINDOWS_MULTIPLIER):t}var cn=require("util");function zs(t){try{return new URL(t).hostname.toLowerCase()==="openrouter.ai"}catch{return!1}}var Js=require("crypto"),st=require("fs"),Qs=require("os"),ue=require("path");var ro=37700,oo=37877,io="37777",ao=77,Zs=37954;function en(){return process.env.CLAUDE_MEM_DATA_DIR||(0,ue.join)((0,Qs.homedir)(),".claude-mem")}function tn(t){let e=(0,ue.join)(q(t),"settings.json");if(!(0,st.existsSync)(e))return null;try{let s=JSON.parse((0,st.readFileSync)(e,"utf8").replace(/^\uFEFF/,"")),n=s.env;return n&&typeof n=="object"&&!Array.isArray(n)&&Object.keys(n).some(r=>r.startsWith("CLAUDE_MEM_"))?n:s}catch{return null}}function co(t){return String(tn(t)?.CLAUDE_MEM_WORKER_PORT??"").trim()===io}function _o(t){let e=tn(t);return["CLAUDE_MEM_SERVER_URL","CLAUDE_MEM_SERVER_BETA_URL"].some(s=>{let n=e?.[s];if(typeof n!="string")return!1;try{return new URL(n).port===String(Zs)}catch{return!1}})}function sn(t=en(),e={}){let s=e.platform??process.platform,n=e.uid===void 0?typeof process.getuid=="function"?process.getuid():null:e.uid;if(n!==null)return(n%100+100)%100;if(s==="win32"&&co(t))return ao;let r=q(t,s),o=s==="win32"?ue.win32.resolve(r):(0,ue.resolve)(r);return s==="win32"&&(o=o.toLowerCase()),(0,Js.createHash)("sha256").update(o,"utf8").digest().readUInt32BE(0)%100}function nt(t,e){return ro+sn(t,e)}function nn(t){if(typeof t!="string"&&typeof t!="number")return null;let e=String(t).trim();if(!/^\d+$/.test(e))return null;let s=Number(e);return!Number.isInteger(s)||s<1||s>65535?null:s}function rt(t=en(),e={}){let s=e.platform??process.platform,n=e.uid===void 0?typeof process.getuid=="function"?process.getuid():null:e.uid;return s==="win32"&&n===null&&_o(t)?Zs:oo+sn(t,e)}var Eo=new Set(["xiaomi/mimo-v2-flash:free","cohere/north-mini-code:free","meta/muse-ember-1.1:free"]);function Pe(t){return typeof t=="boolean"?String(t):t}var uo=new Set(["claude-haiku-4-5-20251001","claude-haiku-4-5"]),lo=new Set(["claude-sonnet-4-5","claude-sonnet-4-6"]);function po(t){let e=process.env.CLAUDE_MEM_ENV_FILE??(0,Y.join)((0,Y.dirname)(t),".env");try{return(0,K.existsSync)(e)?!!(0,cn.parseEnv)(De((0,K.readFileSync)(e,"utf-8"))).ANTHROPIC_BASE_URL:!1}catch{return!0}}function mo(t,e){let s=t.CLAUDE_MEM_MODEL;if(typeof s!="string")return null;let n=s.trim(),r=uo.has(n)?"haiku":lo.has(n)?"sonnet":null;return r===null?null:(typeof t.CLAUDE_MEM_CLAUDE_AUTH_METHOD=="string"?t.CLAUDE_MEM_CLAUDE_AUTH_METHOD.trim():"")!=="gateway"&&!po(e)?r:null}function To(t){let e=t.CLAUDE_MEM_OPENROUTER_MODEL;if(typeof e!="string"||!Eo.has(e.trim()))return!1;let s=typeof t.CLAUDE_MEM_OPENROUTER_BASE_URL=="string"?t.CLAUDE_MEM_OPENROUTER_BASE_URL.trim():"";return s===""||zs(s)}var rn=18e4,on=[{key:"CLAUDE_MEM_LLM_TIMEOUT_MS",legacy:"30000",markerTag:"llm-timeout-migrated-v1",unit:"ms",applyOnlyWhenSaved:!1},{key:"CLAUDE_MEM_FIELD_OPTIMIZE_TIMEOUT_MS",legacy:"30000",markerTag:"field-optimize-timeout-migrated-v1",unit:"ms",applyOnlyWhenSaved:!1},{key:"CLAUDE_MEM_MEDIA_CAPTURE_ENABLED",legacy:"false",markerTag:"media-capture-default-on-v1",unit:"",applyOnlyWhenSaved:!0},{key:"CLAUDE_MEM_OBSERVER_MAX_CONVERSATION_CHARS",legacy:"400000",markerTag:"observer-max-conversation-chars-v1",unit:" chars",applyOnlyWhenSaved:!1},{key:"CLAUDE_MEM_REDACT_ENABLED",legacy:"false",markerTag:"redaction-default-on-v1",unit:"",applyOnlyWhenSaved:!0}];function Fe(t,e){return(0,Y.join)((0,Y.dirname)(t),`.${(0,Y.basename)(t)}.${e}`)}function ne(t,e){try{(0,K.writeFileSync)(Fe(t,e),new Date().toISOString(),{encoding:"utf-8",mode:384})}catch{}}var ot=new Set,Se="search-by-meaning-migrated-v1",ke="search-cosine-distance-migrated-v1",Ht=new Set;function an(t,e=console.warn){Ht.has(t)||(Ht.add(t),e(`[SETTINGS] CLAUDE_MEM_CHROMA_MODE=remote is no longer supported; search by meaning is disabled (${t}). Set CLAUDE_MEM_SEARCH_BY_MEANING=true to use the local in-process index instead.`))}var fe=class{static DEFAULTS={CLAUDE_MEM_SKILLS_DISABLED:"",CLAUDE_MEM_HOOKS_MODULE_DISABLED:"false",CLAUDE_MEM_LAUNCHER:"auto",CLAUDE_MEM_MEMORY_SEARCH_HOOK_ENABLED:"true",CLAUDE_MEM_MEMORY_INSTRUCTIONS_ENABLED:"true",CLAUDE_MEM_MEMORY_WATCH_ROOTS:"",CLAUDE_MEM_MODEL:"haiku",CLAUDE_MEM_CONTEXT_OBSERVATIONS:"25",CLAUDE_MEM_SESSION_START_INCLUDE_ALL_SOURCES:"false",CLAUDE_MEM_CONTEXT_PROJECTS:"current",CLAUDE_MEM_WORKER_PORT:String(nt()),CLAUDE_MEM_WORKER_HOST:"127.0.0.1",CLAUDE_MEM_WORKER_URL:"",CLAUDE_MEM_WORKER_INGEST_TOKEN:"",CLAUDE_MEM_WORKER_INGEST_MAX_BYTES:"5242880",CLAUDE_MEM_HOOK_SPOOL_TRANSPORT:"auto",CLAUDE_MEM_ALLOWED_ORIGINS:"",CLAUDE_MEM_PUBLIC_URL:"",CLAUDE_MEM_API_TIMEOUT_MS:String(qs(tt.API_REQUEST)),CLAUDE_MEM_SESSION_INIT_TIMEOUT_MS:String(Vs()),CLAUDE_MEM_HOOK_HANDOFF_TIMEOUT_MS:"250",CLAUDE_MEM_IDLE_EXIT_SEC:"0",CLAUDE_MEM_SKIP_TOOLS:"ListMcpResourcesTool,SlashCommand,Skill,TodoWrite,AskUserQuestion",CLAUDE_MEM_SKIP_BASH_PATTERNS:"",CLAUDE_MEM_SKIP_BASH_PATTERNS_MATCH_EVERY_SEGMENT:"false",CLAUDE_MEM_SKIP_SUBAGENT_OBSERVATIONS:"false",CLAUDE_MEM_SKIP_SUBAGENT_CONTEXT:"false",CLAUDE_MEM_SKIP_AGENT_TYPES:"",CLAUDE_MEM_CAPTURE_ADVISOR_CALLS:"false",CLAUDE_MEM_DELIVERABLES_ENABLED:"false",CLAUDE_MEM_PROVIDER:"claude",CLAUDE_MEM_PROVIDER_BY_SOURCE:"",CLAUDE_MEM_OBSERVER_ENABLED:"true",CLAUDE_MEM_OBSERVER_ACCOUNT:"",CLAUDE_MEM_MEDIA_CAPTURE_ENABLED:"true",CLAUDE_MEM_REPO_RECALL_PAUSED:"false",CLAUDE_MEM_MEDIA_INFERENCE_ENABLED:"false",CLAUDE_MEM_CODEX_MODEL:"",CLAUDE_MEM_CODEX_PATH:"codex",CLAUDE_MEM_CODEX_REASONING_EFFORT:"low",CLAUDE_MEM_CODEX_MAX_CONCURRENT_AGENTS:"2",CLAUDE_MEM_CODEX_OBSERVATION_BATCH_SIZE:"8",CLAUDE_MEM_CODEX_OBSERVATION_BATCH_MAX_CHARS:"32000",CLAUDE_MEM_CLAUDE_OBSERVATION_BATCH_SIZE:"1",CLAUDE_MEM_CLAUDE_AUTH_METHOD:"subscription",CLAUDE_MEM_GEMINI_API_KEY:"",CLAUDE_MEM_GEMINI_API_KEYS:"",CLAUDE_MEM_GEMINI_MODEL:"gemini-flash-latest",CLAUDE_MEM_GEMINI_RATE_LIMITING_ENABLED:"true",CLAUDE_MEM_OPENROUTER_API_KEY:"",CLAUDE_MEM_OPENROUTER_API_KEYS:"",CLAUDE_MEM_OPENROUTER_MODEL:"nvidia/nemotron-3.5-super-vl:free",CLAUDE_MEM_OPENROUTER_BASE_URL:"",CLAUDE_MEM_OPENROUTER_TEMPERATURE:"",CLAUDE_MEM_OPENROUTER_SITE_URL:"",CLAUDE_MEM_OPENROUTER_APP_NAME:"claude-mem",CLAUDE_MEM_OPENROUTER_EXTRA_BODY:"",CLAUDE_MEM_OPENROUTER_REASONING_EFFORT:"",CLAUDE_MEM_OPENROUTER_OBSERVATION_BATCH_SIZE:"1",CLAUDE_MEM_OPENAI_COMPAT_PRESET:"",CLAUDE_MEM_OPENAI_COMPAT_API_KEY:"",CLAUDE_MEM_OPENAI_COMPAT_API_KEYS:"",CLAUDE_MEM_OPENAI_COMPAT_BASE_URL:"",CLAUDE_MEM_OPENAI_COMPAT_MODEL:"",CLAUDE_MEM_OPENAI_COMPAT_DEFAULT_MODEL:"",CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_SESSION:"false",CLAUDE_MEM_OPENAI_COMPAT_MODEL_FROM_HOST:"false",CLAUDE_MEM_OPENAI_COMPAT_SESSION_ENDPOINTS:"",CLAUDE_MEM_OPENAI_COMPAT_REASONING_EFFORT:"",CLAUDE_MEM_OPENAI_COMPAT_REASONING:"",CLAUDE_MEM_OPENAI_COMPAT_EXTRA_BODY:"",CLAUDE_MEM_OPENAI_COMPAT_OBSERVATION_BATCH_SIZE:"1",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_MODELS:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_PRESET:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_BASE_URL:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_MODEL:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_API_KEY:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_API_KEYS:"",CLAUDE_MEM_OPENAI_COMPAT_PROFILES:"",CLAUDE_MEM_OPENAI_COMPAT_PRIMARY_PROFILE:"",CLAUDE_MEM_OPENAI_COMPAT_FALLBACK_PROFILE:"",CLAUDE_MEM_QUOTA_FALLBACK_PROVIDER:"claude",CLAUDE_MEM_QUOTA_FALLBACK_MODEL:"",CLAUDE_MEM_QUOTA_FALLBACK_AUTH_METHOD:"",CLAUDE_MEM_QUOTA_ALLOW_EXTRA_USAGE:"false",CLAUDE_MEM_QUOTA_THRESHOLD_FIVE_HOUR:"0.95",CLAUDE_MEM_QUOTA_THRESHOLD_SEVEN_DAY:"0.93",CLAUDE_MEM_QUOTA_THRESHOLD_SEVEN_DAY_OPUS:"0.93",CLAUDE_MEM_QUOTA_THRESHOLD_SEVEN_DAY_SONNET:"0.92",CLAUDE_MEM_QUOTA_THRESHOLD_OVERAGE:"0.95",CLAUDE_MEM_DATA_DIR:(0,Y.join)((0,Bt.homedir)(),".claude-mem"),CLAUDE_MEM_LOG_LEVEL:"INFO",CLAUDE_CODE_PATH:"",CLAUDE_MEM_CLAUDE_CONFIG_DIR:"",CLAUDE_MEM_OBSERVER_CLAUDE_CONFIG_DIR:"",CLAUDE_MEM_MODE:"code",CLAUDE_MEM_CONTEXT_SHOW_READ_TOKENS:"false",CLAUDE_MEM_CONTEXT_SHOW_WORK_TOKENS:"false",CLAUDE_MEM_CONTEXT_OBSERVATION_TYPES:"",CLAUDE_MEM_CONTEXT_OBSERVATION_CONCEPTS:"",CLAUDE_MEM_CONTEXT_FULL_COUNT:"0",CLAUDE_MEM_CONTEXT_FULL_FIELD:"narrative",CLAUDE_MEM_CONTEXT_SESSION_COUNT:"5",CLAUDE_MEM_CONTEXT_SHOW_LAST_SUMMARY:"true",CLAUDE_MEM_CONTEXT_SHOW_LAST_MESSAGE:"false",CLAUDE_MEM_CONTEXT_MAIN_AGENT_ONLY:"true",CLAUDE_MEM_BRANCH_SCOPED_MEMORY:"true",CLAUDE_MEM_REINFORCE_ALPHA:"0",CLAUDE_MEM_CONTEXT_SHOW_TERMINAL_OUTPUT:"true",CLAUDE_MEM_WELCOME_HINT_ENABLED:"false",CLAUDE_MEM_WORK_STATE_ENABLED:"true",CLAUDE_MEM_WORK_STATE_BATCH_ENABLED:"false",CLAUDE_MEM_COMPACTION_NOTE_ENABLED:"false",CLAUDE_MEM_ENRICH_ALL_TOOLS:"false",CLAUDE_MEM_AUTO_CLEAR_ENABLED:"false",CLAUDE_MEM_AUTO_CLEAR_PERCENT:"40",CLAUDE_MEM_FILE_READ_GATE_ENABLED:"true",CLAUDE_MEM_LINE_ANCHORS_ENABLED:"false",CLAUDE_MEM_PI_TOOL_HINT_ENABLED:"false",CLAUDE_MEM_FOLDER_CLAUDEMD_ENABLED:"false",CLAUDE_MEM_FOLDER_USE_LOCAL_MD:"false",CLAUDE_MEM_TRANSCRIPTS_ENABLED:"true",CLAUDE_MEM_TRANSCRIPTS_CONFIG_PATH:(0,Y.join)((0,Bt.homedir)(),".claude-mem","transcript-watch.json"),CLAUDE_MEM_CODEX_TRANSCRIPT_INGESTION:"false",CLAUDE_MEM_CODEX_SUBAGENT_INGESTION:"false",CLAUDE_MEM_MAX_CONCURRENT_AGENTS:"2",CLAUDE_MEM_OBSERVER_MAX_CONVERSATION_CHARS:"100000",CLAUDE_MEM_OBSERVER_THINKING:"disabled",CLAUDE_MEM_OBSERVER_CONTEXT_WINDOW:"",CLAUDE_MEM_OBSERVER_MAX_OUTPUT_TOKENS:"4096",CLAUDE_MEM_OBSERVE_BARE_PROMPTS:"false",CLAUDE_MEM_HOOK_FAIL_LOUD_THRESHOLD:"3",CLAUDE_MEM_REDACT_ENABLED:"true",CLAUDE_MEM_REDACT_DISABLED_BUILTINS:"",CLAUDE_MEM_REDACT_CUSTOM_PATTERNS:"[]",CLAUDE_MEM_REDACT_LOG_MATCHES:"false",CLAUDE_MEM_REDACT_GENERIC_ENABLED:"false",CLAUDE_MEM_EXCLUDED_PROJECTS:"",CLAUDE_MEM_PROJECT_ENVIRONMENTS:"[]",CLAUDE_MEM_FOLDER_MD_EXCLUDE:"[]",CLAUDE_MEM_FOLDER_MD_SKELETON_DENYLIST:"[]",CLAUDE_MEM_SEMANTIC_INJECT:"false",CLAUDE_MEM_SEMANTIC_INJECT_LIMIT:"5",CLAUDE_MEM_SEMANTIC_INJECT_MAX_PER_SESSION:"0",CLAUDE_MEM_SEMANTIC_INJECT_FORMAT:"narrative",CLAUDE_MEM_SEMANTIC_INJECT_OBSERVATION_TYPES:"",CLAUDE_MEM_SEMANTIC_INJECT_OBSERVATION_CONCEPTS:"",CLAUDE_MEM_TIER_ROUTING_ENABLED:"true",CLAUDE_MEM_TIER_SIMPLE_MODEL:"haiku",CLAUDE_MEM_TIER_SUMMARY_MODEL:"",CLAUDE_MEM_TIER_FAST_MODEL:"haiku",CLAUDE_MEM_TIER_SMART_MODEL:"sonnet",CLAUDE_MEM_SERVER_VECTOR_SEARCH:"auto",CLAUDE_MEM_EMBEDDING_BACKFILL_THREADS:"",CLAUDE_MEM_EMBEDDING_PROCESS_NICE:"10",CLAUDE_MEM_EMBEDDING_BACKFILL_PAUSE_RATIO:"1",CLAUDE_MEM_EMBEDDING_MAX_THREADS:"",CLAUDE_MEM_EMBEDDING_MODEL:"all-MiniLM-L6-v2",CLAUDE_MEM_SEARCH_RECENCY_DAYS:"90",CLAUDE_MEM_SEARCH_MAX_DISTANCE:"",CLAUDE_MEM_SEARCH_BY_MEANING:"true",CLAUDE_MEM_SEARCH_HYBRID_FUSION:"true",CLAUDE_MEM_LLM_TIMEOUT_MS:String(rn),CLAUDE_MEM_FIELD_OPTIMIZE_TIMEOUT_MS:String(rn),CLAUDE_MEM_FIELD_CONDENSE_ENABLED:"true",CLAUDE_MEM_TRANSCRIPT_SEGMENTS_ENABLED:"true",CLAUDE_MEM_TRANSCRIPT_ARCHIVE_ENABLED:"true",CLAUDE_MEM_CONVERSATION_OBSERVER_ENABLED:"false",CLAUDE_MEM_FIELD_CONDENSE_MAX_THINKING_TOKENS:"",CLAUDE_MEM_FIELD_CONDENSE_MAX_REPLY_CHARS:"",CLAUDE_MEM_LLM_STREAM_IDLE_TIMEOUT_MS:"90000",CLAUDE_MEM_WORKER_HEARTBEAT_STALE_MS:"120000",CLAUDE_MEM_LOCAL_API_TOKEN:"",CLAUDE_MEM_LOCAL_API_TOKEN_REMOTE_HOST:"",CLAUDE_MEM_CLAUDE_AUTO_MEMORY_DISABLED:"",CLAUDE_MEM_PRO_FALLBACK_AT:"",CLAUDE_MEM_PRO_FALLBACK_MESSAGE:"",CLAUDE_MEM_PRO_FALLBACK_ACTION:"",CLAUDE_MEM_PRO_FALLBACK_URL:"",CLAUDE_MEM_CORPUS_AGENT:"",CLAUDE_MEM_API_AGENT_EXTRA_BODY:"",CLAUDE_MEM_BACKUP_ENABLED:"false",CLAUDE_MEM_BACKUP_INTERVAL_HOURS:"24",CLAUDE_MEM_BACKUP_RETAIN_COUNT:"7",CLAUDE_MEM_GROK_BOT_AWARENESS_ENABLED:"false",CLAUDE_MEM_GROK_BOT_AWARENESS_AGENT_IDS:"",CLAUDE_MEM_GROK_BOT_AWARENESS_TRIGGER_TYPES:"decision,bugfix,security_alert,sensitive",CLAUDE_MEM_GROK_BOT_AWARENESS_TRIGGER_CONCEPTS:"",CLAUDE_MEM_GROK_BOT_WEBHOOK_URL:"",CLAUDE_MEM_GROK_BOT_WEBHOOK_SECRET:"",CLAUDE_MEM_HINDSIGHT_ENABLED:"false",CLAUDE_MEM_HINDSIGHT_URL:"http://localhost:8888",CLAUDE_MEM_HINDSIGHT_API_KEY:"",CLAUDE_MEM_HINDSIGHT_BANK_ID:"claude-mem",CLAUDE_MEM_GBRAIN_ENABLED:"false",CLAUDE_MEM_GBRAIN_BIN:"gbrain",CLAUDE_MEM_GBRAIN_SLUG_PREFIX:"claude-mem",CLAUDE_MEM_GROK_BOT_INJECT_ENABLED:"true",CLAUDE_MEM_GROK_BOT_INJECT_AGENT_IDS:"*",CLAUDE_MEM_GROK_BOT_INJECT_TIER:"episode",CLAUDE_MEM_GROK_BOT_INJECT_WINDOW:"80",CLAUDE_MEM_GROK_BOT_INJECT_FALLBACK:"house",CLAUDE_MEM_GROK_BOT_INJECT_PLATFORM_SOURCE:"",CLAUDE_MEM_GROK_BOT_INJECT_PROJECTS_BY_AGENT:"",CLAUDE_MEM_GROK_BOT_INJECT_MAX_LINE_CHARS:"160",CLAUDE_MEM_GROK_BOT_INJECT_DEBOUNCE_MS:"1500",CLAUDE_MEM_GROK_BOT_INJECT_STANDING_LINE:"",CLAUDE_MEM_CCS_ALIGN_ENABLED:"true",CLAUDE_MEM_CCS_ALIGN_VIEWER_IDS:"ccs-align",CLAUDE_MEM_CCS_ALIGN_TRIGGER_TYPES:"decision,bugfix,security_alert,sensitive",CLAUDE_MEM_CCS_ALIGN_PATCH_SHADOWS:"false",CLAUDE_MEM_QUEUE_ENGINE:"sqlite",CLAUDE_MEM_REDIS_URL:"",CLAUDE_MEM_REDIS_HOST:"127.0.0.1",CLAUDE_MEM_REDIS_PORT:"6379",CLAUDE_MEM_REDIS_MODE:"external",CLAUDE_MEM_QUEUE_REDIS_PREFIX:`claude_mem_${process.env.CLAUDE_MEM_WORKER_PORT??String(nt())}`,CLAUDE_MEM_AUTH_MODE:"api-key",CLAUDE_MEM_RUNTIME:"worker",CLAUDE_MEM_SERVER_URL:`http://127.0.0.1:${process.env.CLAUDE_MEM_SERVER_PORT??String(rt())}`,CLAUDE_MEM_SERVER_API_KEY:"",CLAUDE_MEM_SERVER_PROJECT_ID:"",CLAUDE_MEM_SERVER_BETA_URL:`http://127.0.0.1:${process.env.CLAUDE_MEM_SERVER_PORT??String(rt())}`,CLAUDE_MEM_SERVER_BETA_API_KEY:"",CLAUDE_MEM_SERVER_BETA_PROJECT_ID:"",CLAUDE_MEM_DEDUP_ENABLED:"false",CLAUDE_MEM_DEDUP_COSINE_THRESHOLD:"0.80",CLAUDE_MEM_DEDUP_IDF_VETO_DF:"10",CLAUDE_MEM_DEDUP_MIN_SHARED_TOKENS:"2",CLAUDE_MEM_DEDUP_MIN_PROJECT_DOCS:"10",CLAUDE_MEM_DEDUP_MAX_SCAN:"2000",CLAUDE_MEM_DEDUP_MAX_BACKFILL_ROWS:"50000",CLAUDE_MEM_TOOL_USES_SEARCH_ENABLED:"false",CLAUDE_MEM_TOOL_RESULT_PREVIEW_ENABLED:"false",CLAUDE_MEM_TOOL_USES_RETENTION_DAYS:"0",CLAUDE_MEM_LOG_RETENTION_DAYS:"30",CLAUDE_MEM_WORKER_AUTOSTART:"true",CLAUDE_MEM_PROJECT_NAME_SOURCE:"path"};static getAllDefaults(){return{...this.DEFAULTS}}static defaultsForSettingsPath(e){let s={...this.DEFAULTS},n=(0,Y.dirname)(e),r=String(nn(process.env.CLAUDE_MEM_WORKER_PORT)??nt(n)),o=process.env.CLAUDE_MEM_SERVER_PORT??String(rt(n));return s.CLAUDE_MEM_WORKER_PORT=r,s.CLAUDE_MEM_QUEUE_REDIS_PREFIX=`claude_mem_${r}`,s.CLAUDE_MEM_SERVER_URL=`http://127.0.0.1:${o}`,s.CLAUDE_MEM_SERVER_BETA_URL=`http://127.0.0.1:${o}`,s}static get(e){let s=process.env[e]??this.DEFAULTS[e];return e==="CLAUDE_MEM_WORKER_HOST"?this.normalizeWorkerHost(s):e==="CLAUDE_MEM_DATA_DIR"?q(s):s}static normalizeWorkerHost(e){return e==="localhost"?"127.0.0.1":e}static finalizeSettings(e,s,n=console.warn){let r=s?this.applyEnvOverrides(e,n):e;r.CLAUDE_MEM_WORKER_HOST=this.normalizeWorkerHost(r.CLAUDE_MEM_WORKER_HOST);let o=r.CLAUDE_MEM_DATA_DIR?.trim();return o&&r.CLAUDE_MEM_TRANSCRIPTS_CONFIG_PATH===this.DEFAULTS.CLAUDE_MEM_TRANSCRIPTS_CONFIG_PATH&&(r.CLAUDE_MEM_TRANSCRIPTS_CONFIG_PATH=(0,Y.join)(q(o),"transcript-watch.json")),r}static getInt(e){let s=this.get(e);return parseInt(s,10)}static environmentOverride(e,s=console.warn){if(process.env[e]!==void 0)return process.env[e];if(e==="CLAUDE_MEM_EMBEDDING_PROCESS_NICE")return process.env.CLAUDE_MEM_CHROMA_PROCESS_NICE;if(e==="CLAUDE_MEM_EMBEDDING_BACKFILL_PAUSE_RATIO")return process.env.CLAUDE_MEM_CHROMA_BACKFILL_PAUSE_RATIO;if(e==="CLAUDE_MEM_EMBEDDING_MAX_THREADS"){let r=process.env.CLAUDE_MEM_CHROMA_MAX_THREADS?.trim();return r&&r!=="0"?r:void 0}if(e!=="CLAUDE_MEM_SEARCH_BY_MEANING")return;if(process.env.CLAUDE_MEM_DISABLE_VECTOR_SEARCH?.trim().toLowerCase()==="true")return"false";if(process.env.CLAUDE_MEM_CHROMA_MODE?.trim().toLowerCase()==="remote")return an("env",s),"false";let n=process.env.CLAUDE_MEM_CHROMA_ENABLED;return n==="true"||n==="false"?n:void 0}static resetRemoteChromaWarningsForTest(){Ht.clear()}static applyEnvOverrides(e,s=console.warn){let n={...e};for(let r of Object.keys(this.DEFAULTS)){let o=this.environmentOverride(r,s);o!==void 0&&(n[r]=o)}return n}static loadFromFile(e,s=!0,n={}){let r=n.warn??console.warn,o=i=>this.finalizeSettings(i,s,r);try{let i=this.defaultsForSettingsPath(e);if(!(0,K.existsSync)(e)){if(!n.readOnly)try{let u={...i};delete u.CLAUDE_MEM_SEARCH_BY_MEANING,ee(e,u,{mode:384});for(let T of on)ne(e,T.markerTag);ne(e,Se),ne(e,ke),r("[SETTINGS] Created settings file with defaults:",e)}catch(u){r("[SETTINGS] Failed to create settings file, using in-memory defaults:",e,u instanceof Error?u.message:String(u))}return o(i)}let a=(0,K.readFileSync)(e,"utf-8"),_=Nt(a),c=de(_),E=c!==_,d=ds(_),m=E&&Object.keys(d).some(u=>u!=="env");if(E&&!m&&!n.readOnly)try{ee(e,c,{mode:384}),r("[SETTINGS] Migrated settings file from nested to flat schema:",e)}catch(u){r("[SETTINGS] Failed to auto-migrate settings file:",e,u instanceof Error?u.message:String(u))}let S=mo(c,e);if(S!==null){let u=String(c.CLAUDE_MEM_MODEL).trim();if(c={...c,CLAUDE_MEM_MODEL:S},!n.readOnly)try{ee(e,m?{...d,env:c}:c,{mode:384}),r(`[SETTINGS] Migrated Claude model off the pinned ${u} to ${S}:`,e)}catch(T){r("[SETTINGS] Failed to migrate the pinned Claude model:",e,T instanceof Error?T.message:String(T))}}if(To(c)){let u=String(c.CLAUDE_MEM_OPENROUTER_MODEL).trim();if(c={...c,CLAUDE_MEM_OPENROUTER_MODEL:this.DEFAULTS.CLAUDE_MEM_OPENROUTER_MODEL},!n.readOnly)try{ee(e,m?{...d,env:c}:c,{mode:384}),r(`[SETTINGS] Migrated OpenRouter model off the retired default ${u} to ${this.DEFAULTS.CLAUDE_MEM_OPENROUTER_MODEL}:`,e)}catch(T){r("[SETTINGS] Failed to migrate the retired OpenRouter model:",e,T instanceof Error?T.message:String(T))}}for(let u of on){if((0,K.existsSync)(Fe(e,u.markerTag)))continue;if(c[u.key]!==u.legacy){n.readOnly||ne(e,u.markerTag);continue}if(n.readOnly&&u.applyOnlyWhenSaved)continue;let T=c;if(c={...c,[u.key]:this.DEFAULTS[u.key]},!n.readOnly)try{ee(e,m?{...d,env:c}:c,{mode:384}),ne(e,u.markerTag),r(`[SETTINGS] Migrated ${u.key} off the old ${u.legacy}${u.unit} default to ${this.DEFAULTS[u.key]}${u.unit}:`,e)}catch(M){u.applyOnlyWhenSaved&&(c=T);let p=`${u.key}\0${e}`;ot.has(p)||(ot.add(p),r(u.applyOnlyWhenSaved?`[SETTINGS] Failed to migrate ${u.key}; keeping the saved ${u.legacy} (reported once per process):`:`[SETTINGS] Failed to migrate ${u.key}; using the new default in memory (reported once per process):`,e,M instanceof Error?M.message:String(M)))}}let A=Pe(c.CLAUDE_MEM_DISABLE_VECTOR_SEARCH),g=Pe(c.CLAUDE_MEM_CHROMA_MODE),R=typeof A=="string"&&A.trim().toLowerCase()==="true",I=typeof g=="string"&&g.trim().toLowerCase()==="remote",N=Pe(c.CLAUDE_MEM_CHROMA_ENABLED)==="false",O=c.CLAUDE_MEM_SEARCH_BY_MEANING!==void 0;!O&&I&&an(e,r),c.CLAUDE_MEM_EMBEDDING_PROCESS_NICE===void 0&&c.CLAUDE_MEM_CHROMA_PROCESS_NICE!==void 0&&(c={...c,CLAUDE_MEM_EMBEDDING_PROCESS_NICE:c.CLAUDE_MEM_CHROMA_PROCESS_NICE}),c.CLAUDE_MEM_EMBEDDING_BACKFILL_PAUSE_RATIO===void 0&&c.CLAUDE_MEM_CHROMA_BACKFILL_PAUSE_RATIO!==void 0&&(c={...c,CLAUDE_MEM_EMBEDDING_BACKFILL_PAUSE_RATIO:c.CLAUDE_MEM_CHROMA_BACKFILL_PAUSE_RATIO});let f=Pe(c.CLAUDE_MEM_CHROMA_MAX_THREADS),b=typeof f=="number"&&Number.isFinite(f)?String(f):typeof f=="string"?f.trim():"";if(c.CLAUDE_MEM_EMBEDDING_MAX_THREADS===void 0&&b&&b!=="0"&&(c={...c,CLAUDE_MEM_EMBEDDING_MAX_THREADS:b}),!O&&(R||I)){if(c={...c,CLAUDE_MEM_SEARCH_BY_MEANING:"false"},!n.readOnly&&!(0,K.existsSync)(Fe(e,Se)))try{ee(e,m?{...d,env:c}:c,{mode:384}),ne(e,Se)}catch(u){r("[SETTINGS] Failed to save the keyword-only search setting:",e,u instanceof Error?u.message:String(u))}}else if(!(0,K.existsSync)(Fe(e,Se)))if(!O&&N){if(c={...c,CLAUDE_MEM_SEARCH_BY_MEANING:"false"},!n.readOnly)try{ee(e,m?{...d,env:c}:c,{mode:384}),ne(e,Se)}catch(u){r("[SETTINGS] Failed to save the keyword-only search setting:",e,u instanceof Error?u.message:String(u))}}else n.readOnly||ne(e,Se);if(!(0,K.existsSync)(Fe(e,ke))){let u=c.CLAUDE_MEM_SEARCH_MAX_DISTANCE;if(typeof u=="number"||typeof u=="string"&&u.trim()!==""){if(c={...c,CLAUDE_MEM_SEARCH_MAX_DISTANCE:i.CLAUDE_MEM_SEARCH_MAX_DISTANCE},!n.readOnly)try{ee(e,m?{...d,env:c}:c,{mode:384}),ne(e,ke),r("[SETTINGS] Reset the Chroma CLAUDE_MEM_SEARCH_MAX_DISTANCE cutoff. Set it again using cosine distance:",e)}catch(M){let p=`${ke}\0${e}`;ot.has(p)||(ot.add(p),r("[SETTINGS] Could not save the cosine-distance migration. The old Chroma cutoff is disabled in memory:",e,M instanceof Error?M.message:String(M)))}}else n.readOnly||ne(e,ke)}let P={...i};for(let u of Object.keys(i))c[u]!==void 0&&(P[u]=Pe(c[u]));return o(P)}catch(i){r("[SETTINGS] Failed to load settings, using defaults:",e,i instanceof Error?i.message:String(i));let a=this.defaultsForSettingsPath(e);return o(a)}}};var En=require("crypto");function $e(t){let e=(t??"").normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s]/gu," ").replace(/\s+/g," ").trim();return/[\p{L}\p{N}]/u.test(e)?e:""}function Gt(t,e){let s=$e(t);if(!s||s!==$e(e))return!1;let n=r=>((r??"").normalize("NFC").toLowerCase().trim().replace(/^__([\s\S]*\s[\s\S]*)__$/u,"$1").match(/!==?|[\p{L}\p{N}\p{M}._/\\:@#=<>+~-]+/gu)??[]).map(o=>/^(?:\.+)$|[/\\]\.+$/u.test(o)?o:o.replace(/\.+$/u,"")).filter(o=>/^(?:\.+|[<>=]+|!==?)$/u.test(o)||/[/\\]/.test(o)||/[\p{L}\p{N}]/u.test(o)&&(/[._@#=<>+~]/.test(o)||/[\p{L}\p{N}\p{M}]:+[\p{L}\p{N}\p{M}]/u.test(o)||/^(?:-\d|--[\p{L}\p{N}])/u.test(o)||/^[a-z]:$/u.test(o)));return JSON.stringify(n(t))===JSON.stringify(n(e))}function ge(t){return(t??"").toLowerCase().trim().split(/\s+/).filter(Boolean)}var _n=!1;function ie(t,...e){return typeof t.iterate=="function"?t.iterate(...e):(_n||(_n=!0,l.warn("DB","bun:sqlite lacks Statement.iterate(); falling back to .all()",{bunVersion:typeof Bun<"u"?Bun.version:"unknown",requiredBunVersion:">=1.1.31",impact:"rows are materialized in memory; upgrade Bun to restore streaming"})),t.all(...e))}function Wt(t,e){return Math.log(1+e/(t+.5))}function dn(t,e){return s=>Wt(t(s),e)}function Re(t,e){return!!t&&!!e}function Be(t,e,s,n=!1){let r=$e(s);if(r==="")return null;let o=y(e),i=n?"subagent":"main";return(0,En.createHash)("sha256").update(`${t}\0${o}\0${i}\0${r}`).digest("hex").slice(0,32)}function un(t,e,s,n){if(s===null)return null;let r=t.prepare(`SELECT id, title, occurrence_count, created_at_epoch FROM observations WHERE project = ? AND title_norm_key = ? ORDER BY ${v("created_at_epoch")} ASC, id ASC`);try{for(let o of ie(r,e,s)){let i=o;if(Gt(n,i.title))return{id:i.id,occurrence_count:i.occurrence_count,created_at_epoch:i.created_at_epoch}}return null}finally{r.finalize()}}function ln(t,e,s){let n=[...new Set(ge(s))],r=t.prepare("INSERT INTO token_df (project, token, df) VALUES (?, ?, 1) ON CONFLICT(project, token) DO UPDATE SET df = df + 1");for(let o of n)r.run(e,o);t.prepare("INSERT INTO dedup_meta (project, doc_count) VALUES (?, 1) ON CONFLICT(project) DO UPDATE SET doc_count = doc_count + 1").run(e)}function pn(t,e){return Wt(t+1,e)}function it(t,e,s,n){let r=$e(t),o=new Map,i=[];for(let E of n){if(o.has(E))continue;let d=e(E);o.set(E,d),i.push(E)}let a=new Float64Array(i.length),_=0,c=[];for(let E=0;E<i.length;E++){let d=i[E],m=o.get(d);a[E]=m,_+=m*m,m>s&&c.push(d)}return{raw:t,norm:r,tokens:i,weights:a,tokenMap:o,normSq:_,vetoTokens:c}}function mn(t,e,s){if(t.norm!==""&&t.norm===e.norm&&Gt(t.raw,e.raw))return{tier:"exact",method:"exact",score:1};let n=s.minSharedTokens??2,r=t.tokens,o=e.tokenMap;if(r.length<n||o.size<n)return{tier:"none",method:"none",score:0};let i=t.vetoTokens;for(let S=0;S<i.length;S++)if(!o.has(i[S]))return{tier:"none",method:"none",score:0};let a=t.tokenMap,_=e.vetoTokens;for(let S=0;S<_.length;S++)if(!a.has(_[S]))return{tier:"none",method:"none",score:0};let c=t.weights,E=0,d=0;for(let S=0;S<r.length;S++){let A=o.get(r[S]);A!==void 0&&(E++,d+=c[S]*A)}if(E<n)return{tier:"none",method:"none",score:0};let m=t.normSq===0||e.normSq===0?0:d/Math.sqrt(t.normSq*e.normSq);return m>=s.cosineThreshold?{tier:"candidate",method:"idf_cosine",score:m}:{tier:"none",method:"none",score:0}}function Tn(t,e){return t.prepare("SELECT doc_count FROM dedup_meta WHERE project = ?").get(e)?.doc_count??0}function Sn(t,e,s){let n=Tn(t,e),r=s===void 0?t.prepare("SELECT token, df FROM token_df WHERE project = ?").all(e):t.prepare("SELECT token, df FROM token_df WHERE project = ? AND token IN (SELECT value FROM json_each(?))").all(e,JSON.stringify([...new Set(s)])),o=new Map(r.map(i=>[i.token,i.df]));return{idfFn:dn(i=>o.get(i)??0,n),docCount:n}}function fn(t){return t.prepare("INSERT OR IGNORE INTO observation_dedup_candidates (observation_id, duplicate_of_id, project, method, score, status, created_at, created_at_epoch) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")}function gn(t,e,s){return Tn(t,e)>=s}function So(t,e,s=Number.POSITIVE_INFINITY){return t.transaction(()=>{let n=t.prepare("SELECT COUNT(*) c FROM observations WHERE project = ?").get(e).c;if(n>s)return l.warn("DEDUP",`Skipping dedup backfill for project ${e}: ${n} rows exceeds cap ${s} (CLAUDE_MEM_DEDUP_MAX_BACKFILL_ROWS)`),0;let r=t.prepare("SELECT o.id, o.title, o.agent_id, o.agent_type, s.platform_source FROM observations o LEFT JOIN sdk_sessions s ON s.memory_session_id = o.memory_session_id WHERE o.project = ?").all(e),o=t.prepare("UPDATE observations SET title_norm_key = ? WHERE id = ?"),i=t.prepare("INSERT INTO token_df (project, token, df) VALUES (?, ?, ?)"),a=new Map;for(let _ of r){o.run(Be(e,_.platform_source,_.title,Re(_.agent_id,_.agent_type)),_.id);for(let c of new Set(ge(_.title)))a.set(c,(a.get(c)??0)+1)}t.prepare("DELETE FROM token_df WHERE project = ?").run(e);for(let[_,c]of a)i.run(e,_,c);return t.prepare("INSERT INTO dedup_meta (project, doc_count, last_rebuild_doc_count, deleted_since_rebuild) VALUES (?, ?, ?, 0) ON CONFLICT(project) DO UPDATE SET doc_count = excluded.doc_count, last_rebuild_doc_count = excluded.last_rebuild_doc_count, deleted_since_rebuild = 0").run(e,r.length,r.length),r.length}).immediate()}function fo(t,e,s){let n=Math.trunc(s.maxBackfillRows),r=Number.isSafeInteger(n)&&n<Number.MAX_SAFE_INTEGER?Math.max(0,n)+1:-1,o=t.prepare("SELECT id, title FROM observations WHERE project = ? AND title IS NOT NULL ORDER BY id ASC LIMIT ?").all(e,r);if(o.length<2)return 0;if(o.length>s.maxBackfillRows)return l.warn("DEDUP",`Skipping dedup sweep for project ${e}: more than ${s.maxBackfillRows} rows`),0;let{idfFn:i,docCount:a}=Sn(t,e),_={cosineThreshold:s.cosineThreshold,vetoThetaIdf:pn(s.idfVetoDf,a),minSharedTokens:s.minSharedTokens},c=o.map(f=>new Set(ge(f.title))),E=new Map;for(let f of c)for(let b of f)E.set(b,(E.get(b)??0)+1);let d=Math.max(2,Math.ceil(Math.sqrt(o.length))*4),m=new Map;c.forEach((f,b)=>{for(let P of f){let u=E.get(P);if(u<2||u>d)continue;let T=m.get(P);T||(T={ids:[],cursor:0},m.set(P,T)),T.ids.push(b)}});let S=fn(t),A=new Date().toISOString(),g=Date.now(),R=0,I=new Uint32Array(o.length),N=[],O=new Array(o.length);for(let f=0;f<o.length;f++){for(let P of c[f]){let u=m.get(P);if(!u)continue;let{ids:T}=u;for(;u.cursor<T.length&&T[u.cursor]<=f;)u.cursor++;for(let M=u.cursor;M<T.length;M++){let p=T[M],C=I[p];C===0&&N.push(p),I[p]=C+1}}if(N.length===0)continue;let b;for(let P=0;P<N.length;P++){let u=N[P],T=I[u];if(I[u]=0,T<s.minSharedTokens)continue;b??=O[f]??=it(o[f].title,i,_.vetoThetaIdf,c[f]);let M=O[u]??=it(o[u].title,i,_.vetoThetaIdf,c[u]),p=mn(b,M,_);p.tier==="candidate"&&(R+=S.run(o[u].id,o[f].id,e,p.method,p.score,"pending",A,g).changes)}N.length=0}return R}function Rn(t,e){return t.prepare("SELECT DISTINCT project FROM observations").all().map(n=>n.project).map(n=>{let r=So(t,n,e.maxBackfillRows),o=fo(t,n,e);return{project:n,docs:r,candidates:o}})}function hn(t,e,s,n,r){if(!n)return 0;let o=f=>t.prepare(`SELECT id, title, created_at_epoch FROM observations WHERE project = ? AND id != ? AND title IS NOT NULL AND created_at_epoch ${f} ${W} ORDER BY created_at_epoch DESC, id DESC LIMIT ?`).all(e,s,r.maxScan),i=o(">="),a=o("<"),_=[...i,...a].sort((f,b)=>$(b.created_at_epoch)-$(f.created_at_epoch)||b.id-f.id).slice(0,r.maxScan);if(_.length===0)return 0;let c=ge(n),E=new Set(c),d=_.map(f=>{let b=ge(f.title);for(let P of b)E.add(P);return b}),{idfFn:m,docCount:S}=Sn(t,e,E),A={cosineThreshold:r.cosineThreshold,vetoThetaIdf:pn(r.idfVetoDf,S),minSharedTokens:r.minSharedTokens};_.length===r.maxScan&&l.debug("DEDUP",`Tier-1 scan hit MAX_SCAN=${r.maxScan} for project ${e}; older rows covered by dedup-scan`);let g=fn(t),R=new Date().toISOString(),I=Date.now(),N=it(n,m,A.vetoThetaIdf,c),O=0;for(let f=0;f<_.length;f++){let b=_[f],P=it(b.title,m,A.vetoThetaIdf,d[f]),u=mn(N,P,A);u.tier==="candidate"&&(O+=g.run(s,b.id,e,u.method,u.score,"pending",R,I).changes)}return O}var Et=require("fs");var Xe=String.raw`[A-Za-z0-9_.\-+/=~@#$%^*!?]`,ce=`(?=${Xe}{8})${Xe}*[A-Za-z]${Xe}*`,J=String.raw`(?:\\{0,3}["'])?`,F=String.raw`\s{0,8}`;function Xt(t){return new RegExp(`${t}${ce}`,"gi")}function An(t){let e=t.replace(/\\.|[a-z]/g,s=>s.length===1?`[${s}${s.toUpperCase()}]`:s);return String.raw`(?:^|\/\/|@|[^\w.\/@%-])${e}`}function dt(t){return`(?<=${t}${J}${F}[=:]${F}${J})`}var at=String.raw`(?:token|secret|api_key)`,ct=String.raw`\\{0,3}["']`,jt=String.raw`(?<!\\)"`,go=String.raw`(?:^|[\s?&]|\\[nrt]|${jt})`,Ro=String.raw`(?:^|\n|\\n|${jt})[ \t]{0,8}(?:-[ \t]{1,8})?`,ho=String.raw`(?:${ct})?[ \t]{0,8}(?:$|\r?\n|\\{1,3}[rn]|#|${jt})`,Ao=new RegExp([`${dt(String.raw`\b\w*_${at}`)}${ce}`,`(?<=${ct}${at}${ct}${F}:${F}${ct})${ce}`,`(?<=${go}${at}=${J})${ce}(?!\\(|${Xe})`,String.raw`(?<=--(?:[a-z0-9]+[-_])*(?:token|secret|api[-_]key)(?:=|[ \t]{1,8})${J})${ce}`,`(?<=${Ro}${at}:[ \\t]{1,8}${J})${ce}(?=${ho})`].join("|"),"gi"),No=String.raw`(?:(?<=\\[nrt])|\b)`;function Ln(t){let e=t.regex.source.replace(/(^|\||\(\?:|\(\?<=)\\b/g,`$1${No}`);return{...t,regex:new RegExp(e,t.regex.flags)}}var Oo=String.raw`[^\\\n\r"'\`<]`,Io=/cookie/i,bo=/aws_secret_access_key|secretaccesskey/i,Co=/aws_session_token|sessiontoken/i,Lo=/gh[oprsu]_|github_pat_/,Do=/hooks\.slack\.com/i,Mo=/discord(?:app)?\.com/i,yo=/passw|_pwd/i,vo=/token|secret|api[_-]key/i,Nn=/authorization/i,Uo=/bearer/i,wo=/basic/i,Dn={cookie_header:t=>Io.test(t),url_credentials:t=>t.includes("://")&&t.includes("@"),aws_access_key:t=>t.includes("AKIA")||t.includes("ASIA"),aws_secret_key:t=>bo.test(t),aws_session_token:t=>Co.test(t),github_pat:t=>t.includes("_")&&Lo.test(t),openai_key:t=>t.includes("sk-"),anthropic_key:t=>t.includes("sk-ant-"),slack_token:t=>t.includes("xox")||t.includes("xapp-"),jwt:t=>t.includes("eyJ"),private_key_pem:t=>t.includes("PRIVATE KEY"),stripe_key:t=>t.includes("_live_")||t.includes("_test_")||t.includes("whsec_"),google_api_key:t=>t.includes("AIza"),google_oauth_token:t=>t.includes("ya29."),gitlab_token:t=>t.includes("glpat-")||t.includes("gldt-")||t.includes("glrt-"),huggingface_token:t=>t.includes("hf_"),npm_token:t=>t.includes("npm_"),docker_pat:t=>t.includes("dckr_pat_"),linear_key:t=>t.includes("lin_api_"),notion_token:t=>t.includes("ntn_")||t.includes("secret_"),sendgrid_key:t=>t.includes("SG."),digitalocean_token:t=>t.includes("_v1_"),shopify_token:t=>t.includes("shp")&&t.includes("_"),pypi_token:t=>t.includes("pypi-AgE"),databricks_token:t=>t.includes("dapi"),vault_token:t=>t.includes("hvs.")||t.includes("hvb."),nvidia_nim_key:t=>t.includes("nvapi-"),runcrate_key:t=>t.includes("rc_live_"),groq_key:t=>t.includes("gsk_"),xai_key:t=>t.includes("xai-"),perplexity_key:t=>t.includes("pplx-"),supabase_token:t=>t.includes("sbp_"),sentry_token:t=>t.includes("sntry"),grafana_token:t=>t.includes("glsa_")||t.includes("glc_"),postman_key:t=>t.includes("PMAK-"),pulumi_token:t=>t.includes("pul-"),doppler_token:t=>t.includes("dp.pt."),heroku_key:t=>t.includes("HRKU-AA"),atlassian_token:t=>t.includes("ATATT3"),slack_webhook:t=>Do.test(t),discord_webhook:t=>Mo.test(t),claude_mem_key:t=>t.includes("cmem_")||t.includes("cm_pro_"),generic_password:t=>yo.test(t),generic_token:t=>vo.test(t),bearer_token:t=>Nn.test(t)&&Uo.test(t),basic_auth:t=>Nn.test(t)&&wo.test(t)},xo=[{name:"cookie_header",regex:new RegExp(`(?<=(?:\\b(?:set-)?cookie)${J}${F}[=:]${F}(?:\\[${F})?${J})(?![ \\t])${Oo}{4,}`,"gi")},{name:"url_credentials",regex:/(?<=\b[a-z][a-z0-9+.-]*:\/\/[^\s:\/@'"<>]*:)(?![${<])[^\s\/@'"<>]+(?=@)/gi},{name:"aws_access_key",regex:/(?:AKIA|ASIA)[0-9A-Z]{16}/g},{name:"aws_secret_key",regex:new RegExp(`${dt(String.raw`(?:aws_secret_access_key|\bSecretAccessKey)`)}[A-Za-z0-9/+=]{40}`,"gi")},{name:"aws_session_token",regex:new RegExp(`${dt(String.raw`\b(?:aws_session_token|SessionToken)`)}[A-Za-z0-9/+=]{100,}`,"gi")},{name:"github_pat",regex:/\bgh[oprsu]_[A-Za-z0-9]{36}\b|\bgithub_pat_[A-Za-z0-9_]{82}\b/g},{name:"openai_key",regex:/\bsk-(?!ant-)[A-Za-z0-9_-]{20,}(?!\w)/g},{name:"anthropic_key",regex:/\bsk-ant-[A-Za-z0-9_-]{20,}(?!\w)/g},{name:"slack_token",regex:/\b(?:xox[abeprs]|xapp)-[A-Za-z0-9-]{10,}(?!\w)/g},{name:"jwt",regex:/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+(?!\w)/g},{name:"private_key_pem",regex:/-----BEGIN (?:RSA |DSA |EC |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----[\s\S]*?-----END (?:RSA |DSA |EC |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----/g},{name:"stripe_key",regex:/\b(?:(?:sk|pk|rk)_(?:live|test)_[A-Za-z0-9]{24,}|whsec_[A-Za-z0-9]{32,})\b/g},{name:"google_api_key",regex:/\bAIza[0-9A-Za-z_-]{35}(?!\w)/g},{name:"google_oauth_token",regex:/\bya29\.(?:c\.)?[0-9A-Za-z_-]{20,}(?!\w)/g},{name:"gitlab_token",regex:/\bgl(?:pat|dt|rt)-[A-Za-z0-9_-]{20,}(?:\.[A-Za-z0-9_-]+)*(?!\w)/g},{name:"huggingface_token",regex:/\bhf_[A-Za-z0-9]{30,}\b/g},{name:"npm_token",regex:/\bnpm_[A-Za-z0-9]{36}\b/g},{name:"docker_pat",regex:/\bdckr_pat_[A-Za-z0-9_-]{27,}(?!\w)/g},{name:"linear_key",regex:/\blin_api_[A-Za-z0-9]{40}(?!\w)/g},{name:"notion_token",regex:/\b(?:ntn_[A-Za-z0-9]{46}|secret_[A-Za-z0-9]{43})(?!\w)/g},{name:"sendgrid_key",regex:/\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}(?![\w-])/g},{name:"digitalocean_token",regex:/\bdo[opr]_v1_[a-f0-9]{64}\b/g},{name:"shopify_token",regex:/\bshp(?:at|ca|pa|ss)_[a-fA-F0-9]{32}\b/g},{name:"pypi_token",regex:/\bpypi-AgE[A-Za-z0-9_-]{50,}(?!\w)/g},{name:"databricks_token",regex:/\bdapi[a-f0-9]{32}(?:-\d)?(?!\w)/g},{name:"vault_token",regex:/\b(?:hvs\.[\w-]{90,120}|hvb\.[\w-]{138,300})(?![\w-])/g},{name:"nvidia_nim_key",regex:/\bnvapi-[A-Za-z0-9_-]{32,}(?!\w)/g},{name:"runcrate_key",regex:/\brc_live_[A-Za-z0-9_-]{24,}(?!\w)/g},{name:"groq_key",regex:/\bgsk_[A-Za-z0-9]{52}(?!\w)/g},{name:"xai_key",regex:/\bxai-[A-Za-z0-9_]{80}(?!\w)/g},{name:"perplexity_key",regex:/\bpplx-[A-Za-z0-9]{48}(?!\w)/g},{name:"supabase_token",regex:/\bsbp_[a-f0-9]{40}(?!\w)/g},{name:"sentry_token",regex:/\b(?:sntryu_[a-f0-9]{64}(?!\w)|sntrys_[A-Za-z0-9+\/]{20,}={0,2}_[A-Za-z0-9+\/]{43}(?![\w+\/]))/g},{name:"grafana_token",regex:/\b(?:glsa_[A-Za-z0-9]{32}_[A-Fa-f0-9]{8}(?!\w)|glc_[A-Za-z0-9+\/]{32,400}={0,2}(?![\w+\/=]))/g},{name:"postman_key",regex:/\bPMAK-[a-f0-9]{24}-[a-f0-9]{34}(?!\w)/g},{name:"pulumi_token",regex:/\bpul-[a-f0-9]{40}(?!\w)/g},{name:"doppler_token",regex:/\bdp\.pt\.[A-Za-z0-9]{43}(?!\w)/g},{name:"heroku_key",regex:/\bHRKU-AA[0-9A-Za-z_-]{58}(?![\w-])/g},{name:"atlassian_token",regex:/\bATATT3[A-Za-z0-9_=-]{186}(?![\w=-])/g},{name:"slack_webhook",regex:new RegExp(String.raw`(?<=${An(String.raw`hooks\.slack\.com`)}\/(?:services|workflows|triggers)\/T[A-Z0-9]+\/[A-Z0-9]+\/(?:[0-9]+\/)?)[A-Za-z0-9]{20,}(?!\w)`,"g")},{name:"discord_webhook",regex:new RegExp(String.raw`(?<=${An(String.raw`(?:(?:ptb|canary)\.)?discord(?:app)?\.com`)}\/api\/(?:v\d+\/)?webhooks\/[0-9]{17,20}\/)[A-Za-z0-9_-]{60,}(?![\w-])`,"g")},{name:"claude_mem_key",regex:/\bcmem_[A-Za-z0-9_-]{32,}|\bcm_pro_[A-Za-z0-9_-]{8,}/g}].map(Ln),Po=[{name:"generic_password",regex:Xt(dt(String.raw`\b(?:\w*_?(?:password|passwd)|\w+_pwd)`))},{name:"generic_token",regex:Ao},{name:"bearer_token",regex:Xt(`(?<=\\bAuthorization${J}${F}:${F}${J}Bearer${F})`)},{name:"basic_auth",regex:Xt(`(?<=\\bAuthorization${J}${F}:${F}${J}Basic${F})`)}].map(Ln),ko=xo.map(t=>({...t,prefilter:Dn[t.name]})),Fo=Po.map(t=>({...t,prefilter:Dn[t.name]})),$o="credential_reader_output",xc=`<redacted type='${$o}'/>`,he=String.raw`[^|;&\n]{0,500}`,z=String.raw`[ \t]+`,He=String.raw`(?:${z}-[^\s|;&]+(?:${z}[^\s|;&-][^\s|;&]*)?){0,20}`;function ae(t,e){return new RegExp(String.raw`(?<![\w.-])${t}(?:\.exe)?${e}`,"i")}var Pc=[ae("security",String.raw`${He}${z}find-(?:generic|internet)-password\b(?=${he}\s-[a-z]*[wg]\b)`),ae("gh",String.raw`${He}${z}auth${z}token\b`),ae("aws",String.raw`\s${he}\bsecretsmanager${z}get-secret-value\b`),ae("aws",String.raw`\s${he}\bssm${z}get-parameters?(?:-by-path)?\b(?=${he}--with-decryption\b)`),ae("op",String.raw`${He}${z}read\b`),ae("vault",String.raw`${He}${z}(?:read|kv${He}${z}get)\b`),ae("kubectl",String.raw`\s${he}\bget\s${he}(?<![\w-])secrets?(?![\w-])`),ae("pass",String.raw`${z}show\b`)];var _t=1024*1024,Bo=64*1024,Ho=1024,On=new Map,In=new Set;function Mn(t,e){In.has(t)||(In.add(t),e())}function Go(t,e){let s=On.get(e);if(s!==void 0)return s;let n=null;try{n=new RegExp(e,"g")}catch(r){Mn(`invalid\0${e}`,()=>l.warn("REDACT",`custom pattern "${t}" is not a valid regex, so nothing is being redacted for it`,{name:t},r instanceof Error?r:new Error(String(r))))}return On.set(e,n),n}function Wo(t){let e=[];for(let n of t.customPatterns??[]){if(!n.name||n.name.length===0){Mn(`nameless\0${n.regex}`,()=>l.warn("REDACT","custom pattern has no name, so nothing is being redacted for it",void 0,{pattern:n}));continue}let r=Go(n.name,n.regex);r&&e.push({name:n.name,regex:r})}e.push(...ko),t.genericEnabled&&e.push(...Fo);let s=new Set(t.disabledBuiltinPatterns??[]);return s.size>0?e.filter(n=>!s.has(n.name)):e}function yn(t,e){if(!e.enabled||t.length===0)return{redacted:t,counts:{},oversize:!1};let s=Wo(e),n=t.length>_t,r={},o=a=>(r[a]=(r[a]??0)+1,`<redacted type='${a}'/>`),i=t;if(n)i=Ko(t,Xo(t,s),o);else for(let a of s)a.prefilter&&!a.prefilter(i)||(a.regex.lastIndex=0,i=i.replace(a.regex,()=>o(a.name)));return e.logMatches&&Object.keys(r).length>0&&l.debug("REDACT","patterns matched",void 0,{counts:r}),{redacted:i,counts:r,oversize:n}}function Xo(t,e){let s=[],n=e.findIndex(o=>o.name==="private_key_pem");n!==-1&&s.push(...jo(t,n));let r=_t-Bo;for(let o=0;;o+=r){let i=t.slice(o,o+_t),a=o+_t>=t.length;if(e.forEach((_,c)=>{if(!(_.prefilter&&!_.prefilter(i)))for(let E of i.matchAll(_.regex)){if(E[0].length===0)continue;let d=o+E.index,m=d+E[0].length;if(!a&&E.index+E[0].length===i.length&&E.index<r+Ho){let S=t.indexOf(`
`,m);m=S===-1?t.length:S}s.push({start:d,end:m,name:_.name,priority:c})}}),a)return s}}function jo(t,e){let s=[],n="(?:RSA |DSA |EC |OPENSSH |PGP |ENCRYPTED )?PRIVATE KEY(?: BLOCK)?-----",r=new RegExp(`-----BEGIN ${n}`,"g"),o=new RegExp(`-----END ${n}`,"g");for(let i=r.exec(t);i;i=r.exec(t)){o.lastIndex=r.lastIndex;let a=o.exec(t)?o.lastIndex:t.length;s.push({start:i.index,end:a,name:"private_key_pem",priority:e}),r.lastIndex=a}return s}function Ko(t,e,s){e.sort((i,a)=>i.start-a.start);let n=[];for(let i of e){let a=n[n.length-1];if(!a||i.start>=a.end){n.push({...i});continue}a.end=Math.max(a.end,i.end),i.priority<a.priority&&(a.name=i.name,a.priority=i.priority)}let r=[],o=0;for(let i of n)r.push(t.slice(o,i.start),s(i.name)),o=i.end;return r.push(t.slice(o)),r.join("")}function Yo(t){let e=t;if(typeof t=="string"){if(t.trim()==="")return[];try{e=JSON.parse(t)}catch(s){return l.warn("REDACT","failed to parse CLAUDE_MEM_REDACT_CUSTOM_PATTERNS as JSON",void 0,s instanceof Error?s:new Error(String(s))),[]}}return Array.isArray(e)?e.filter(s=>s&&typeof s.name=="string"&&typeof s.regex=="string"):(l.warn("REDACT","CLAUDE_MEM_REDACT_CUSTOM_PATTERNS is not a JSON array, ignoring"),[])}function Vo(t){return{enabled:t.CLAUDE_MEM_REDACT_ENABLED==="true",disabledBuiltinPatterns:(t.CLAUDE_MEM_REDACT_DISABLED_BUILTINS??"").split(",").map(e=>e.trim()).filter(Boolean),customPatterns:Yo(t.CLAUDE_MEM_REDACT_CUSTOM_PATTERNS??"[]"),logMatches:t.CLAUDE_MEM_REDACT_LOG_MATCHES==="true",genericEnabled:t.CLAUDE_MEM_REDACT_GENERIC_ENABLED==="true"}}var Ge=null,bn=0,qo=5e3,We=null,Cn=!1,zo={enabled:!0,disabledBuiltinPatterns:[],customPatterns:[],logMatches:!1},Jo=/"CLAUDE_MEM_REDACT_ENABLED"\s*:\s*"true"/;function Qo(t){if(!(0,Et.existsSync)(t))return null;try{return(0,Et.readFileSync)(t,"utf-8")}catch{return""}}function Zo(t){if(t===null)return!1;try{let e=JSON.parse(De(t));return e===null||typeof e!="object"||Array.isArray(e)}catch{return!0}}function ei(t,e,s){return process.env.CLAUDE_MEM_REDACT_ENABLED==="false"||!(We?.enabled===!0||Jo.test(e))?s:(Cn||(Cn=!0,l.warn("REDACT","settings.json could not be read; secret redaction stays on until it is repaired",{settingsPath:t,using:We?.enabled?"the last configuration that loaded":"the built-in patterns"})),We?.enabled?We:zo)}function vn(t=Qe){let e=Date.now();if(Ge&&e-bn<qo)return Ge;let s=fe.loadFromFile(t),n=Vo(s),r=Qo(t);return Zo(r)?Ge=ei(t,r,n):(Ge=n,We=n),bn=e,Ge}var kc=new RegExp(`^${Xe}{8,}$`);var Fc=new RegExp(`^(${F}Bearer${F})${ce}`,"i");var $c=new RegExp(`^(${F}Basic${F})${ce}`,"i");var ut=["private","claude-mem-context","system_instruction","system-instruction","persisted-output","system-reminder"],ti=new Set(ut),Un=/<([A-Za-z_][A-Za-z0-9_-]*)/y,wn=/<\/([A-Za-z_][A-Za-z0-9_-]*)\s*>/y;function si(t){let e=Object.fromEntries(ut.map(E=>[E,0]));if(!t.includes("<"))return{text:t,counts:e,total:0};let s=t.length,n=-1,r=new Map,o=[],i=0,a=0;for(;a<s;){if(t.charCodeAt(a)!==60){a+=1;continue}wn.lastIndex=a;let E=wn.exec(t);if(E){let m=E[1],S=r.get(m),A=S&&S.head<S.items.length?S.items[S.head]:void 0;A&&a>=A.attrEnd&&(S.head+=1,o.push([A.start,a+E[0].length]),e[m]+=1,i+=1),a+=E[0].length;continue}Un.lastIndex=a;let d=Un.exec(t);if(d&&ti.has(d[1])){let m=d[1],S=a+d[0].length;if(S>n){let R=t.indexOf(">",S);n=R===-1?s:R}let A={start:a,attrEnd:n},g=r.get(m);g?g.items.push(A):r.set(m,{items:[A],head:0}),a=S;continue}a+=1}o.sort((E,d)=>E[0]-d[0]);let _="",c=0;for(let[E,d]of o)E>c&&(_+=t.slice(c,E)),d>c&&(c=d);return _+=t.slice(c),{text:_,counts:e,total:i}}var xn=100;function ni(t){return ri(t,si(t))}function ri(t,{text:e,counts:s,total:n}){return n>xn&&l.warn("SYSTEM","tag count exceeds limit",void 0,{tagCount:n,maxAllowed:xn,contentLength:t.length}),{stripped:yn(e.trim(),vn()).redacted,counts:s}}function Ae(t){return ni(t).stripped}var oi=["task-notification"],Xc=new RegExp(`^\\s*<(${oi.join("|")})\\b[^>]*>(?:(?!<\\1\\b|</\\1\\b)[\\s\\S])*</\\1>\\s*$`),jc=256*1024;function Pn(t,e,s){let n=Math.min(t.length,Math.max(0,Math.floor(e))),r=Math.max(n,t.length-Math.max(0,Math.floor(s))),o=i=>{let a=t.charCodeAt(i-1),_=t.charCodeAt(i);return a>=55296&&a<=56319&&_>=56320&&_<=57343};return o(n)&&n--,o(r)&&r++,{head:t.slice(0,n),tail:t.slice(r)}}var le=4e3,je="[media prompt]",kn="";function Ke(t){let e=Ae(t).trim();return e.length<=le?e:(l.debug("DB","Truncated stored prompt text to the configured cap",{originalLength:e.length,storedLength:le}),`${Pn(e,le-1,0).head}\u2026`)}function Fn(t){return t.length>=le-1&&t.endsWith("\u2026")}function $n(t,e,s,n,r){let o=Date.now()-n,i=r!==void 0?"up.session_db_id = ?":"up.content_session_id = ?",a=r??e;return t.prepare(`
    SELECT
      up.*,
      s.memory_session_id,
      s.project,
      COALESCE(s.platform_source, '${h}') as platform_source
    FROM user_prompts up
    JOIN sdk_sessions s ON up.session_db_id = s.id
    WHERE ${i}
      AND up.prompt_text = ?
      AND up.created_at_epoch >= ?
    ORDER BY up.created_at_epoch DESC
    LIMIT 1
  `).get(a,s,o)??void 0}function Bn(t,e){let s=t.prepare(`
    SELECT up.prompt_number AS promptNumber, up.prompt_text AS text, up.submitted_by_agent_id AS agentId
    FROM user_prompts up
    WHERE up.session_db_id = ?
      AND (up.submitted_by_agent_id IS NULL OR up.submitted_by_agent_id = '${kn}')
      AND ${xe}
    ORDER BY up.prompt_number ASC, up.created_at_epoch ASC, up.id ASC
  `).all(e),n=s.flatMap((r,o)=>r.agentId===null?[]:[{promptNumber:r.promptNumber,text:r.text,isFirstOfSession:o===0,isStoredCopyCut:Fn(r.text)}]);return{prompts:n,unattributedPromptCount:s.length-n.length}}var Hn=120,ii=new RegExp(`<(?:${ut.join("|")})(?=[\\s>/])`,"i");function ai(t){let e=Ae(t.length>le?t.slice(0,le):t),s=e.search(ii);return s<0?e:e.slice(0,s)}function Gn(t){if(!t)return null;let e=ai(t).trim();if(!e||e===je)return null;let s=Array.from(e);return s.length<=Hn?e:`${s.slice(0,Hn-1).join("").trimEnd()}\u2026`}var ci=require("bun:sqlite");var Ye=5e3,_i=4194304,Oe=81;function Wn(t){let e=t.prepare("PRAGMA user_version");try{return e.get().user_version}finally{e.finalize()}}var lt=class extends Error{reason="schema_newer_than_binary";constructor(e){super(e),this.name="SchemaNewerThanBinaryError"}};function pt(t,e){t.run(`PRAGMA busy_timeout = ${Ye}`);let s=Wn(t);if(!(s<=e))throw new lt(`SQLite database has schema v${s}; this claude-mem knows up to schema v${e}. Upgrade claude-mem before opening this database.`)}function mt(t,e){pt(t,e),Wn(t)<e&&t.run(`PRAGMA user_version = ${e}`)}function Xn(t,e){t.transaction(()=>mt(t,e)).immediate()}function di(t){let e=t.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
    LIMIT 1
  `);try{return e.get()!=null}finally{e.finalize()}}function Ne(t,e,s){try{t.run(e)}catch(n){let r=n instanceof Error?n:new Error(String(n));throw l.warn("DB",`Failed to apply SQLite pragma ${s}`,{sql:e},r),n}}function Kt(t,e={}){let{enableWal:s=!0,enableIncrementalAutoVacuum:n=!0}=e;Ne(t,`PRAGMA busy_timeout = ${Ye}`,"busy_timeout"),Ne(t,"PRAGMA foreign_keys = ON","foreign_keys"),Ne(t,"PRAGMA synchronous = NORMAL","synchronous"),Ne(t,`PRAGMA journal_size_limit = ${_i}`,"journal_size_limit"),n&&!di(t)&&Ne(t,"PRAGMA auto_vacuum = INCREMENTAL","auto_vacuum"),s&&Ne(t,"PRAGMA journal_mode = WAL","journal_mode")}var c_=Date.UTC(2027,0,1);var Ei=80;function jn(t,e){return t.query("SELECT 1 FROM sqlite_master WHERE type = ? AND name = ?").get("table",e)!==null}function Yn(t,e){t.transaction(()=>{jn(t,"observer_usage_tracking")||(t.run(`CREATE TABLE IF NOT EXISTS observer_model_calls (
        call_id TEXT PRIMARY KEY,
        session_db_id INTEGER NOT NULL,
        ended_at_epoch INTEGER NOT NULL,
        provider TEXT NOT NULL,
        model TEXT,
        billing TEXT NOT NULL,
        input_tokens INTEGER NOT NULL,
        cache_creation_tokens INTEGER NOT NULL,
        cache_read_tokens INTEGER NOT NULL,
        output_tokens INTEGER NOT NULL,
        has_reported_usage INTEGER NOT NULL,
        call_count INTEGER NOT NULL DEFAULT 1,
        cache_creation_1h_tokens INTEGER
      )`),t.run("CREATE INDEX IF NOT EXISTS idx_observer_model_calls_ended_at ON observer_model_calls(ended_at_epoch)"),jn(t,"observer_usage_legacy_daily")||pi(t,e),t.run(`CREATE TABLE observer_usage_tracking (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        tracked_since_epoch INTEGER NOT NULL
      )`),t.query("INSERT INTO observer_usage_tracking (id, tracked_since_epoch) VALUES (1, ?)").run(e)),t.query("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(Ei,new Date(e).toISOString())}).immediate()}var Kn=864e5,ui=1e12;function li(t,e){return(Math.floor(t/Kn)-(e-1))*Kn}function pi(t,e){t.run(`CREATE TABLE observer_usage_legacy_daily (
    day_utc TEXT NOT NULL,
    model TEXT NOT NULL,
    discovery_tokens INTEGER NOT NULL,
    PRIMARY KEY (day_utc, model)
  ) WITHOUT ROWID`);let s=li(e,30);t.query(`
    WITH old_observations AS (
      SELECT memory_session_id, prompt_number, generated_by_model AS model, discovery_tokens,
        CASE WHEN created_at_epoch < $millis THEN created_at_epoch * 1000 ELSE created_at_epoch END AS stamp
      FROM observations
      WHERE (
        (created_at_epoch >= $start AND created_at_epoch < $cutover AND created_at_epoch >= $millis)
        OR (created_at_epoch >= $start / 1000.0 AND created_at_epoch < $cutover / 1000.0 AND created_at_epoch < $millis)
      )
    ),
    old_summaries AS (
      SELECT memory_session_id, prompt_number, discovery_tokens,
        CASE WHEN created_at_epoch < $millis THEN created_at_epoch * 1000 ELSE created_at_epoch END AS stamp
      FROM session_summaries
      WHERE discovery_tokens > 0 AND (
        (created_at_epoch >= $start AND created_at_epoch < $cutover AND created_at_epoch >= $millis)
        OR (created_at_epoch >= $start / 1000.0 AND created_at_epoch < $cutover / 1000.0 AND created_at_epoch < $millis)
      )
    ),
    observation_turns AS (
      SELECT memory_session_id, stamp,
        CASE WHEN MIN(prompt_number) = MAX(prompt_number) THEN MIN(prompt_number) END AS prompt_number,
        SUM(DISTINCT CASE WHEN discovery_tokens > 0 THEN discovery_tokens END) AS tokens,
        CASE WHEN COUNT(DISTINCT COALESCE(model, '')) = 1 THEN COALESCE(MIN(model), '') ELSE '' END AS model
      FROM old_observations
      GROUP BY memory_session_id, stamp
    ),
    evidence AS (
      SELECT memory_session_id, stamp, tokens, model FROM observation_turns
      UNION ALL
      SELECT summary.memory_session_id, summary.stamp, MAX(summary.discovery_tokens), NULL
      FROM old_summaries summary
      -- Updating a summary can move its timestamp while keeping the original token count.
      -- Only an equal count for the same prompt suggests a shared legacy call.
      WHERE NOT EXISTS (
        SELECT 1 FROM observation_turns turn
        WHERE turn.memory_session_id = summary.memory_session_id
          AND turn.prompt_number = summary.prompt_number AND summary.prompt_number <> 0
          AND turn.stamp < summary.stamp AND turn.tokens = summary.discovery_tokens
      )
      GROUP BY memory_session_id, stamp
    ),
    turns AS (
      SELECT stamp, MAX(tokens) AS tokens, COALESCE(MAX(model), '') AS model
      FROM evidence
      GROUP BY memory_session_id, stamp
    )
    INSERT INTO observer_usage_legacy_daily (day_utc, model, discovery_tokens)
    SELECT strftime('%Y-%m-%d', stamp / 1000.0, 'unixepoch'), model, SUM(tokens)
    FROM turns
    WHERE tokens > 0
    GROUP BY 1, 2
  `).run({$start:s,$cutover:e,$millis:ui})}function Yt(t){let e=`a.id IN (${t.candidateAttachmentIdsSql})
      AND a.state!='deleted'
      AND NOT EXISTS (SELECT 1 FROM media_event_refs r
        WHERE r.attachment_id=a.id AND NOT (${t.eventRefsBeingRemovedSql}))
      AND NOT EXISTS (SELECT 1 FROM observation_media_links l
        WHERE l.attachment_id=a.id AND NOT (${t.observationLinksBeingRemovedSql}))`;return[`INSERT OR IGNORE INTO media_cleanup_jobs (attachment_id, directory, queued_at)
      SELECT a.id, a.id, CAST(strftime('%s','now') AS INTEGER)*1000 FROM media_attachments a
      WHERE ${e}`,`INSERT OR IGNORE INTO media_cloud_deletions (attachment_id, queued_at)
      SELECT a.id, CAST(strftime('%s','now') AS INTEGER)*1000 FROM media_attachments a
      WHERE ${e}
        AND a.origin='native' AND (a.upload_state='uploaded' OR a.upload_attempts>0)`,`UPDATE media_attachments SET state='deleted', upload_state='cancelled'
      WHERE id IN (SELECT a.id FROM media_attachments a WHERE ${e})`]}var Tt="SELECT event_key FROM media_events WHERE session_db_id=OLD.id",mi=Yt({candidateAttachmentIdsSql:"SELECT attachment_id FROM observation_media_links WHERE observation_id=OLD.id",eventRefsBeingRemovedSql:"0",observationLinksBeingRemovedSql:"l.observation_id=OLD.id"}),Ti=Yt({candidateAttachmentIdsSql:`SELECT attachment_id FROM media_event_refs WHERE event_key IN (${Tt})`,eventRefsBeingRemovedSql:`r.event_key IN (${Tt})`,observationLinksBeingRemovedSql:"0"}),S_=Yt({candidateAttachmentIdsSql:"SELECT attachment_id FROM media_event_refs WHERE event_key=$eventKey",eventRefsBeingRemovedSql:"r.event_key=$eventKey",observationLinksBeingRemovedSql:"0"});function Vn(t){t.transaction(()=>{t.exec(`
      CREATE TABLE IF NOT EXISTS media_events (
        event_key TEXT PRIMARY KEY, session_db_id INTEGER NOT NULL,
        platform TEXT NOT NULL, event_identity TEXT NOT NULL,
        state TEXT NOT NULL DEFAULT 'retained' CHECK(state IN ('retained','deleted')),
        result_state TEXT NOT NULL DEFAULT 'unprocessed' CHECK(result_state IN ('unprocessed','stored','skipped')),
        created_at INTEGER NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_media_events_session ON media_events(session_db_id);
      CREATE TABLE IF NOT EXISTS media_attachments (
        id TEXT PRIMARY KEY, replay_key TEXT NOT NULL UNIQUE, provenance TEXT NOT NULL,
        recipe TEXT NOT NULL CHECK(recipe IN ('screenshot-v1','photo-v1')),
        state TEXT NOT NULL CHECK(state IN ('converting','ready','failed','deleted')),
        failure_code TEXT, encoder_version TEXT, variants TEXT,
        lease_until INTEGER NOT NULL DEFAULT 0,
        upload_state TEXT NOT NULL DEFAULT 'pending' CHECK(upload_state IN ('pending','uploaded','failed','cancelled')),
        created_at INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS media_event_refs (
        event_key TEXT NOT NULL, attachment_id TEXT NOT NULL, label TEXT NOT NULL,
        PRIMARY KEY(event_key,attachment_id), UNIQUE(event_key,label),
        FOREIGN KEY(event_key) REFERENCES media_events(event_key),
        FOREIGN KEY(attachment_id) REFERENCES media_attachments(id)
      );
      CREATE TABLE IF NOT EXISTS observation_media_links (
        observation_id INTEGER NOT NULL, attachment_id TEXT NOT NULL, event_key TEXT NOT NULL,
        label TEXT NOT NULL, inspection TEXT NOT NULL DEFAULT 'uninspected'
          CHECK(inspection IN ('inspected','uninspected')),
        PRIMARY KEY(observation_id,attachment_id),
        FOREIGN KEY(attachment_id) REFERENCES media_attachments(id)
      );
      CREATE INDEX IF NOT EXISTS idx_media_links_attachment ON observation_media_links(attachment_id);
      CREATE TABLE IF NOT EXISTS media_cleanup_jobs (
        attachment_id TEXT PRIMARY KEY, directory TEXT NOT NULL,
        queued_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
        retry_at INTEGER NOT NULL DEFAULT 0, last_error TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_media_event_refs_attachment ON media_event_refs(attachment_id);
      -- v70: durable source-event -> observation result mapping, written in the
      -- storeObservations transaction so a replayed event recovers its committed
      -- result without another model call.
      CREATE TABLE IF NOT EXISTS media_event_results (
        event_key TEXT NOT NULL, observation_id INTEGER NOT NULL,
        PRIMARY KEY(event_key, observation_id)
      );
      CREATE INDEX IF NOT EXISTS idx_media_event_results_observation ON media_event_results(observation_id);
      -- v71: durable cloud media deletions (offline-safe). Drained by
      -- MediaCloudSync; a row survives restarts and reconnects.
      CREATE TABLE IF NOT EXISTS media_cloud_deletions (
        attachment_id TEXT PRIMARY KEY, queued_at INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0, retry_at INTEGER NOT NULL DEFAULT 0, last_error TEXT
      );
    `),Ve(t,"media_attachments","origin","TEXT NOT NULL DEFAULT 'native'"),Ve(t,"media_attachments","upload_attempts","INTEGER NOT NULL DEFAULT 0"),Ve(t,"media_attachments","upload_retry_at","INTEGER NOT NULL DEFAULT 0"),Ve(t,"media_attachments","upload_error","TEXT"),t.exec("CREATE INDEX IF NOT EXISTS idx_media_attachments_upload ON media_attachments(upload_state, upload_retry_at)"),Ve(t,"media_events","carry_prompt_number","INTEGER"),t.exec(`CREATE INDEX IF NOT EXISTS idx_media_events_carry ON media_events(session_db_id, carry_prompt_number)
      WHERE carry_prompt_number IS NOT NULL`),t.exec(`
      -- Recreated every startup so an older trigger definition never lingers.
      DROP TRIGGER IF EXISTS media_observation_delete;
      CREATE TRIGGER media_observation_delete AFTER DELETE ON observations BEGIN
        ${mi.join(`;
        `)};
        DELETE FROM observation_media_links WHERE observation_id=OLD.id;
        DELETE FROM media_event_results WHERE observation_id=OLD.id;
      END;
      DROP TRIGGER IF EXISTS media_session_delete;
      CREATE TRIGGER media_session_delete BEFORE DELETE ON sdk_sessions BEGIN
        ${Ti.join(`;
        `)};
        DELETE FROM media_event_refs WHERE event_key IN (${Tt});
        DELETE FROM media_event_results WHERE event_key IN (${Tt});
        UPDATE media_events SET state='deleted' WHERE session_db_id=OLD.id;
      END;
    `);let e=new Date().toISOString();t.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(69,e),t.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(70,e),t.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(71,e),t.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(72,e)})()}function Ve(t,e,s,n){t.prepare(`PRAGMA table_info(${e})`).all().some(o=>o.name===s)||t.exec(`ALTER TABLE ${e} ADD COLUMN ${s} ${n}`)}var qe="\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\p{Script=Hangul}\\p{Script=Myanmar}\\p{Script=Bopomofo}\\u31F0-\\u31FF\\uFF66-\\uFF9F\\u0E00-\\u0EFF\\u1000-\\u109F\\u1780-\\u17FF\\u3040-\\u30FF\\u3100-\\u318F\\u3400-\\u4DBF\\u4E00-\\u9FFF\\uAC00-\\uD7AF\\uF900-\\uFAFF",Vt=new RegExp(`[${qe}]`,"u"),g_=new RegExp(`[${qe}]+|[^\\s${qe}]+`,"gu");var R_=new RegExp(`(?<=[${qe}])\\+(?=[${qe}])`,"gu");var x_=1440*60*1e3;var ft=t=>`(SELECT state = 'ready' OR ${t}.id <= cursor FROM tool_uses_search_schema WHERE id = 1)`,G_=`
CREATE TRIGGER tool_uses_fts_ai AFTER INSERT ON tool_uses WHEN ${ft("new")} BEGIN
  INSERT INTO tool_uses_fts(rowid, tool_input, tool_response) VALUES(new.id, new.tool_input, new.tool_response);
END;
CREATE TRIGGER tool_uses_fts_ad AFTER DELETE ON tool_uses WHEN ${ft("old")} BEGIN
  INSERT INTO tool_uses_fts(tool_uses_fts, rowid, tool_input, tool_response)
    VALUES('delete', old.id, old.tool_input, old.tool_response);
END;
CREATE TRIGGER tool_uses_fts_au AFTER UPDATE OF id, tool_input, tool_response ON tool_uses
WHEN old.id IS NOT new.id OR old.tool_input IS NOT new.tool_input OR old.tool_response IS NOT new.tool_response BEGIN
  INSERT INTO tool_uses_fts(tool_uses_fts, rowid, tool_input, tool_response)
    SELECT 'delete', old.id, old.tool_input, old.tool_response WHERE ${ft("old")};
  INSERT INTO tool_uses_fts(rowid, tool_input, tool_response)
    SELECT new.id, new.tool_input, new.tool_response WHERE ${ft("new")};
END;`;var gi=[new Set(["database","databases","datastore","relational","sql","transactional","transactions","db"]),new Set(["log","logs","logging","aggregation"]),new Set(["telemetry","observability","monitoring","metrics"]),new Set(["error","errors","crash","trace","traces","tracing","span","spans"]),new Set(["image","images","picture","pictures","thumbnail","thumbnails"]),new Set(["deploy","deployed","deploys","deployment","region","hosting","cloud"]),new Set(["retry","retries","backoff","timeout","timeouts","deadline"]),new Set(["auth","authentication","authenticates","authenticate","signature","sign","signed","signing","hmac","mtls","passkey"]),new Set(["oauth","oidc","jwt","sso","saml","credential","credentials","secret","secrets","vault","identity","idp"]),new Set(["sbom","provenance","manifest","manifests","attestation"]),new Set(["backup","backups","snapshot","snapshots","archive","encrypt","encryption","compression"]),new Set(["proxy","ingress","gateway","throttle","throttles","throttling","ratelimit"]),new Set(["serialization","serialize","encoding","wire"])];function Zn(t){let e=t.toLowerCase();return e.length<=3||(e.length>4&&e.endsWith("ies")?e=`${e.slice(0,-3)}y`:e.length>4&&/(?:sses|xes|zes|shes)$/.test(e)?e=e.slice(0,-2):e.length>3&&e.endsWith("s")&&!e.endsWith("ss")&&!e.endsWith("us")&&!e.endsWith("is")&&(e=e.slice(0,-1)),e.length>=6?e.endsWith("ational")||e.endsWith("tional")&&e.length>=9||e.endsWith("ation")?e=e.slice(0,-5):e.endsWith("ssion")&&e.length>=8||e.endsWith("tion")&&e.length>=7?e=e.slice(0,-3):e.endsWith("ment")&&e.length>=7?e=e.slice(0,-4):e.endsWith("ing")?(e=e.slice(0,-3),/(.)\1$/.test(e)&&!/(?:ss|ll|ff|zz)$/.test(e)&&(e=e.slice(0,-1))):e.endsWith("ed")?(e=e.slice(0,-2),/(.)\1$/.test(e)&&!/(?:ss|ll|ff|zz)$/.test(e)&&(e=e.slice(0,-1))):e.endsWith("al")&&e.length>=7&&(e=e.slice(0,-2)):e.length===5&&e.endsWith("ed")&&(e=e.slice(0,-2)),e.length>=5&&e.endsWith("e")&&!/(?:ee|ie|oe|ue)$/.test(e)&&(e=e.slice(0,-1))),e}var Qn=new Map;for(let t of gi)for(let e of t)for(let s of[e,Zn(e)]){let n=Qn.get(s);n||(n=new Set,Qn.set(s,n));for(let r of t)n.add(r)}var hi=require("bun:sqlite"),sr=require("node:crypto");var nr=["title","subtitle","narrative","text"],rr=["facts","concepts"],or=["files_read","files_modified"],ir=["project","type"],ar=["request","investigated","learned","completed","next_steps","notes"];var q_=1024n*1024n;function er(t){return`CASE WHEN json_valid(${t}) AND instr(${t}, char(0)) = 0 THEN
    CASE WHEN json_type(${t}) IN ('array', 'text') THEN coalesce((
      SELECT group_concat(value, ' ') FROM json_each(${t}) WHERE type = 'text'
    ), '') ELSE '' END
    ELSE ${t} END`}function Ai(t,e){let s=nr.map(r=>`${t}.${r}`),n=rr.map(r=>`${t}.${r}`);return e?[...s,...n.map(er),...ir.map(r=>`${t}.${r}`),...or.map(r=>er(`${t}.${r}`))]:[...s,...n]}function Ni(t,e){let s=ar.map(n=>`${t}.${n}`);return e?[...s,`${t}.project`]:s}function tr(t,e,s){return{index:`${t}_substring_fts`,cursor:`${t}_substring_cursor`,bodyVersion:(0,sr.createHash)("sha256").update(JSON.stringify([Oi(s,"row"),e])).digest("hex"),triggers:[`${t}_substring_ai`,`${t}_substring_ad`,`${t}_substring_au`],indexedColumns:["id",...e],columns:s}}var z_={observations:tr("observation",[...nr,...rr,...ir,...or],Ai),session_summaries:tr("summary",[...ar,"project"],Ni)};function Oi(t,e){let s=t(e,!0).map(n=>`coalesce(${n}, '')`).join(" || ' ' || ");return String.raw`(SELECT CASE WHEN instr(value, char(0)) THEN
    json_extract(replace(replace(json_quote(value), '\\', '\u005c'), '\u0000', ' '), '$')
    ELSE value END FROM (SELECT ${s} AS value))`}var J_=new RegExp("[ik]|(?=[^\\x00-\\x7f])\\p{Cased}","u");var Q_=new RegExp("(?=[^\\x00-\\x7f])\\p{Cased}","u");var vi=require("bun:sqlite");var sd=512*1024;var cr=require("child_process");var _r=require("util");var Ii=new Set(["HTTP_PROXY","HTTPS_PROXY","ALL_PROXY","NO_PROXY","http_proxy","https_proxy","all_proxy","no_proxy","npm_config_proxy","npm_config_https_proxy","npm_config_noproxy","NODE_USE_ENV_PROXY","node_use_env_proxy","NODE_EXTRA_CA_CERTS"]),rd=new Set(["CLAUDE_CODE_OAUTH_TOKEN","CLAUDE_CODE_GIT_BASH_PATH","CLAUDE_CODE_TMPDIR","CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS","CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC","CLAUDE_CODE_PATH","CLAUDE_CODE_USE_BEDROCK","CLAUDE_CODE_USE_VERTEX","CLAUDE_CODE_USE_FOUNDRY","CLAUDE_CODE_SKIP_BEDROCK_AUTH","CLAUDE_CODE_SKIP_VERTEX_AUTH","CLAUDE_CODE_SKIP_FOUNDRY_AUTH","ANTHROPIC_BEDROCK_BASE_URL","AWS_REGION","AWS_PROFILE","AWS_ACCESS_KEY_ID","AWS_SECRET_ACCESS_KEY","AWS_SESSION_TOKEN","ANTHROPIC_VERTEX_PROJECT_ID","CLOUD_ML_REGION","GOOGLE_APPLICATION_CREDENTIALS",...Ii]);var cd=15*6e4,_d=840*6e4;var fd=(0,_r.promisify)(cr.execFile);var Ci=5e3;var Li=16,Di=2e4,bd=(Di+2)*65*3+1024*64;var Mi=32;var Cd=Mi*Li;var Ld=60*6e4;var Dd=3*Ci;function gt(t,e){return!e||e.hiddenCommitShas.length===0?null:{sql:`(${t} IS NULL OR ${t} NOT IN (SELECT value FROM json_each(?)))`,params:[JSON.stringify(e.hiddenCommitShas)]}}var qt=`
  CREATE TRIGGER IF NOT EXISTS observations_ai AFTER INSERT ON observations BEGIN
    INSERT INTO observations_fts(rowid, title, subtitle, narrative, text, facts, concepts)
    VALUES (new.id, new.title, new.subtitle, new.narrative, new.text, new.facts, new.concepts);
  END;

  CREATE TRIGGER IF NOT EXISTS observations_ad AFTER DELETE ON observations BEGIN
    INSERT INTO observations_fts(observations_fts, rowid, title, subtitle, narrative, text, facts, concepts)
    VALUES('delete', old.id, old.title, old.subtitle, old.narrative, old.text, old.facts, old.concepts);
  END;

  CREATE TRIGGER IF NOT EXISTS observations_au
  AFTER UPDATE OF title, subtitle, narrative, text, facts, concepts ON observations BEGIN
    INSERT INTO observations_fts(observations_fts, rowid, title, subtitle, narrative, text, facts, concepts)
    VALUES('delete', old.id, old.title, old.subtitle, old.narrative, old.text, old.facts, old.concepts);
    INSERT INTO observations_fts(rowid, title, subtitle, narrative, text, facts, concepts)
    VALUES (new.id, new.title, new.subtitle, new.narrative, new.text, new.facts, new.concepts);
  END;
`,zt=`
  CREATE TRIGGER IF NOT EXISTS session_summaries_ai AFTER INSERT ON session_summaries BEGIN
    INSERT INTO session_summaries_fts(rowid, request, investigated, learned, completed, next_steps, notes)
    VALUES (new.id, new.request, new.investigated, new.learned, new.completed, new.next_steps, new.notes);
  END;

  CREATE TRIGGER IF NOT EXISTS session_summaries_ad AFTER DELETE ON session_summaries BEGIN
    INSERT INTO session_summaries_fts(session_summaries_fts, rowid, request, investigated, learned, completed, next_steps, notes)
    VALUES('delete', old.id, old.request, old.investigated, old.learned, old.completed, old.next_steps, old.notes);
  END;

  CREATE TRIGGER IF NOT EXISTS session_summaries_au
  AFTER UPDATE OF request, investigated, learned, completed, next_steps, notes ON session_summaries BEGIN
    INSERT INTO session_summaries_fts(session_summaries_fts, rowid, request, investigated, learned, completed, next_steps, notes)
    VALUES('delete', old.id, old.request, old.investigated, old.learned, old.completed, old.next_steps, old.notes);
    INSERT INTO session_summaries_fts(rowid, request, investigated, learned, completed, next_steps, notes)
    VALUES (new.id, new.request, new.investigated, new.learned, new.completed, new.next_steps, new.notes);
  END;
`;var dr=`CASE WHEN json_valid(o.concepts) THEN CASE
    WHEN json_type(o.concepts) = 'array' THEN o.concepts
    WHEN json_type(o.concepts) = 'text' THEN json_array(json_extract(o.concepts, '$'))
    ELSE json_array(o.concepts) END ELSE json_array(o.concepts) END`;var Ie=["observation","summary","prompt"];var ze={observation:["title","subtitle","narrative","text","facts"],summary:["request","investigated","learned","completed","next_steps","notes"],prompt:["prompt_text"]};function Er(t){return t.map(e=>e?.trim()).filter(Boolean).join(`
`)}function Ui(t){if(!t)return[];try{let e=JSON.parse(t);return Array.isArray(e)?e.filter(s=>typeof s=="string"):[typeof e=="string"?e:t]}catch{return[t]}}function ur(t){return Er(ze.observation.flatMap(e=>e==="facts"?Ui(t.facts):[t[e]]))}function lr(t){return Er(ze.summary.map(e=>t[e]))}function pr(t){return t.prompt_text?.trim()??""}var Jt={observation:{table:"observations",render:ur},summary:{table:"session_summaries",render:lr},prompt:{table:"user_prompts",render:pr}},be=8,UE=1<<be;function mr(t){t.run(`
    CREATE TABLE IF NOT EXISTS search_vectors (
      doc_kind TEXT NOT NULL CHECK (doc_kind IN (${Ie.map(e=>`'${e}'`).join(", ")})),
      doc_id INTEGER NOT NULL,
      chunk INTEGER NOT NULL,
      model TEXT NOT NULL,
      dims INTEGER NOT NULL,
      scale REAL NOT NULL,
      vector BLOB NOT NULL,
      text_hash TEXT NOT NULL,
      created_at_epoch INTEGER NOT NULL,
      PRIMARY KEY (doc_kind, doc_id, chunk, model)
    ) WITHOUT ROWID
  `),t.run(`
    CREATE TABLE IF NOT EXISTS search_vector_failures (
      doc_kind TEXT NOT NULL CHECK (doc_kind IN (${Ie.map(e=>`'${e}'`).join(", ")})),
      doc_id INTEGER NOT NULL,
      model TEXT NOT NULL,
      text_hash TEXT NOT NULL,
      error TEXT NOT NULL,
      failed_at_epoch INTEGER NOT NULL,
      PRIMARY KEY (doc_kind, doc_id, model)
    ) WITHOUT ROWID
  `),t.run(`
    CREATE TABLE IF NOT EXISTS search_index_revisions (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      documents INTEGER NOT NULL,
      vectors INTEGER NOT NULL
    );
    INSERT OR IGNORE INTO search_index_revisions VALUES (1, 0, 0);
  `);for(let e of["INSERT","UPDATE","DELETE"])t.run(`
      CREATE TRIGGER IF NOT EXISTS search_index_vectors_${e} AFTER ${e} ON search_vectors
      BEGIN UPDATE search_index_revisions SET vectors = vectors + 1 WHERE id = 1; END
    `),t.run(`
      CREATE TRIGGER IF NOT EXISTS search_index_failures_${e} AFTER ${e} ON search_vector_failures
      BEGIN UPDATE search_index_revisions SET vectors = vectors + 1 WHERE id = 1; END
    `);t.transaction(()=>{let e=t.query("SELECT 1 FROM sqlite_master WHERE name = 'search_index_pages'").get();if(t.run(`
      CREATE TABLE IF NOT EXISTS search_index_pages (
        kind TEXT NOT NULL, page INTEGER NOT NULL, documents INTEGER NOT NULL, vectors INTEGER NOT NULL,
        PRIMARY KEY (kind, page)
      ) WITHOUT ROWID
    `),!e){for(let n of Ie)t.run(`INSERT INTO search_index_pages SELECT ?, id >> ${be}, 0, 0
          FROM ${Jt[n].table} GROUP BY id >> ${be}`,[n]);t.run(`INSERT OR IGNORE INTO search_index_pages SELECT doc_kind, doc_id >> ${be}, 0, 0
        FROM search_vectors GROUP BY doc_kind, doc_id >> ${be}`)}let s=(n,r,o)=>`
      INSERT INTO search_index_pages (kind, page, documents, vectors)
        VALUES (${n}, ${r} >> ${be}, ${o==="documents"?1:0}, ${o==="vectors"?1:0})
      ON CONFLICT (kind, page) DO UPDATE SET ${o} = ${o} + 1;
    `;for(let n of["INSERT","UPDATE","DELETE"]){let r=n==="UPDATE"?["OLD","NEW"]:[n==="INSERT"?"NEW":"OLD"];t.run(`CREATE TRIGGER IF NOT EXISTS search_index_page_vectors_${n} AFTER ${n} ON search_vectors
        BEGIN ${r.map(o=>s(`${o}.doc_kind`,`${o}.doc_id`,"vectors")).join(" ")} END`),t.run(`CREATE TRIGGER IF NOT EXISTS search_index_page_failures_${n} AFTER ${n} ON search_vector_failures
        BEGIN ${r.map(o=>s(`${o}.doc_kind`,`${o}.doc_id`,"vectors")).join(" ")} END`);for(let o of Ie){let{table:i}=Jt[o],a=["id",...ze[o]],_=n==="UPDATE"?` OF ${a.join(", ")} ON ${i} WHEN ${a.map(c=>`NEW.${c} IS NOT OLD.${c}`).join(" OR ")}`:` ON ${i}`;t.run(`CREATE TRIGGER IF NOT EXISTS search_index_page_${o}_${n} AFTER ${n}${_}
          BEGIN ${r.map(c=>s(`'${o}'`,`${c}.id`,"documents")).join(" ")} END`)}}}).immediate();for(let e of Ie){let{table:s}=Jt[e],n=["id",...ze[e]],r=`DELETE FROM search_vectors WHERE doc_kind = '${e}' AND doc_id = OLD.id; DELETE FROM search_vector_failures WHERE doc_kind = '${e}' AND doc_id = OLD.id;`,o="UPDATE search_index_revisions SET documents = documents + 1 WHERE id = 1;",i=n.map(a=>`NEW.${a} IS NOT OLD.${a}`).join(" OR ");t.run(`
      CREATE TRIGGER IF NOT EXISTS search_vectors_${e}_delete AFTER DELETE ON ${s}
      BEGIN ${r} END;
      CREATE TRIGGER IF NOT EXISTS search_vectors_${e}_update
      AFTER UPDATE OF ${n.join(", ")} ON ${s}
      WHEN ${i}
      BEGIN ${r} END;
      CREATE TRIGGER IF NOT EXISTS search_vector_failures_${e}_delete AFTER DELETE ON ${s}
      BEGIN DELETE FROM search_vector_failures WHERE doc_kind = '${e}' AND doc_id = OLD.id; END;
      CREATE TRIGGER IF NOT EXISTS search_vector_failures_${e}_update
      AFTER UPDATE OF ${n.join(", ")} ON ${s}
      WHEN ${i}
      BEGIN DELETE FROM search_vector_failures WHERE doc_kind = '${e}' AND doc_id = OLD.id; END;
      CREATE TRIGGER IF NOT EXISTS search_index_${e}_insert AFTER INSERT ON ${s}
      BEGIN ${o} END;
      CREATE TRIGGER IF NOT EXISTS search_index_${e}_delete AFTER DELETE ON ${s}
      BEGIN ${o} END;
      CREATE TRIGGER IF NOT EXISTS search_index_${e}_update
      AFTER UPDATE OF ${n.join(", ")} ON ${s}
      WHEN ${i}
      BEGIN ${o} END;
    `)}}var Tr=require("zod"),Sr=["user","assistant"],xE=Tr.z.enum(Sr);function fr(t){t.run(`
    CREATE TABLE IF NOT EXISTS transcript_segments (
      session_db_id INTEGER NOT NULL,
      prompt_number INTEGER NOT NULL,
      role TEXT NOT NULL CHECK (role IN (${Sr.map(e=>`'${e}'`).join(", ")})),
      chunk_index INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at_epoch INTEGER NOT NULL,
      PRIMARY KEY (session_db_id, prompt_number, role, chunk_index)
    ) WITHOUT ROWID
  `),t.run(`
    CREATE TRIGGER IF NOT EXISTS forget_transcript_segments AFTER DELETE ON sdk_sessions
    BEGIN
      DELETE FROM transcript_segments WHERE session_db_id = OLD.id;
    END
  `),t.run(`
    CREATE TRIGGER IF NOT EXISTS forget_transcript_prompt AFTER DELETE ON user_prompts
    BEGIN
      DELETE FROM transcript_segments
      WHERE session_db_id = OLD.session_db_id AND prompt_number = OLD.prompt_number;
    END
  `),t.run(`
    CREATE TRIGGER IF NOT EXISTS forget_transcript_summary AFTER DELETE ON session_summaries
    WHEN OLD.prompt_number IS NOT NULL
    BEGIN
      DELETE FROM transcript_segments
      WHERE role = 'assistant'
        AND prompt_number = OLD.prompt_number
        AND session_db_id IN (SELECT id FROM sdk_sessions WHERE memory_session_id = OLD.memory_session_id);
    END
  `)}var D=t=>typeof t=="object"&&t!==null?JSON.stringify(t):t??null;function gr(t){let e=[],s=[],n=new Set,r=new Set;for(let o of t){for(let i of o.files_read??[])!i||n.has(i)||(n.add(i),e.push(i));for(let i of o.files_modified??[])!i||r.has(i)||(r.add(i),s.push(i))}return{files_read:e,files_edited:s}}var wi=200,xi=1e3,Qt=`char(${[9,10,11,12,13,32,160,5760,8192,8193,8194,8195,8196,8197,8198,8199,8200,8201,8202,8232,8233,8239,8287,12288,65279].join(", ")})`,Pi=56,ki=57,Fi=["sync_outbox","sync_content_outbox","sync_entity_heads","sync_dead_letter","sync_pull_quarantine","sync_launch_exclusions","sync_state"];function $i(t){return`session_summaries ss ${t?"JOIN":"LEFT JOIN"} sdk_sessions s ON s.memory_session_id = ss.memory_session_id`}function Zt(t){let e=Number(t);return Number.isSafeInteger(e)&&e>0?e:void 0}function es(t){return typeof t.merged_into_project=="string"&&t.merged_into_project?[t.project,t.merged_into_project]:[t.project]}function ss(t,e){return e<=0?[]:Array.from({length:e},(s,n)=>n===0?t:0)}var ns=class{db;onSearchDocumentSaved;statementCache=new Map;constructor(e=Ct,s={}){this.onSearchDocumentSaved=s.onSearchDocumentSaved,e instanceof ts.Database?this.db=e:(e!==":memory:"&&ye(k),this.db=new ts.Database(e)),pt(this.db,Oe),Kt(this.db),Xn(this.db,Oe),this.initializeSchema(),this.ensureWorkerPortColumn(),this.ensurePromptTrackingColumns(),this.removeSessionSummariesUniqueConstraint(),this.addObservationHierarchicalFields(),this.makeObservationsTextNullable(),this.createUserPromptsTable(),this.ensureDiscoveryTokensColumn(),this.createPendingMessagesTable(),this.renameSessionIdColumns(),this.addFailedAtEpochColumn(),this.addOnUpdateCascadeToForeignKeys(),this.addObservationContentHashColumn(),this.addSessionCustomTitleColumn(),this.addSessionPlatformSourceColumn(),this.addObservationModelColumns(),this.ensureMergedIntoProjectColumns(),this.addObservationSubagentColumns(),this.addObservationsUniqueContentHashIndex(),this.addObservationsMetadataColumn(),this.dropDeadPendingMessagesColumns(),this.ensurePendingMessagesToolUseIdColumn(),this.dropWorkerPidColumn(),this.ensureSDKSessionsPlatformContentIdentity(),this.ensureUserPromptsSessionDbId(),this.ensurePendingMessagesSessionToolUniqueIndex(),this.normalizeConceptTags(),this.ensureSDKSessionsObservedColumns(),this.ensureToolUsesTable(),this.ensureCommittedToolUsesTable(),this.ensureDeletedSessionCutoffTriggers(),this.ensureTelegramWrapupsTable(),this.addDedupTables(),this.refreshUnicodeTitleNormKeys(),this.ensureReinforcementColumns(),this.ensureSessionCwdColumn(),this.dropWriteOnlyUserPromptsFtsAndScopeFtsUpdateTriggers(),this.ensureProjectNocaseIndexes(),this.ensureAdvisorCallsTable(),this.ensureSessionProjectKeySourceColumn(),this.ensureWorkStateTable(),this.ensureDeliverablesTable(),this.ensureHookSpoolConsumedTable(),this.ensureProjectRecencyIndexes(),this.ensureViewerDateIndexes(),this.ensureSessionCatalogRecencyIndex(),this.ensureMergedIntoProjectCoveringIndexes(),this.ensureNativePromptIdentity(),this.dropSyncSchema(),this.ensureObservationFileIndex(),this.ensureHistoryReplayReceiptsTable(),this.ensurePrivatePromptTurnsTable(),this.ensureHistoryReplayProjects(),this.ensureBranchScopeColumns(),this.ensureObservationAccessColumn(),this.ensureObservationOpensTable(),Vn(this.db),Yn(this.db,Date.now()),this.ensureSearchVectors(),this.ensureTranscriptSegments()}ensureObservationAccessColumn(){this.db.query("PRAGMA table_info(observations)").all().some(s=>s.name==="last_accessed_at_epoch")||this.db.run("ALTER TABLE observations ADD COLUMN last_accessed_at_epoch INTEGER")}ensureObservationOpensTable(){this.db.run(`
      CREATE TABLE IF NOT EXISTS observation_opens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        observation_id INTEGER NOT NULL,
        opened_at_epoch INTEGER NOT NULL,
        read_id TEXT NOT NULL,
        position INTEGER NOT NULL,
        content_session_id TEXT,
        project TEXT,
        platform_source TEXT,
        agent_id TEXT
      )
    `),this.db.run("CREATE INDEX IF NOT EXISTS idx_observation_opens_observation ON observation_opens(observation_id, opened_at_epoch)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observation_opens_opened_at ON observation_opens(opened_at_epoch)"),this.db.run(`
      CREATE TRIGGER IF NOT EXISTS forget_observation_opens AFTER DELETE ON observations BEGIN
        DELETE FROM observation_opens WHERE observation_id = OLD.id;
      END
    `)}ensureTranscriptSegments(){this.db.transaction(()=>{fr(this.db)}).immediate()}ensureSearchVectors(){this.db.transaction(()=>{mr(this.db)}).immediate()}ensureHistoryReplayReceiptsTable(){this.db.run(`CREATE TABLE IF NOT EXISTS history_replay_receipts (
      source_key TEXT PRIMARY KEY, source_digest TEXT NOT NULL, observation_ids TEXT NOT NULL
    )`),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(76,new Date().toISOString())}ensureHistoryReplayProjects(){this.db.query("SELECT 1 FROM schema_versions WHERE version = 78").get()||this.db.transaction(()=>{this.db.run(`CREATE TABLE IF NOT EXISTS history_replay_projects (
        provider TEXT NOT NULL, conversation_id TEXT NOT NULL, project_id TEXT NOT NULL, project TEXT NOT NULL,
        PRIMARY KEY (provider, conversation_id, project_id)
      ) WITHOUT ROWID`);let e=this.db.query(`SELECT json_extract(o.metadata, '$.importSource.provider') AS provider,
               json_extract(o.metadata, '$.importSource.conversationId') AS conversation_id,
               json_extract(o.metadata, '$.importSource.projectId') AS project_id,
               o.project, o.memory_session_id
        FROM history_replay_receipts r
        JOIN json_each(r.observation_ids) ids
        JOIN observations o ON o.id = ids.value
        WHERE CASE WHEN json_valid(o.metadata) THEN json_extract(o.metadata, '$.sourceFingerprint') END = 'history:' || r.source_key
          AND json_extract(o.metadata, '$.importSource.provider') IN ('claude', 'chatgpt')
          AND json_extract(o.metadata, '$.importSource.projectId') IS NOT NULL`).all(),s=new Map;for(let r of e){let o=[r.provider,r.conversation_id,r.project_id],i=JSON.stringify(o),a=s.get(i)??{key:o,names:new Set};s.set(i,a);let _=r.memory_session_id!==null&&gs(fs(r.provider,r.conversation_id,r.project_id,r.project),r.memory_session_id);a.names.add(_?r.project:null)}let n=this.db.prepare("INSERT OR IGNORE INTO history_replay_projects VALUES (?, ?, ?, ?)");for(let{key:r,names:o}of s.values()){let[i]=o;o.size===1&&i!==null&&n.run(...r,i)}this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(78,new Date().toISOString())}).immediate()}ensurePrivatePromptTurnsTable(){this.db.transaction(()=>{this.db.run(`CREATE TABLE IF NOT EXISTS private_prompt_turns (
        session_db_id INTEGER NOT NULL,
        prompt_number INTEGER NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        PRIMARY KEY (session_db_id, prompt_number)
      )`),this.db.run(`CREATE TRIGGER IF NOT EXISTS forget_private_prompt_turns AFTER DELETE ON sdk_sessions
        BEGIN
          DELETE FROM private_prompt_turns WHERE session_db_id = OLD.id;
        END`),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(77,new Date().toISOString())}).immediate()}dropSyncSchema(){this.db.transaction(()=>{for(let e of["observations","session_summaries","user_prompts","work_state_entries"]){this.db.run(`DROP INDEX IF EXISTS idx_${e}_unsynced`),this.db.run(`DROP INDEX IF EXISTS ux_${e}_origin`);let s=new Set(this.db.query(`PRAGMA table_info(${e})`).all().map(n=>n.name));for(let n of["synced_at","origin_device_id","origin_local_id","sync_rev"])s.has(n)&&this.db.run(`ALTER TABLE ${e} DROP COLUMN ${n}`)}for(let e of Fi)this.db.run(`DROP TABLE IF EXISTS ${e}`);this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(66,new Date().toISOString())}).immediate()}ensureObservationFileIndex(){this.db.transaction(()=>{if(this.db.query("SELECT version FROM schema_versions WHERE version = 68").get())return;this.db.run(`CREATE TABLE IF NOT EXISTS observation_files (
        path TEXT NOT NULL,
        observation_id INTEGER NOT NULL REFERENCES observations(id) ON DELETE CASCADE,
        PRIMARY KEY (path, observation_id)
      )`),this.db.run("CREATE INDEX IF NOT EXISTS idx_observation_files_observation ON observation_files(observation_id)");let e=s=>`SELECT o.id, je.value FROM observations o, json_each(o.${s}) je
         WHERE json_valid(o.${s}) AND json_type(o.${s}) = 'array' AND je.type = 'text'`;this.db.run(`INSERT OR IGNORE INTO observation_files(observation_id, path)
        ${e("files_read")} UNION ${e("files_modified")}`),this.db.prepare("INSERT INTO schema_versions (version, applied_at) VALUES (?, ?)").run(68,new Date().toISOString())}).immediate()}indexObservationFiles(e,s,n){let r=new Set;for(let i of[...s,...n])typeof i=="string"&&i.length>0&&r.add(i);if(r.size===0)return;let o=this.cachedStatement("INSERT OR IGNORE INTO observation_files(path, observation_id) VALUES (?, ?)");for(let i of r)o.run(i,e)}ensureNativePromptIdentity(){this.db.transaction(()=>{let e=this.db.query("PRAGMA table_info(user_prompts)").all();for(let s of["native_prompt_id","native_prompt_hash","submitted_by_agent_id"])e.some(n=>n.name===s)||this.db.run(`ALTER TABLE user_prompts ADD COLUMN ${s} TEXT`);this.db.run(`CREATE UNIQUE INDEX IF NOT EXISTS idx_user_prompts_native_identity
        ON user_prompts(session_db_id, native_prompt_id) WHERE native_prompt_id IS NOT NULL`),this.db.run(`CREATE INDEX IF NOT EXISTS idx_user_prompts_legacy_window
        ON user_prompts(session_db_id, created_at_epoch) WHERE native_prompt_id IS NULL`)}).immediate()}refreshUnicodeTitleNormKeys(){this.db.transaction(()=>{if(this.db.query("SELECT version FROM schema_versions WHERE version = 65").get())return;let e=this.db.prepare(`SELECT o.id, o.project, o.title, o.agent_id, o.agent_type,
        s.platform_source FROM observations o LEFT JOIN sdk_sessions s
        ON s.memory_session_id = o.memory_session_id ORDER BY o.id`),s=this.db.prepare("UPDATE observations SET title_norm_key = ? WHERE id = ?");try{for(let n of ie(e)){let r=n;s.run(Be(r.project,r.platform_source,r.title,Re(r.agent_id,r.agent_type)),r.id)}this.db.prepare("INSERT INTO schema_versions (version, applied_at) VALUES (?, ?)").run(65,new Date().toISOString())}finally{e.finalize(),s.finalize()}}).immediate()}getIndexColumns(e){return this.db.query(`PRAGMA index_info(${JSON.stringify(e)})`).all().map(s=>s.name)}hasUniqueIndexOnColumns(e,s){return this.db.query(`PRAGMA index_list(${e})`).all().some(r=>{if(r.unique!==1)return!1;let o=this.getIndexColumns(r.name);return o.length===s.length&&o.every((i,a)=>i===s[a])})}resolvePromptSessionDbId(e,s,n){if(s!==void 0)return s;let r=n?y(n):void 0;return r?this.db.prepare(`
        SELECT id
        FROM sdk_sessions
        WHERE COALESCE(NULLIF(platform_source, ''), ?) = ?
          AND content_session_id = ?
        LIMIT 1
      `).get(h,r,e)?.id??null:this.db.prepare(`
      SELECT id
      FROM sdk_sessions
      WHERE content_session_id = ?
      ORDER BY CASE COALESCE(NULLIF(platform_source, ''), '${h}')
        WHEN '${h}' THEN 0
        ELSE 1
      END, id
      LIMIT 1
    `).get(e)?.id??null}addDedupTables(){let e=this.db.query("PRAGMA table_info(observations)").all();e.some(s=>s.name==="occurrence_count")||this.db.run("ALTER TABLE observations ADD COLUMN occurrence_count INTEGER NOT NULL DEFAULT 1"),e.some(s=>s.name==="title_norm_key")||this.db.run("ALTER TABLE observations ADD COLUMN title_norm_key TEXT"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_title_norm ON observations(project, title_norm_key)"),this.db.run(`
      CREATE TABLE IF NOT EXISTS token_df (
        project TEXT    NOT NULL,
        token   TEXT    NOT NULL,
        df      INTEGER NOT NULL DEFAULT 0,
        PRIMARY KEY (project, token)
      )
    `),this.db.run(`
      CREATE TABLE IF NOT EXISTS dedup_meta (
        project                TEXT    PRIMARY KEY,
        doc_count              INTEGER NOT NULL DEFAULT 0,
        last_rebuild_doc_count INTEGER NOT NULL DEFAULT 0,
        deleted_since_rebuild  INTEGER NOT NULL DEFAULT 0
      )
    `),this.db.run(`
      CREATE TABLE IF NOT EXISTS observation_dedup_candidates (
        id               INTEGER PRIMARY KEY AUTOINCREMENT,
        observation_id   INTEGER NOT NULL,
        duplicate_of_id  INTEGER NOT NULL,
        project          TEXT    NOT NULL,
        method           TEXT    NOT NULL CHECK(method IN ('exact', 'idf_cosine')),
        score            REAL    NOT NULL,
        status           TEXT    NOT NULL DEFAULT 'pending'
                                 CHECK(status IN ('pending', 'merged', 'distinct', 'dismissed')),
        created_at       TEXT    NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        metadata         TEXT,
        FOREIGN KEY (observation_id)  REFERENCES observations(id) ON DELETE CASCADE,
        FOREIGN KEY (duplicate_of_id) REFERENCES observations(id) ON DELETE CASCADE,
        UNIQUE(observation_id, duplicate_of_id)
      )
    `),this.db.run("CREATE INDEX IF NOT EXISTS idx_token_df_project ON token_df(project)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_dedup_candidates_project ON observation_dedup_candidates(project, status)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_dedup_candidates_obs ON observation_dedup_candidates(observation_id)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(Pi,new Date().toISOString())}dropWorkerPidColumn(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(32),n=this.db.query("PRAGMA table_info(pending_messages)").all().some(r=>r.name==="worker_pid");if(!(e&&!n)){if(n)try{this.db.run("DROP INDEX IF EXISTS idx_pending_messages_worker_pid"),this.db.run("ALTER TABLE pending_messages DROP COLUMN worker_pid"),l.debug("DB","Dropped worker_pid column and its index from pending_messages")}catch(r){l.warn("DB","Failed to drop worker_pid column from pending_messages",{},r instanceof Error?r:new Error(String(r)));return}e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(32,new Date().toISOString())}}ensureSDKSessionsPlatformContentIdentity(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(33),s=this.hasUniqueIndexOnColumns("sdk_sessions",["content_session_id"]),n=this.hasUniqueIndexOnColumns("sdk_sessions",["platform_source","content_session_id"]),o=this.db.query("PRAGMA table_info(sdk_sessions)").all().some(i=>i.name==="platform_source");if(!(e&&!s&&n&&o)){if(o||this.db.run(`ALTER TABLE sdk_sessions ADD COLUMN platform_source TEXT NOT NULL DEFAULT '${h}'`),this.db.run(`
      UPDATE sdk_sessions
      SET platform_source = '${h}'
      WHERE platform_source IS NULL OR platform_source = ''
    `),s){this.db.run("PRAGMA foreign_keys = OFF"),this.db.run("BEGIN TRANSACTION");try{this.rebuildSdkSessionsWithCompositeIdentity(e),this.db.run("COMMIT")}catch(i){this.db.run("ROLLBACK");let a=i instanceof Error?i:new Error(String(i));throw l.error("DB","Failed to rebuild sdk_sessions with composite identity, rolled back",{},a),i}finally{this.db.run("PRAGMA foreign_keys = ON")}return}this.db.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_sdk_sessions_platform_content ON sdk_sessions(platform_source, content_session_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_platform_source ON sdk_sessions(platform_source)"),e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(33,new Date().toISOString())}}rebuildSdkSessionsWithCompositeIdentity(e){this.db.run("DROP TABLE IF EXISTS sdk_sessions_new"),this.db.run(`
      CREATE TABLE sdk_sessions_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content_session_id TEXT NOT NULL,
        memory_session_id TEXT UNIQUE,
        project TEXT NOT NULL,
        platform_source TEXT NOT NULL DEFAULT '${h}',
        user_prompt TEXT,
        started_at TEXT NOT NULL,
        started_at_epoch INTEGER NOT NULL,
        completed_at TEXT,
        completed_at_epoch INTEGER,
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'completed', 'failed')),
        worker_port INTEGER,
        prompt_counter INTEGER DEFAULT 0,
        custom_title TEXT
      )
    `),this.db.run(`
      INSERT INTO sdk_sessions_new (
        id, content_session_id, memory_session_id, project, platform_source,
        user_prompt, started_at, started_at_epoch, completed_at, completed_at_epoch,
        status, worker_port, prompt_counter, custom_title
      )
      SELECT
        id, content_session_id, memory_session_id, project,
        COALESCE(NULLIF(platform_source, ''), '${h}'),
        user_prompt, started_at, started_at_epoch, completed_at, completed_at_epoch,
        status, worker_port, prompt_counter, custom_title
      FROM sdk_sessions
    `),this.db.run("DROP TABLE sdk_sessions"),this.db.run("ALTER TABLE sdk_sessions_new RENAME TO sdk_sessions"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_claude_id ON sdk_sessions(content_session_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_sdk_id ON sdk_sessions(memory_session_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_project ON sdk_sessions(project)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_status ON sdk_sessions(status)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_started ON sdk_sessions(started_at_epoch DESC)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_platform_source ON sdk_sessions(platform_source)"),this.db.run("CREATE UNIQUE INDEX IF NOT EXISTS ux_sdk_sessions_platform_content ON sdk_sessions(platform_source, content_session_id)"),e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(33,new Date().toISOString())}ensureUserPromptsSessionDbId(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(34);if(this.db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='user_prompts'").all().length===0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(34,new Date().toISOString());return}let r=this.db.query("PRAGMA table_info(user_prompts)").all().some(_=>_.name==="session_db_id"),i=this.db.query("PRAGMA foreign_key_list(user_prompts)").all().some(_=>_.table==="sdk_sessions"&&_.from==="content_session_id");if(e&&r&&!i)return;let a=r?`COALESCE(up.session_db_id, (
          SELECT s.id FROM sdk_sessions s
          WHERE s.content_session_id = up.content_session_id
          ORDER BY CASE COALESCE(NULLIF(s.platform_source, ''), '${h}')
            WHEN '${h}' THEN 0
            ELSE 1
          END, s.id
          LIMIT 1
        ))`:`(
          SELECT s.id FROM sdk_sessions s
          WHERE s.content_session_id = up.content_session_id
          ORDER BY CASE COALESCE(NULLIF(s.platform_source, ''), '${h}')
            WHEN '${h}' THEN 0
            ELSE 1
          END, s.id
          LIMIT 1
        )`;this.db.run("PRAGMA foreign_keys = OFF"),this.db.run("BEGIN TRANSACTION");try{this.rebuildUserPromptsWithSessionDbId(e,a),this.db.run("COMMIT")}catch(_){this.db.run("ROLLBACK");let c=_ instanceof Error?_:new Error(String(_));throw l.error("DB","Failed to rebuild user_prompts with session_db_id, rolled back",{},c),_}finally{this.db.run("PRAGMA foreign_keys = ON")}}rebuildUserPromptsWithSessionDbId(e,s){this.db.run("DROP TRIGGER IF EXISTS user_prompts_ai"),this.db.run("DROP TRIGGER IF EXISTS user_prompts_ad"),this.db.run("DROP TRIGGER IF EXISTS user_prompts_au"),this.db.run("DROP TABLE IF EXISTS user_prompts_new"),this.db.run(`
      CREATE TABLE user_prompts_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_db_id INTEGER,
        content_session_id TEXT NOT NULL,
        prompt_number INTEGER NOT NULL,
        prompt_text TEXT NOT NULL,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(session_db_id) REFERENCES sdk_sessions(id) ON DELETE CASCADE
      )
    `),this.db.run(`
      INSERT INTO user_prompts_new (
        id, session_db_id, content_session_id, prompt_number,
        prompt_text, created_at, created_at_epoch
      )
      SELECT
        up.id,
        ${s},
        up.content_session_id,
        up.prompt_number,
        up.prompt_text,
        up.created_at,
        up.created_at_epoch
      FROM user_prompts up
    `),this.db.run("DROP TABLE user_prompts"),this.db.run("ALTER TABLE user_prompts_new RENAME TO user_prompts"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_session ON user_prompts(session_db_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_claude_session ON user_prompts(content_session_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_created ON user_prompts(created_at_epoch DESC)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_prompt_number ON user_prompts(prompt_number)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_lookup ON user_prompts(session_db_id, prompt_number)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_user_prompts_content_lookup ON user_prompts(content_session_id, prompt_number)"),e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(34,new Date().toISOString())}ensurePendingMessagesSessionToolUniqueIndex(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(35);if(this.db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='pending_messages'").all().length===0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(35,new Date().toISOString());return}let n=this.hasUniqueIndexOnColumns("pending_messages",["session_db_id","tool_use_id"]);if(!(e&&n)){this.db.run("BEGIN TRANSACTION");try{this.recreatePendingSessionToolUniqueIndex(e),this.db.run("COMMIT")}catch(r){this.db.run("ROLLBACK");let o=r instanceof Error?r:new Error(String(r));throw l.error("DB","Failed to recreate ux_pending_session_tool index, rolled back",{},o),r}}}recreatePendingSessionToolUniqueIndex(e){this.db.run("DROP INDEX IF EXISTS ux_pending_session_tool"),this.db.run(`
      DELETE FROM pending_messages
       WHERE id IN (
         SELECT id
           FROM (
             SELECT id,
                    ROW_NUMBER() OVER (
                      PARTITION BY session_db_id, tool_use_id
                      ORDER BY CASE status
                        WHEN 'processing' THEN 0
                        WHEN 'pending' THEN 1
                        ELSE 2
                      END, id
                    ) AS duplicate_rank
               FROM pending_messages
              WHERE tool_use_id IS NOT NULL
           )
          WHERE duplicate_rank > 1
         )
    `),this.db.run(`
      CREATE UNIQUE INDEX IF NOT EXISTS ux_pending_session_tool
      ON pending_messages(session_db_id, tool_use_id)
      WHERE tool_use_id IS NOT NULL
    `),e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(35,new Date().toISOString())}normalizeConceptTags(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(49))return;let s=0;this.db.transaction(()=>{s=this.db.prepare(`
        SELECT COUNT(*) AS n FROM observations
        WHERE concepts LIKE '%:%' AND json_valid(concepts)
      `).get().n,this.db.run(`
        UPDATE observations
        SET concepts = (
          SELECT json_group_array(
            CASE WHEN instr(value, ':') > 0
                 THEN trim(substr(value, 1, instr(value, ':') - 1))
                 ELSE value END)
          FROM json_each(observations.concepts))
        WHERE concepts LIKE '%:%' AND json_valid(concepts)
      `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(49,new Date().toISOString())})(),l.debug("DB",`Normalized prefixed concept tags in ${s} observations (v49)`)}dropDeadPendingMessagesColumns(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(31),s=this.db.query("PRAGMA table_info(pending_messages)").all(),n=new Set(s.map(i=>i.name)),o=["retry_count","failed_at_epoch","completed_at_epoch"].filter(i=>n.has(i));if(!(e&&o.length===0)){if(o.length>0){this.db.run("BEGIN TRANSACTION");try{this.db.run("DELETE FROM pending_messages WHERE status NOT IN ('pending', 'processing')");for(let i of o)this.db.run(`ALTER TABLE pending_messages DROP COLUMN ${i}`),l.debug("DB",`Dropped dead column ${i} from pending_messages`);e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(31,new Date().toISOString()),this.db.run("COMMIT")}catch(i){this.db.run("ROLLBACK"),l.warn("DB","Failed to drop dead columns from pending_messages",{},i instanceof Error?i:new Error(String(i)));return}return}e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(31,new Date().toISOString())}}initializeSchema(){this.db.run(`
      CREATE TABLE IF NOT EXISTS schema_versions (
        id INTEGER PRIMARY KEY,
        version INTEGER UNIQUE NOT NULL,
        applied_at TEXT NOT NULL
      )
    `),this.db.run(`
      CREATE TABLE IF NOT EXISTS sdk_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content_session_id TEXT NOT NULL,
        memory_session_id TEXT UNIQUE,
        project TEXT NOT NULL,
        platform_source TEXT NOT NULL DEFAULT 'claude',
        user_prompt TEXT,
        started_at TEXT NOT NULL,
        started_at_epoch INTEGER NOT NULL,
        completed_at TEXT,
        completed_at_epoch INTEGER,
        status TEXT CHECK(status IN ('active', 'completed', 'failed')) NOT NULL DEFAULT 'active'
      );

      CREATE INDEX IF NOT EXISTS idx_sdk_sessions_claude_id ON sdk_sessions(content_session_id);
      CREATE INDEX IF NOT EXISTS idx_sdk_sessions_sdk_id ON sdk_sessions(memory_session_id);
      CREATE INDEX IF NOT EXISTS idx_sdk_sessions_project ON sdk_sessions(project);
      CREATE INDEX IF NOT EXISTS idx_sdk_sessions_status ON sdk_sessions(status);
      CREATE INDEX IF NOT EXISTS idx_sdk_sessions_started ON sdk_sessions(started_at_epoch DESC);

      CREATE TABLE IF NOT EXISTS observations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        text TEXT NOT NULL,
        type TEXT NOT NULL,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_observations_sdk_session ON observations(memory_session_id);
      CREATE INDEX IF NOT EXISTS idx_observations_project ON observations(project);
      CREATE INDEX IF NOT EXISTS idx_observations_type ON observations(type);
      CREATE INDEX IF NOT EXISTS idx_observations_created ON observations(created_at_epoch DESC);

      CREATE TABLE IF NOT EXISTS session_summaries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT UNIQUE NOT NULL,
        project TEXT NOT NULL,
        request TEXT,
        investigated TEXT,
        learned TEXT,
        completed TEXT,
        next_steps TEXT,
        files_read TEXT,
        files_edited TEXT,
        notes TEXT,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_session_summaries_sdk_session ON session_summaries(memory_session_id);
      CREATE INDEX IF NOT EXISTS idx_session_summaries_project ON session_summaries(project);
      CREATE INDEX IF NOT EXISTS idx_session_summaries_created ON session_summaries(created_at_epoch DESC);
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(4,new Date().toISOString()),this.ensureObservationsTypeCheckRemoved()}ensureObservationsTypeCheckRemoved(){if(this.db.query("SELECT 1 FROM schema_versions WHERE version = 79").get())return;let e=this.db.query("SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'observations'").get(),s=/\s*CHECK\s*\(\s*type\s+IN\s*\([^)]*\)\s*\)/i;if(!e?.sql||!s.test(e.sql)){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(79,new Date().toISOString());return}let n=e.sql.replace(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`\[]?observations["`\]]?/i,"CREATE TABLE observations_new").replace(s,""),o=this.db.query("PRAGMA table_info(observations)").all().map(_=>`"${_.name.replace(/"/g,'""')}"`).join(", "),i=this.db.query("SELECT sql FROM sqlite_master WHERE type IN ('index', 'trigger') AND tbl_name = 'observations' AND sql IS NOT NULL").all().map(_=>_.sql),a=this.db.query("PRAGMA foreign_keys").get();this.db.run("PRAGMA foreign_keys = OFF");try{this.db.transaction(()=>{this.db.run(n),this.db.run(`INSERT INTO observations_new (${o}) SELECT ${o} FROM observations`),this.db.run(`
          UPDATE sqlite_sequence AS replacement SET seq = previous.seq
          FROM sqlite_sequence AS previous
          WHERE replacement.name = 'observations_new' AND previous.name = 'observations'
            AND replacement.seq < previous.seq
        `),this.db.run("DROP TABLE observations"),this.db.run("ALTER TABLE observations_new RENAME TO observations");for(let _ of i)this.db.run(_);this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(79,new Date().toISOString())}).immediate()}finally{this.db.run(`PRAGMA foreign_keys = ${a.foreign_keys?"ON":"OFF"}`)}l.debug("DB","Removed legacy CHECK constraint from observations.type")}ensureWorkerPortColumn(){this.db.query("PRAGMA table_info(sdk_sessions)").all().some(n=>n.name==="worker_port")||(this.db.run("ALTER TABLE sdk_sessions ADD COLUMN worker_port INTEGER"),l.debug("DB","Added worker_port column to sdk_sessions table")),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(5,new Date().toISOString())}ensurePromptTrackingColumns(){this.db.query("PRAGMA table_info(sdk_sessions)").all().some(a=>a.name==="prompt_counter")||(this.db.run("ALTER TABLE sdk_sessions ADD COLUMN prompt_counter INTEGER DEFAULT 0"),l.debug("DB","Added prompt_counter column to sdk_sessions table")),this.db.query("PRAGMA table_info(observations)").all().some(a=>a.name==="prompt_number")||(this.db.run("ALTER TABLE observations ADD COLUMN prompt_number INTEGER"),l.debug("DB","Added prompt_number column to observations table")),this.db.query("PRAGMA table_info(session_summaries)").all().some(a=>a.name==="prompt_number")||(this.db.run("ALTER TABLE session_summaries ADD COLUMN prompt_number INTEGER"),l.debug("DB","Added prompt_number column to session_summaries table")),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(6,new Date().toISOString())}repairOrphanedSessionParents(e){let s=this.db.prepare(`
      SELECT COUNT(DISTINCT c.memory_session_id) AS n
      FROM ${e} c
      WHERE c.memory_session_id IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM sdk_sessions s WHERE s.memory_session_id = c.memory_session_id)
    `).get().n;s!==0&&(this.db.run(`
      INSERT INTO sdk_sessions
        (content_session_id, memory_session_id, project, started_at, started_at_epoch, status)
      SELECT
        c.memory_session_id,
        c.memory_session_id,
        MIN(c.project),
        MIN(c.created_at),
        MIN(c.created_at_epoch),
        'completed'
      FROM ${e} c
      WHERE c.memory_session_id IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM sdk_sessions s WHERE s.memory_session_id = c.memory_session_id)
      GROUP BY c.memory_session_id
      ON CONFLICT DO NOTHING
    `),l.warn("DB",`Created ${s} stub sdk_sessions parent(s) for orphaned ${e} rows before rebuild (#3378)`))}hasMemorySessionIdOnUpdateCascade(e){return this.db.query(`PRAGMA foreign_key_list(${e})`).all().some(n=>n.table==="sdk_sessions"&&n.from==="memory_session_id"&&n.on_update==="CASCADE")}carryLiveColumnsOntoNewTable(e,s,n){let r=this.db.query(`PRAGMA table_info(${e})`).all(),o=r.filter(i=>!n.includes(i.name));for(let i of o){let a=i.type?` ${i.type}`:"",_=i.dflt_value===null||i.dflt_value===void 0?"":` DEFAULT ${i.dflt_value}`;this.db.run(`ALTER TABLE ${s} ADD COLUMN "${i.name}"${a}${_}`),l.debug("DB",`Carried ${i.name} over the ${e} rebuild (#3849)`)}return r.map(i=>i.name)}removeSessionSummariesUniqueConstraint(){if(!this.db.query("PRAGMA index_list(session_summaries)").all().some(a=>a.unique===1&&a.origin==="u")){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(7,new Date().toISOString());return}l.debug("DB","Removing UNIQUE constraint from session_summaries.memory_session_id"),this.db.run("BEGIN TRANSACTION"),this.repairOrphanedSessionParents("session_summaries");let n=["id","memory_session_id","project","request","investigated","learned","completed","next_steps","files_read","files_edited","notes","prompt_number","created_at","created_at_epoch"],o=this.db.query("PRAGMA table_info(session_summaries)").all().filter(a=>!n.includes(a.name));this.db.run("DROP TABLE IF EXISTS session_summaries_new"),this.db.run(`
      CREATE TABLE session_summaries_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        request TEXT,
        investigated TEXT,
        learned TEXT,
        completed TEXT,
        next_steps TEXT,
        files_read TEXT,
        files_edited TEXT,
        notes TEXT,
        prompt_number INTEGER,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `);for(let a of o){let _=a.type?` ${a.type}`:"",c=a.dflt_value===null||a.dflt_value===void 0?"":` DEFAULT ${a.dflt_value}`;this.db.run(`ALTER TABLE session_summaries_new ADD COLUMN "${a.name}"${_}${c}`),l.debug("DB",`Carried ${a.name} over the session_summaries UNIQUE-constraint rebuild (#3890)`)}let i=[...n,...o.map(a=>a.name)].map(a=>`"${a}"`).join(", ");this.db.run(`
      INSERT INTO session_summaries_new (${i})
      SELECT ${i}
      FROM session_summaries
    `),this.db.run("DROP TABLE session_summaries"),this.db.run("ALTER TABLE session_summaries_new RENAME TO session_summaries"),this.db.run(`
      CREATE INDEX idx_session_summaries_sdk_session ON session_summaries(memory_session_id);
      CREATE INDEX idx_session_summaries_project ON session_summaries(project);
      CREATE INDEX idx_session_summaries_created ON session_summaries(created_at_epoch DESC);
    `),this.recreateFtsTriggersIfIndexed("session_summaries"),this.db.run("COMMIT"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(7,new Date().toISOString()),l.debug("DB","Successfully removed UNIQUE constraint from session_summaries.memory_session_id")}addObservationHierarchicalFields(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(8))return;if(this.db.query("PRAGMA table_info(observations)").all().some(r=>r.name==="title")){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(8,new Date().toISOString());return}l.debug("DB","Adding hierarchical fields to observations table"),this.db.run(`
      ALTER TABLE observations ADD COLUMN title TEXT;
      ALTER TABLE observations ADD COLUMN subtitle TEXT;
      ALTER TABLE observations ADD COLUMN facts TEXT;
      ALTER TABLE observations ADD COLUMN narrative TEXT;
      ALTER TABLE observations ADD COLUMN concepts TEXT;
      ALTER TABLE observations ADD COLUMN files_read TEXT;
      ALTER TABLE observations ADD COLUMN files_modified TEXT;
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(8,new Date().toISOString()),l.debug("DB","Successfully added hierarchical fields to observations table")}makeObservationsTextNullable(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(9))return;let n=this.db.query("PRAGMA table_info(observations)").all().find(r=>r.name==="text");if(!n||n.notnull===0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(9,new Date().toISOString());return}l.debug("DB","Making observations.text nullable"),this.db.run("BEGIN TRANSACTION"),this.repairOrphanedSessionParents("observations"),this.db.run("DROP TABLE IF EXISTS observations_new"),this.db.run(`
      CREATE TABLE observations_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        text TEXT,
        type TEXT NOT NULL,
        title TEXT,
        subtitle TEXT,
        facts TEXT,
        narrative TEXT,
        concepts TEXT,
        files_read TEXT,
        files_modified TEXT,
        prompt_number INTEGER,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `),this.db.run(`
      INSERT INTO observations_new
      SELECT id, memory_session_id, project, text, type, title, subtitle, facts,
             narrative, concepts, files_read, files_modified, prompt_number,
             created_at, created_at_epoch
      FROM observations
    `),this.db.run("DROP TABLE observations"),this.db.run("ALTER TABLE observations_new RENAME TO observations"),this.db.run(`
      CREATE INDEX idx_observations_sdk_session ON observations(memory_session_id);
      CREATE INDEX idx_observations_project ON observations(project);
      CREATE INDEX idx_observations_type ON observations(type);
      CREATE INDEX idx_observations_created ON observations(created_at_epoch DESC);
    `),this.recreateFtsTriggersIfIndexed("observations"),this.db.run("COMMIT"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(9,new Date().toISOString()),l.debug("DB","Successfully made observations.text nullable")}recreateFtsTriggersIfIndexed(e){let s=`${e}_fts`;this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?").all(s).length>0&&(this.db.run(`INSERT INTO ${s}(${s}) VALUES('rebuild')`),this.db.run(e==="observations"?qt:zt))}createUserPromptsTable(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(10))return;if(this.db.query("PRAGMA table_info(user_prompts)").all().length>0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(10,new Date().toISOString());return}l.debug("DB","Creating user_prompts table"),this.db.run("BEGIN TRANSACTION"),this.db.run(`
      CREATE TABLE user_prompts (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_db_id INTEGER,
        content_session_id TEXT NOT NULL,
        prompt_number INTEGER NOT NULL,
        prompt_text TEXT NOT NULL,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(session_db_id) REFERENCES sdk_sessions(id) ON DELETE CASCADE
      );

      CREATE INDEX idx_user_prompts_session ON user_prompts(session_db_id);
      CREATE INDEX idx_user_prompts_claude_session ON user_prompts(content_session_id);
      CREATE INDEX idx_user_prompts_created ON user_prompts(created_at_epoch DESC);
      CREATE INDEX idx_user_prompts_prompt_number ON user_prompts(prompt_number);
      CREATE INDEX idx_user_prompts_lookup ON user_prompts(session_db_id, prompt_number);
      CREATE INDEX idx_user_prompts_content_lookup ON user_prompts(content_session_id, prompt_number);
    `),this.db.run("COMMIT"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(10,new Date().toISOString()),l.debug("DB","Successfully created user_prompts table")}ensureDiscoveryTokensColumn(){this.db.query("PRAGMA table_info(observations)").all().some(o=>o.name==="discovery_tokens")||(this.db.run("ALTER TABLE observations ADD COLUMN discovery_tokens INTEGER DEFAULT 0"),l.debug("DB","Added discovery_tokens column to observations table")),this.db.query("PRAGMA table_info(session_summaries)").all().some(o=>o.name==="discovery_tokens")||(this.db.run("ALTER TABLE session_summaries ADD COLUMN discovery_tokens INTEGER DEFAULT 0"),l.debug("DB","Added discovery_tokens column to session_summaries table")),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(11,new Date().toISOString())}createPendingMessagesTable(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(16))return;if(this.db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='pending_messages'").all().length>0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(16,new Date().toISOString());return}l.debug("DB","Creating pending_messages table"),this.db.run(`
      CREATE TABLE pending_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_db_id INTEGER NOT NULL,
        content_session_id TEXT NOT NULL,
        message_type TEXT NOT NULL CHECK(message_type IN ('observation', 'summarize')),
        tool_name TEXT,
        tool_input TEXT,
        tool_response TEXT,
        cwd TEXT,
        last_user_message TEXT,
        last_assistant_message TEXT,
        prompt_number INTEGER,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'processing')),
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY (session_db_id) REFERENCES sdk_sessions(id) ON DELETE CASCADE
      )
    `),this.db.run("CREATE INDEX IF NOT EXISTS idx_pending_messages_session ON pending_messages(session_db_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_pending_messages_status ON pending_messages(status)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_pending_messages_claude_session ON pending_messages(content_session_id)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(16,new Date().toISOString()),l.debug("DB","pending_messages table created successfully")}renameSessionIdColumns(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(17))return;l.debug("DB","Checking session ID columns for semantic clarity rename");let s=0,n=(r,o,i)=>{let a=this.db.query(`PRAGMA table_info(${r})`).all(),_=a.some(E=>E.name===o);return a.some(E=>E.name===i)?!1:_?(this.db.run(`ALTER TABLE ${r} RENAME COLUMN ${o} TO ${i}`),l.debug("DB",`Renamed ${r}.${o} to ${i}`),!0):(l.warn("DB",`Column ${o} not found in ${r}, skipping rename`),!1)};n("sdk_sessions","claude_session_id","content_session_id")&&s++,n("sdk_sessions","sdk_session_id","memory_session_id")&&s++,n("pending_messages","claude_session_id","content_session_id")&&s++,n("observations","sdk_session_id","memory_session_id")&&s++,n("session_summaries","sdk_session_id","memory_session_id")&&s++,n("user_prompts","claude_session_id","content_session_id")&&s++,this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(17,new Date().toISOString()),s>0?l.debug("DB",`Successfully renamed ${s} session ID columns`):l.debug("DB","No session ID column renames needed (already up to date)")}addFailedAtEpochColumn(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(20))return;this.db.query("PRAGMA table_info(pending_messages)").all().some(r=>r.name==="failed_at_epoch")||(this.db.run("ALTER TABLE pending_messages ADD COLUMN failed_at_epoch INTEGER"),l.debug("DB","Added failed_at_epoch column to pending_messages table")),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(20,new Date().toISOString())}addOnUpdateCascadeToForeignKeys(){let e=!this.hasMemorySessionIdOnUpdateCascade("observations"),s=!this.hasMemorySessionIdOnUpdateCascade("session_summaries");if(!e&&!s){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(21,new Date().toISOString());return}l.debug("DB","Adding ON UPDATE CASCADE to FK constraints on observations and session_summaries"),this.db.run("PRAGMA foreign_keys = OFF"),this.db.run("BEGIN TRANSACTION");let n=["id","memory_session_id","project","text","type","title","subtitle","facts","narrative","concepts","files_read","files_modified","prompt_number","discovery_tokens","created_at","created_at_epoch"],r=`
      CREATE TABLE observations_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        text TEXT,
        type TEXT NOT NULL,
        title TEXT,
        subtitle TEXT,
        facts TEXT,
        narrative TEXT,
        concepts TEXT,
        files_read TEXT,
        files_modified TEXT,
        prompt_number INTEGER,
        discovery_tokens INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `,o=`
      CREATE INDEX idx_observations_sdk_session ON observations(memory_session_id);
      CREATE INDEX idx_observations_project ON observations(project);
      CREATE INDEX idx_observations_type ON observations(type);
      CREATE INDEX idx_observations_created ON observations(created_at_epoch DESC);
    `,i=["id","memory_session_id","project","request","investigated","learned","completed","next_steps","files_read","files_edited","notes","prompt_number","discovery_tokens","created_at","created_at_epoch"],a=`
      CREATE TABLE session_summaries_new (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        memory_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        request TEXT,
        investigated TEXT,
        learned TEXT,
        completed TEXT,
        next_steps TEXT,
        files_read TEXT,
        files_edited TEXT,
        notes TEXT,
        prompt_number INTEGER,
        discovery_tokens INTEGER DEFAULT 0,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY(memory_session_id) REFERENCES sdk_sessions(memory_session_id) ON DELETE CASCADE ON UPDATE CASCADE
      )
    `,_=`
      CREATE INDEX idx_session_summaries_sdk_session ON session_summaries(memory_session_id);
      CREATE INDEX idx_session_summaries_project ON session_summaries(project);
      CREATE INDEX idx_session_summaries_created ON session_summaries(created_at_epoch DESC);
    `;try{e&&(this.db.run("DROP TRIGGER IF EXISTS observations_ai"),this.db.run("DROP TRIGGER IF EXISTS observations_ad"),this.db.run("DROP TRIGGER IF EXISTS observations_au"),this.db.run("DROP TABLE IF EXISTS observations_new"),this.recreateObservationsWithCascade(r,n,o)),s&&(this.db.run("DROP TRIGGER IF EXISTS session_summaries_ai"),this.db.run("DROP TRIGGER IF EXISTS session_summaries_ad"),this.db.run("DROP TRIGGER IF EXISTS session_summaries_au"),this.db.run("DROP TABLE IF EXISTS session_summaries_new"),this.recreateSessionSummariesWithCascade(a,i,_)),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(21,new Date().toISOString()),this.db.run("COMMIT"),this.db.run("PRAGMA foreign_keys = ON"),l.debug("DB","Successfully added ON UPDATE CASCADE to FK constraints")}catch(c){throw this.db.run("ROLLBACK"),this.db.run("PRAGMA foreign_keys = ON"),c instanceof Error?c:new Error(String(c))}}recreateObservationsWithCascade(e,s,n){this.db.run(e);let o=this.carryLiveColumnsOntoNewTable("observations","observations_new",s).map(i=>`"${i}"`).join(", ");this.db.run(`INSERT INTO observations_new (${o}) SELECT ${o} FROM observations`),this.db.run("DROP TABLE observations"),this.db.run("ALTER TABLE observations_new RENAME TO observations"),this.db.run(n),this.recreateFtsTriggersIfIndexed("observations")}recreateSessionSummariesWithCascade(e,s,n){this.db.run(e);let o=this.carryLiveColumnsOntoNewTable("session_summaries","session_summaries_new",s).map(i=>`"${i}"`).join(", ");this.db.run(`INSERT INTO session_summaries_new (${o}) SELECT ${o} FROM session_summaries`),this.db.run("DROP TABLE session_summaries"),this.db.run("ALTER TABLE session_summaries_new RENAME TO session_summaries"),this.db.run(n),this.recreateFtsTriggersIfIndexed("session_summaries")}addObservationContentHashColumn(){if(this.db.query("PRAGMA table_info(observations)").all().some(n=>n.name==="content_hash")){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(22,new Date().toISOString());return}this.db.run("ALTER TABLE observations ADD COLUMN content_hash TEXT"),this.db.run("UPDATE observations SET content_hash = substr(hex(randomblob(8)), 1, 16) WHERE content_hash IS NULL"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_content_hash ON observations(content_hash, created_at_epoch)"),l.debug("DB","Added content_hash column to observations table with backfill and index"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(22,new Date().toISOString())}addSessionCustomTitleColumn(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(23),n=this.db.query("PRAGMA table_info(sdk_sessions)").all().some(r=>r.name==="custom_title");e&&n||(n||(this.db.run("ALTER TABLE sdk_sessions ADD COLUMN custom_title TEXT"),l.debug("DB","Added custom_title column to sdk_sessions table")),e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(23,new Date().toISOString()))}addSessionPlatformSourceColumn(){let s=this.db.query("PRAGMA table_info(sdk_sessions)").all().some(i=>i.name==="platform_source"),r=this.db.query("PRAGMA index_list(sdk_sessions)").all().some(i=>i.name==="idx_sdk_sessions_platform_source");this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(24)&&s&&r||(s||(this.db.run(`ALTER TABLE sdk_sessions ADD COLUMN platform_source TEXT NOT NULL DEFAULT '${h}'`),l.debug("DB","Added platform_source column to sdk_sessions table")),this.db.run(`
      UPDATE sdk_sessions
      SET platform_source = '${h}'
      WHERE platform_source IS NULL OR platform_source = ''
    `),r||this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_platform_source ON sdk_sessions(platform_source)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(24,new Date().toISOString()))}addObservationModelColumns(){let e=this.db.query("PRAGMA table_info(observations)").all(),s=e.some(r=>r.name==="generated_by_model"),n=e.some(r=>r.name==="relevance_count");s&&n||(s||this.db.run("ALTER TABLE observations ADD COLUMN generated_by_model TEXT"),n||this.db.run("ALTER TABLE observations ADD COLUMN relevance_count INTEGER DEFAULT 0"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(26,new Date().toISOString()))}ensureSDKSessionsObservedColumns(){let e=this.db.query("PRAGMA table_info(sdk_sessions)").all(),s=e.some(r=>r.name==="observed_model"),n=e.some(r=>r.name==="observed_billing");s&&n||(s||this.db.run("ALTER TABLE sdk_sessions ADD COLUMN observed_model TEXT"),n||this.db.run("ALTER TABLE sdk_sessions ADD COLUMN observed_billing TEXT"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(50,new Date().toISOString()))}ensureToolUsesTable(){vs(this.db),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(51,new Date().toISOString()),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(75,new Date().toISOString())}ensureDeliverablesTable(){Hs(this.db)}recordDeliverable(e){return Gs(this.db,e)}getDeliverable(e){return Ws(this.db,e)}ensureWorkStateTable(){js(this.db),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(61,new Date().toISOString())}ensureProjectRecencyIndexes(){this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_project_nocase_recent ON observations(project COLLATE NOCASE, created_at_epoch DESC)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_merged_into_nocase_recent ON observations(merged_into_project COLLATE NOCASE, created_at_epoch DESC)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_project_nocase_recent ON session_summaries(project COLLATE NOCASE, created_at_epoch DESC)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_merged_into_nocase_recent ON session_summaries(merged_into_project COLLATE NOCASE, created_at_epoch DESC)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(63,new Date().toISOString())}ensureViewerDateIndexes(){let e=v("created_at_epoch");for(let s of["observations","session_summaries","user_prompts"])this.db.run(`CREATE INDEX IF NOT EXISTS idx_${s}_created_ms ON ${s}(${e} DESC, id DESC)`)}ensureSessionCatalogRecencyIndex(){this.db.run(`CREATE INDEX IF NOT EXISTS idx_sdk_sessions_project_nocase_recent
      ON sdk_sessions(project COLLATE NOCASE, started_at_epoch DESC, id DESC)`)}ensureMergedIntoProjectCoveringIndexes(){this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_merged_into_nocase_project ON observations(merged_into_project COLLATE NOCASE, project)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_merged_into_nocase_project ON session_summaries(merged_into_project COLLATE NOCASE, project)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(64,new Date().toISOString())}ensureHookSpoolConsumedTable(){this.db.run(`
      CREATE TABLE IF NOT EXISTS hook_spool_consumed (
        entry_key TEXT PRIMARY KEY,
        consumed_at_epoch_ms INTEGER NOT NULL
      )
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(62,new Date().toISOString())}ensureCommittedToolUsesTable(){this.db.run(`
      CREATE TABLE IF NOT EXISTS committed_observation_tool_uses (
        platform_source TEXT NOT NULL,
        content_session_id TEXT NOT NULL,
        tool_use_id TEXT NOT NULL,
        committed_at_epoch_ms INTEGER NOT NULL,
        PRIMARY KEY (platform_source, content_session_id, tool_use_id)
      )
    `),this.db.run(`
      CREATE TABLE IF NOT EXISTS deleted_content_sessions (
        platform_source TEXT NOT NULL,
        content_session_id TEXT NOT NULL,
        deleted_at_epoch_ms INTEGER NOT NULL,
        PRIMARY KEY (platform_source, content_session_id)
      )
    `),this.db.run(`
      CREATE TABLE IF NOT EXISTS deleted_memory_sessions (
        memory_session_id TEXT PRIMARY KEY,
        deleted_at_epoch_ms INTEGER NOT NULL
      )
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(73,new Date().toISOString())}ensureDeletedSessionCutoffTriggers(){this.db.transaction(()=>{for(let e of["prevent_deleted_sdk_session_insert","prevent_deleted_sdk_session_update","prevent_deleted_tool_use_insert","prevent_deleted_tool_use_update"])this.db.run(`DROP TRIGGER IF EXISTS ${e}`);this.db.run(`
        CREATE TRIGGER IF NOT EXISTS block_pre_deletion_sdk_session_insert
        BEFORE INSERT ON sdk_sessions
        WHEN EXISTS (
          SELECT 1 FROM deleted_content_sessions
          WHERE platform_source = NEW.platform_source
            AND content_session_id = NEW.content_session_id
            AND NEW.started_at_epoch <= deleted_at_epoch_ms
        ) OR EXISTS (
          SELECT 1 FROM deleted_memory_sessions
          WHERE memory_session_id = NEW.memory_session_id
        )
        BEGIN SELECT RAISE(ABORT, 'session_deleted'); END
      `),this.db.run(`
        CREATE TRIGGER IF NOT EXISTS block_deleted_sdk_session_rekey
        BEFORE UPDATE OF memory_session_id, content_session_id, platform_source ON sdk_sessions
        WHEN EXISTS (
          SELECT 1 FROM deleted_memory_sessions
          WHERE memory_session_id = NEW.memory_session_id
        ) OR (
          (NEW.content_session_id IS NOT OLD.content_session_id OR NEW.platform_source IS NOT OLD.platform_source)
          AND EXISTS (
            SELECT 1 FROM deleted_content_sessions
            WHERE platform_source = NEW.platform_source
              AND content_session_id = NEW.content_session_id
          )
        )
        BEGIN SELECT RAISE(ABORT, 'session_deleted'); END
      `);for(let[e,s]of[["block_pre_deletion_tool_use_insert","INSERT"],["block_pre_deletion_tool_use_update","UPDATE"]])this.db.run(`
          CREATE TRIGGER IF NOT EXISTS ${e}
          BEFORE ${s} ON tool_uses
          WHEN EXISTS (
            SELECT 1 FROM deleted_content_sessions
            WHERE platform_source = NEW.platform_source
              AND content_session_id = NEW.content_session_id
          ) AND NOT EXISTS (
            SELECT 1 FROM sdk_sessions
            WHERE id = NEW.session_db_id
              AND platform_source = NEW.platform_source
              AND content_session_id = NEW.content_session_id
          )
          BEGIN SELECT RAISE(ABORT, 'session_deleted'); END
        `);this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(74,new Date().toISOString())})()}hasCommittedToolUse(e,s,n){return!s||!n?!1:this.db.prepare(`
      SELECT 1 FROM committed_observation_tool_uses
      WHERE platform_source = ? AND content_session_id = ? AND tool_use_id = ?
    `).get(y(e),s,n)!=null}markSessionDeleted(e,s,n){let r=Date.now();this.db.prepare(`
      INSERT INTO deleted_content_sessions
        (platform_source, content_session_id, deleted_at_epoch_ms)
      VALUES (?, ?, ?)
      ON CONFLICT(platform_source, content_session_id)
      DO UPDATE SET deleted_at_epoch_ms = MAX(deleted_at_epoch_ms, excluded.deleted_at_epoch_ms)
    `).run(y(e),s,r),n&&this.db.prepare(`
        INSERT OR IGNORE INTO deleted_memory_sessions
          (memory_session_id, deleted_at_epoch_ms)
        VALUES (?, ?)
      `).run(n,r)}isSessionDeleted(e,s){return this.getSessionDeletedAtEpochMs(e,s)!==null}getSessionDeletedAtEpochMs(e,s){return this.db.prepare(`
      SELECT deleted_at_epoch_ms FROM deleted_content_sessions
      WHERE platform_source = ? AND content_session_id = ?
    `).get(y(e),s)?.deleted_at_epoch_ms??null}isBeforeSessionDeletion(e,s,n){let r=this.getSessionDeletedAtEpochMs(e,s);return r===null?!1:!(typeof n=="number"&&Number.isFinite(n)&&n>r)}markCommittedToolUses(e){if(!e.contentSessionId)throw new Error("Committed tool uses require a content session");let s=this.cachedStatement(`
      INSERT OR IGNORE INTO committed_observation_tool_uses
      (platform_source, content_session_id, tool_use_id, committed_at_epoch_ms)
      VALUES (?, ?, ?, ?)
    `),n=y(e.platformSource),r=Date.now();this.db.transaction(()=>{for(let o of new Set(e.toolUseIds))o&&s.run(n,e.contentSessionId,o,r)})()}isHookSpoolEntryConsumed(e){return this.db.prepare("SELECT 1 FROM hook_spool_consumed WHERE entry_key = ?").get(e)!=null}markHookSpoolEntryConsumed(e,s){this.db.prepare("INSERT INTO hook_spool_consumed (entry_key, consumed_at_epoch_ms) VALUES (?, ?) ON CONFLICT(entry_key) DO UPDATE SET consumed_at_epoch_ms = excluded.consumed_at_epoch_ms").run(e,s)}clearHookSpoolEntryConsumed(e){this.db.prepare("DELETE FROM hook_spool_consumed WHERE entry_key = ?").run(e)}pruneHookSpoolConsumedMarkersBefore(e){this.db.prepare("DELETE FROM hook_spool_consumed WHERE consumed_at_epoch_ms < ?").run(e)}ensureTelegramWrapupsTable(){this.db.run(`
      CREATE TABLE IF NOT EXISTS telegram_wrapups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        platform_source TEXT NOT NULL,
        content_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        route_key TEXT NOT NULL,
        summary_created_at_epoch INTEGER NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('claimed', 'sent')),
        claimed_at_epoch INTEGER NOT NULL,
        sent_at_epoch INTEGER,
        UNIQUE(platform_source, content_session_id, project, route_key)
      )
    `),this.db.run("CREATE INDEX IF NOT EXISTS idx_telegram_wrapups_platform_content ON telegram_wrapups(platform_source, content_session_id)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(52,new Date().toISOString())}ensureReinforcementColumns(){let e=this.db.query("PRAGMA table_info(observations)").all();e.some(s=>s.name==="reinforcement_dates")||this.db.run("ALTER TABLE observations ADD COLUMN reinforcement_dates TEXT"),e.some(s=>s.name==="last_reinforced")||this.db.run("ALTER TABLE observations ADD COLUMN last_reinforced TEXT"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(ki,new Date().toISOString())}dropWriteOnlyUserPromptsFtsAndScopeFtsUpdateTriggers(){let e=this.db.prepare(`
      SELECT name FROM sqlite_master
      WHERE type = 'trigger'
        AND name IN ('observations_au', 'session_summaries_au')
        AND sql NOT LIKE '%UPDATE OF%'
    `).all().map(n=>n.name),s=this.db.prepare(`
      SELECT name FROM sqlite_master
      WHERE name IN ('user_prompts_fts', 'user_prompts_ai', 'user_prompts_ad', 'user_prompts_au')
    `).all();if(e.length>0||s.length>0){this.db.run("BEGIN TRANSACTION");try{e.includes("observations_au")&&(this.db.run("DROP TRIGGER observations_au"),this.db.run(qt)),e.includes("session_summaries_au")&&(this.db.run("DROP TRIGGER session_summaries_au"),this.db.run(zt)),this.db.run("DROP TRIGGER IF EXISTS user_prompts_ai"),this.db.run("DROP TRIGGER IF EXISTS user_prompts_ad"),this.db.run("DROP TRIGGER IF EXISTS user_prompts_au"),this.db.run("DROP TABLE IF EXISTS user_prompts_fts"),this.db.run("COMMIT")}catch(n){throw this.db.run("ROLLBACK"),l.error("DB","Failed to scope FTS update triggers / drop user_prompts_fts, rolled back",{},n instanceof Error?n:new Error(String(n))),n}l.info("DB","Scoped FTS update triggers to indexed columns and dropped the write-only user_prompts_fts",{rescopedTriggers:e,droppedUserPromptsFts:s.length>0})}this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(54,new Date().toISOString())}ensureMergedIntoProjectColumns(){this.db.query("PRAGMA table_info(observations)").all().some(n=>n.name==="merged_into_project")||this.db.run("ALTER TABLE observations ADD COLUMN merged_into_project TEXT"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_merged_into ON observations(merged_into_project)"),this.db.query("PRAGMA table_info(session_summaries)").all().some(n=>n.name==="merged_into_project")||this.db.run("ALTER TABLE session_summaries ADD COLUMN merged_into_project TEXT"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_merged_into ON session_summaries(merged_into_project)")}ensureSessionProjectKeySourceColumn(){this.db.query("PRAGMA table_info(sdk_sessions)").all().some(s=>s.name==="project_key_source")||(this.db.run("ALTER TABLE sdk_sessions ADD COLUMN project_key_source TEXT"),l.debug("DB","Added project_key_source column to sdk_sessions table")),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(59,new Date().toISOString())}ensureBranchScopeColumns(){for(let e of["observations","session_summaries"]){let s=this.db.query(`PRAGMA table_info(${e})`).all();s.some(n=>n.name==="branch")||this.db.run(`ALTER TABLE ${e} ADD COLUMN branch TEXT`),s.some(n=>n.name==="commit_sha")||this.db.run(`ALTER TABLE ${e} ADD COLUMN commit_sha TEXT`)}this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_project_commit ON observations(project, commit_sha) WHERE commit_sha IS NOT NULL"),this.db.run("CREATE INDEX IF NOT EXISTS idx_session_summaries_project_commit ON session_summaries(project, commit_sha) WHERE commit_sha IS NOT NULL"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(81,new Date().toISOString())}ensureSessionCwdColumn(){this.db.query("PRAGMA table_info(sdk_sessions)").all().some(s=>s.name==="cwd")||(this.db.run("ALTER TABLE sdk_sessions ADD COLUMN cwd TEXT"),l.debug("DB","Added cwd column to sdk_sessions table (#2864)")),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_cwd ON sdk_sessions(cwd)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(53,new Date().toISOString())}ensureProjectNocaseIndexes(){this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_project_nocase ON observations(project COLLATE NOCASE)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_merged_into_nocase ON observations(merged_into_project COLLATE NOCASE)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_project_nocase ON session_summaries(project COLLATE NOCASE)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_summaries_merged_into_nocase ON session_summaries(merged_into_project COLLATE NOCASE)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_sdk_sessions_project_nocase ON sdk_sessions(project COLLATE NOCASE)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(55,new Date().toISOString())}ensureAdvisorCallsTable(){this.db.run(`
      CREATE TABLE IF NOT EXISTS advisor_calls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_db_id INTEGER NOT NULL,
        content_session_id TEXT NOT NULL,
        project TEXT NOT NULL,
        platform_source TEXT NOT NULL,
        tool_use_id TEXT NOT NULL,
        advisor_model TEXT,
        cwd TEXT,
        last_user_message TEXT,
        transcript_path TEXT,
        transcript_byte_offset INTEGER,
        advice TEXT NOT NULL,
        occurred_at_epoch INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        created_at_epoch INTEGER NOT NULL,
        FOREIGN KEY (session_db_id) REFERENCES sdk_sessions(id) ON DELETE CASCADE
      )
    `),this.db.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_advisor_calls_tool_use ON advisor_calls(tool_use_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_advisor_calls_session ON advisor_calls(session_db_id)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_advisor_calls_project ON advisor_calls(project)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_advisor_calls_project_nocase ON advisor_calls(project COLLATE NOCASE)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_advisor_calls_occurred ON advisor_calls(occurred_at_epoch DESC)"),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(58,new Date().toISOString())}recordAdvisorCall(e){let s=new Date,n=this.db.prepare(`
      INSERT OR IGNORE INTO advisor_calls
      (session_db_id, content_session_id, project, platform_source, tool_use_id, advisor_model, cwd, last_user_message, transcript_path, transcript_byte_offset, advice, occurred_at_epoch, created_at, created_at_epoch)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(e.sessionDbId,e.contentSessionId,e.project,e.platformSource,e.toolUseId,e.advisorModel??null,e.cwd??null,e.lastUserMessage??null,e.transcriptPath??null,e.transcriptByteOffset??null,e.advice,e.occurredAtEpoch,s.toISOString(),s.getTime());return n.changes>0?{id:Number(n.lastInsertRowid),inserted:!0}:{id:this.db.prepare("SELECT id FROM advisor_calls WHERE tool_use_id = ?").get(e.toolUseId)?.id??0,inserted:!1}}getAdvisorCalls(e,s,n,r){let o="SELECT * FROM advisor_calls",i=[],a=[];n?(a.push("project COLLATE NOCASE = ?"),i.push(n)):(a.push("project != ?"),i.push(Ee)),r&&(a.push("platform_source = ?"),i.push(r)),o+=` WHERE ${a.join(" AND ")}`,o+=" ORDER BY occurred_at_epoch DESC LIMIT ? OFFSET ?",i.push(s+1,e);let _=this.db.prepare(o).all(...i);return{items:_.slice(0,s),hasMore:_.length>s,offset:e,limit:s}}getAdvisorCallById(e){return this.db.prepare("SELECT * FROM advisor_calls WHERE id = ?").get(e)??null}addObservationSubagentColumns(){let e=this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(27),s=this.db.query("PRAGMA table_info(observations)").all(),n=s.some(i=>i.name==="agent_type"),r=s.some(i=>i.name==="agent_id");n||this.db.run("ALTER TABLE observations ADD COLUMN agent_type TEXT"),r||this.db.run("ALTER TABLE observations ADD COLUMN agent_id TEXT"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_agent_type ON observations(agent_type)"),this.db.run("CREATE INDEX IF NOT EXISTS idx_observations_agent_id ON observations(agent_id)");let o=this.db.query("PRAGMA table_info(pending_messages)").all();if(o.length>0){let i=o.some(_=>_.name==="agent_type"),a=o.some(_=>_.name==="agent_id");i||this.db.run("ALTER TABLE pending_messages ADD COLUMN agent_type TEXT"),a||this.db.run("ALTER TABLE pending_messages ADD COLUMN agent_id TEXT")}e||this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(27,new Date().toISOString())}ensurePendingMessagesToolUseIdColumn(){if(this.db.query("SELECT name FROM sqlite_master WHERE type='table' AND name='pending_messages'").all().length===0){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(28,new Date().toISOString());return}this.db.query("PRAGMA table_info(pending_messages)").all().some(r=>r.name==="tool_use_id")||this.db.run("ALTER TABLE pending_messages ADD COLUMN tool_use_id TEXT"),this.db.run("BEGIN TRANSACTION");try{this.dedupePendingMessagesByToolUseId(),this.db.run("COMMIT")}catch(r){this.db.run("ROLLBACK");let o=r instanceof Error?r:new Error(String(r));throw l.error("DB","Failed to de-dupe pending_messages by tool_use_id, rolled back",{},o),r}}dedupePendingMessagesByToolUseId(){this.db.run(`
      DELETE FROM pending_messages
       WHERE id IN (
         SELECT id
           FROM (
             SELECT id,
                    ROW_NUMBER() OVER (
                      PARTITION BY session_db_id, tool_use_id
                      ORDER BY CASE status
                        WHEN 'processing' THEN 0
                        WHEN 'pending' THEN 1
                        ELSE 2
                      END, id
                    ) AS duplicate_rank
               FROM pending_messages
              WHERE tool_use_id IS NOT NULL
           )
          WHERE duplicate_rank > 1
         )
    `),this.db.run(`
      -- tool_use_id is optional for summaries and legacy rows; enforce de-dupe
      -- only for rows that came from a concrete tool-use event.
      CREATE UNIQUE INDEX IF NOT EXISTS ux_pending_session_tool
      ON pending_messages(session_db_id, tool_use_id)
      WHERE tool_use_id IS NOT NULL
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(28,new Date().toISOString())}addObservationsUniqueContentHashIndex(){if(this.db.prepare("SELECT version FROM schema_versions WHERE version = ?").get(29))return;let s=this.db.query("PRAGMA table_info(observations)").all(),n=s.some(o=>o.name==="memory_session_id"),r=s.some(o=>o.name==="content_hash");if(!n||!r){this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(29,new Date().toISOString());return}this.db.run("BEGIN TRANSACTION");try{this.dedupeObservationsByContentHash(),this.db.run("COMMIT")}catch(o){this.db.run("ROLLBACK");let i=o instanceof Error?o:new Error(String(o));throw l.error("DB","Failed to de-dupe observations by content_hash, rolled back",{},i),o}}dedupeObservationsByContentHash(){this.db.run(`
      UPDATE observations
         SET content_hash = '__null_migration_' || id || '__'
       WHERE content_hash IS NULL
    `),this.db.run(`
      DELETE FROM observations
       WHERE id IN (
         SELECT id
           FROM (
             SELECT id,
                    ROW_NUMBER() OVER (
                      PARTITION BY memory_session_id, content_hash
                      ORDER BY id
                    ) AS duplicate_rank
               FROM observations
           )
          WHERE duplicate_rank > 1
       )
    `),this.db.run(`
      CREATE UNIQUE INDEX IF NOT EXISTS ux_observations_session_hash
      ON observations(memory_session_id, content_hash)
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(29,new Date().toISOString())}addObservationsMetadataColumn(){this.db.query("PRAGMA table_info(observations)").all().some(n=>n.name==="metadata")||(this.db.run("ALTER TABLE observations ADD COLUMN metadata TEXT"),l.debug("DB","Added metadata column to observations table (#2116)")),this.db.run(`
      CREATE INDEX IF NOT EXISTS idx_observations_source_fingerprint ON observations(
        project,
        CASE WHEN json_valid(metadata) THEN json_extract(metadata, '$.sourceFingerprint') END,
        id DESC
      ) WHERE CASE WHEN json_valid(metadata) THEN json_extract(metadata, '$.sourceFingerprint') END IS NOT NULL
    `),this.db.prepare("INSERT OR IGNORE INTO schema_versions (version, applied_at) VALUES (?, ?)").run(30,new Date().toISOString())}updateMemorySessionId(e,s){let n=this.db.prepare(`
      SELECT memory_session_id
      FROM sdk_sessions
      WHERE id = ?
    `).get(e);!n||n.memory_session_id===s||this.db.transaction(()=>{this.db.prepare(`
        UPDATE sdk_sessions
        SET memory_session_id = ?
        WHERE id = ?
      `).run(s,e),this.db.prepare(`
        UPDATE tool_uses
        SET memory_session_id = ?
        WHERE session_db_id = ?
      `).run(s,e)})()}markSessionCompleted(e){let s=Date.now(),n=new Date(s).toISOString();this.db.prepare(`
      UPDATE sdk_sessions
      SET status = 'completed', completed_at = ?, completed_at_epoch = ?
      WHERE id = ?
    `).run(n,s,e)}reopenCompletedSession(e){this.db.prepare(`
      UPDATE sdk_sessions
      SET status = 'active', completed_at = NULL, completed_at_epoch = NULL
      WHERE id = ? AND status = 'completed'
    `).run(e)}ensureMemorySessionIdRegistered(e,s,n){let r=this.db.prepare(`
      SELECT id, memory_session_id, worker_port FROM sdk_sessions WHERE id = ?
    `).get(e);if(!r)throw new Error(`Session ${e} not found in sdk_sessions`);return r.memory_session_id===null?(this.db.prepare(`
        UPDATE sdk_sessions SET memory_session_id = ? WHERE id = ?
      `).run(s,e),l.info("DB","Registered memory_session_id before storage (FK fix)",{sessionDbId:e,newId:s})):r.memory_session_id!==s&&l.debug("DB","Keeping the registered memory_session_id",{sessionDbId:e,registered:r.memory_session_id,offered:s}),typeof n=="number"&&r.worker_port!==n&&this.db.prepare(`
        UPDATE sdk_sessions SET worker_port = ? WHERE id = ?
      `).run(n,e),r.memory_session_id??s}getProjectReadKeys(e){return Ue(this.db,e)}getAllProjects(e){let s=e?y(e):void 0,n=`
      SELECT DISTINCT project
      FROM sdk_sessions
      WHERE project IS NOT NULL AND project != ''
        AND project != ?
    `,r=[Ee];return s&&(n+=" AND COALESCE(platform_source, ?) = ?",r.push(h,s)),n+=" ORDER BY project ASC",this.db.prepare(n).all(...r).map(i=>i.project)}getProjectCatalog(e=!1){let s=this.db.prepare(`
      SELECT
        COALESCE(platform_source, '${h}') as platform_source,
        project,
        ${e?"cwd,":""}
        MAX(${v("started_at_epoch")}) as latest_epoch
      FROM sdk_sessions
      WHERE project IS NOT NULL AND project != ''
        AND project != ?
      GROUP BY COALESCE(platform_source, '${h}'), project${e?", cwd":""}
      ORDER BY latest_epoch DESC
    `).all(Ee),n=[],r=new Set,o=new Map,i=new Map;for(let _ of s){let c=y(_.platform_source),E=o.get(c);if(E||o.set(c,E=new Set),E.add(_.project),_.cwd){let d=i.get(_.project);d||i.set(_.project,d=new Set),d.add(_.cwd)}r.has(_.project)||(r.add(_.project),n.push(_.project))}let a=Ds([...o.keys()]);return{projects:n,sources:a,...e&&{checkoutPathsByProject:Object.fromEntries([...i].map(([_,c])=>[_,[...c]])),projectMerges:this.db.query(`
          SELECT DISTINCT project AS source, merged_into_project AS target FROM observations
          WHERE merged_into_project COLLATE NOCASE IS NOT NULL
          UNION
          SELECT DISTINCT project, merged_into_project FROM session_summaries
          WHERE merged_into_project COLLATE NOCASE IS NOT NULL
        `).all()},projectsBySource:Object.fromEntries(a.map(_=>[_,[...o.get(_)??[]]]))}}getSessionCatalog(e={}){let s=Math.min(Math.max(Math.trunc(e.limit??wi),1),xi),n=Math.max(Math.trunc(e.offset??0),0),r=`
      SELECT
        s.id AS session_row_id,
        s.content_session_id,
        s.project,
        COALESCE(s.platform_source, '${h}') as platform_source,
        s.custom_title,
        -- Compare in milliseconds because imported summaries can use seconds.
        -- The index's rowid order breaks ties without a per-session sort.
        (
          SELECT TRIM(ss.request, ${Qt})
          FROM session_summaries ss
          WHERE ss.memory_session_id = s.memory_session_id
            AND TRIM(ss.request, ${Qt}) != ''
            AND ${v("ss.created_at_epoch")} = (
              SELECT MAX(${v("newest.created_at_epoch")})
              FROM session_summaries newest
              WHERE newest.memory_session_id = s.memory_session_id
                AND TRIM(newest.request, ${Qt}) != ''
            )
          ORDER BY ss.id DESC
          LIMIT 1
        ) as summary_title,
        -- The session row's own column: no lookup, so the plan is unchanged. Read whole (the store caps it at
        -- MAX_STORED_PROMPT_CHARS): today's writes strip its <private> blocks before storing, but older rows, imports
        -- and synced copies may hold them, and only the whole prompt can be stripped safely. sessionFirstPrompt strips
        -- and cuts it below; a row never carries more than its cut.
        s.user_prompt as first_prompt,
        s.started_at_epoch,
        (
          (SELECT COUNT(*) FROM observations o WHERE o.memory_session_id = s.memory_session_id)
          + (SELECT COUNT(*) FROM session_summaries ss WHERE ss.memory_session_id = s.memory_session_id)
          + (SELECT COUNT(*) FROM user_prompts up WHERE up.session_db_id = s.id)
        ) as item_count
    `,o=`
      FROM sdk_sessions s
      WHERE s.project IS NOT NULL AND s.project != ''
        AND s.project != ?
    `,i=[Ee],a="";e.platformSource&&(a=` AND COALESCE(s.platform_source, '${h}') = ?`,i.push(y(e.platformSource)));let _=e.project,c=()=>{let d=_?Ue(this.db,[_],{includeStoredSpellings:!1}):[],m=_?se("s",d.length?d:[_],{includeMerged:!1}):null,S=`${o}${a}${m?` AND ${m.sql}`:""}`,A=[...i,...m?.params??[]],g=this.db.prepare(`
        SELECT s.id, s.started_at_epoch
        ${S}
          AND s.started_at_epoch >= ? AND s.started_at_epoch < ?
        ORDER BY s.started_at_epoch DESC, s.id DESC LIMIT ?
      `),R=(f,b)=>g.all(...A,f,b,n+s+1),I=[...R(W,Number.MAX_SAFE_INTEGER),...R(Number.MIN_SAFE_INTEGER,W)].sort((f,b)=>$(b.started_at_epoch)-$(f.started_at_epoch)||b.id-f.id).slice(n,n+s+1).map(f=>f.id);if(I.length===0)return[];let N=new Map(this.db.prepare(`${r}
        FROM sdk_sessions s WHERE s.id IN (${I.map(()=>"?").join(",")})
      `).all(...I).map(({session_row_id:f,...b})=>[f,b])),O=I.flatMap(f=>N.get(f)??[]);if(_&&d.length>1){let f=ve(_);for(let b of O)ve(b.project)!==f&&(b.merged_into_project=_)}return O},E=this.db.transaction(c)();return{sessions:E.slice(0,s).map(d=>({...d,first_prompt:Gn(d.first_prompt)})),hasMore:E.length>s}}getUserPromptById(e){return this.db.prepare(`
      SELECT
        up.*,
        s.memory_session_id,
        s.project,
        COALESCE(s.platform_source, '${h}') as platform_source
      FROM user_prompts up
      JOIN sdk_sessions s ON up.session_db_id = s.id
      WHERE up.id = ?
    `).get(e)}findRecentDuplicateUserPrompt(e,s,n,r){return $n(this.db,e,Ke(s),n,this.resolvePromptSessionDbId(e,r)??void 0)}getRecentSessionsWithStatus(e,s=3,n){let r=this.getProjectReadKeys([e]),o=se("s",r.length?r:[e],{includeMerged:!1}),i=[...o.params],a="";n&&(a=`AND COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?`,i.push(y(n))),i.push(s);let _=`?${i.length}`;return this.db.prepare(`
      WITH scoped AS NOT MATERIALIZED (
        SELECT s.id, s.started_at_epoch
        FROM sdk_sessions s
        WHERE ${o.sql} AND s.memory_session_id IS NOT NULL
        ${a}
      )
      SELECT
        s.memory_session_id,
        s.status,
        s.started_at,
        s.started_at_epoch,
        s.user_prompt,
        EXISTS (SELECT 1 FROM session_summaries sum
          WHERE sum.memory_session_id = s.memory_session_id) as has_summary
      FROM sdk_sessions s
      WHERE s.id IN (
        SELECT id FROM (SELECT id FROM scoped WHERE started_at_epoch >= ${W}
          ORDER BY started_at_epoch DESC, id DESC LIMIT ${_})
        UNION ALL
        SELECT id FROM (SELECT id FROM scoped WHERE started_at_epoch < ${W}
          ORDER BY started_at_epoch DESC, id DESC LIMIT ${_})
      )
      ORDER BY ${v("s.started_at_epoch")} DESC, s.id DESC
      LIMIT ${_}
    `).all(...i).reverse()}getObservationsForSession(e,s){let n=[e],r="";return s&&(r=`
        AND EXISTS (
          SELECT 1
          FROM sdk_sessions s
          WHERE s.memory_session_id = observations.memory_session_id
            AND COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?
        )
      `,n.push(y(s))),this.db.prepare(`
      SELECT title, subtitle, type, prompt_number
      FROM observations
      WHERE memory_session_id = ?
      ${r}
      ORDER BY ${v("created_at_epoch")} ASC, id ASC
    `).all(...n)}getObservationById(e,s){return s?this.db.prepare(`
      SELECT o.*
      FROM observations o
      LEFT JOIN sdk_sessions s ON s.memory_session_id = o.memory_session_id
      WHERE o.id = ?
        AND COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?
    `).get(e,y(s))||null:this.db.prepare(`
        SELECT *
        FROM observations
        WHERE id = ?
      `).get(e)||null}upsertToolUse(e){return Us(this.db,e)}linkToolUsesToObservation(e){return ws(this.db,e)}getToolUsesByIds(e,s={}){return Ps(this.db,e,s)}queryToolUses(e={}){return ks(this.db,e)}queryToolUseIndex(e={}){return Fs(this.db,e)}appendWorkStateEntry(e){let s=Ks(this.db,e);return oe({projects:[e.project]},"appendWorkStateEntry","additive",{kinds:["work_state"],workStateLists:[e.listName]}),s}getWorkStateEntries(e,s){return Xs(Ys(this.db,this.getProjectReadKeys(e),s),e)}countToolUses(e={}){return Bs(this.db,e)}recordObservationAccess(e,s={}){let n=[...new Set(e.filter(_=>Number.isSafeInteger(_)&&_>0))];if(n.length===0)return 0;let r=s.atEpochMs??Date.now(),o=s.readId??(0,Ce.randomUUID)(),i=_=>typeof _=="string"&&_.trim()?_.trim():null,a=this.db.query("PRAGMA busy_timeout").get()?.timeout??Ye;this.db.run("PRAGMA busy_timeout = 0");try{return this.db.transaction(()=>{let _=new Set(this.db.prepare("SELECT id FROM observations WHERE id IN (SELECT value FROM json_each(?))").all(JSON.stringify(n)).map(d=>d.id)),c=this.db.prepare(`
          INSERT INTO observation_opens
            (observation_id, opened_at_epoch, read_id, position, content_session_id, project, platform_source, agent_id)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `),E=0;for(let d of n)_.has(d)&&c.run(d,r,o,E++,i(s.contentSessionId),i(s.project),i(s.platformSource),i(s.agentId));return this.db.prepare(`
          UPDATE observations
          SET relevance_count = COALESCE(relevance_count, 0) + 1,
              last_accessed_at_epoch = ?
          WHERE id IN (SELECT value FROM json_each(?))
        `).run(r,JSON.stringify(n)).changes}).immediate()}finally{this.db.run(`PRAGMA busy_timeout = ${Number.isSafeInteger(a)&&a>=0?a:Ye}`)}}getObservationsByIds(e,s={}){if(e.length===0)return[];let{orderBy:n="date_desc",platformSource:r,type:o,concepts:i,files:a,hasToolError:_,omitMetadata:c}=s,E=Zt(s.limit),d=n==="relevance",m=n==="date_asc"?"ASC":"DESC",S=d?"":`ORDER BY ${v("o.created_at_epoch")} ${m}, o.id ${m}`,A=E&&!d?"LIMIT ?":"",g=[JSON.stringify(e)],R=[],I=we("o",s,{includeMerged:!0});if(I&&(R.push(I.sql),g.push(...I.params)),r&&(R.push(`COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?`),g.push(y(r))),o)if(Array.isArray(o)){let u=o.map(()=>"?").join(",");R.push(`o.type IN (${u})`),g.push(...o)}else R.push("o.type = ?"),g.push(o);if(i){let u=Array.isArray(i)?i:[i],T=u.map(()=>`EXISTS (SELECT 1 FROM json_each(${dr}) WHERE type = 'text' AND value = ?)`);T.length>0&&(g.push(...u),R.push(`(${T.join(" OR ")})`))}if(a){let u=Array.isArray(a)?a:[a],T=p=>`CASE WHEN json_valid(${p}) THEN CASE WHEN json_type(${p}) = 'array' THEN ${p} ELSE '[]' END ELSE '[]' END`,M=u.map(()=>`(EXISTS (SELECT 1 FROM json_each(${T("o.files_read")}) WHERE type = 'text' AND replace(value, '\\', '/') LIKE ? ESCAPE '\\') OR EXISTS (SELECT 1 FROM json_each(${T("o.files_modified")}) WHERE type = 'text' AND replace(value, '\\', '/') LIKE ? ESCAPE '\\'))`);M.length>0&&(u.forEach(p=>{let C=p.replace(/\\/g,"/").replace(/[\\%_]/g,"\\$&");g.push(`%${C}%`,`%${C}%`)}),R.push(`(${M.join(" OR ")})`))}_===!0&&R.push(Ut("o"));let N=R.length>0?`WHERE o.id IN (SELECT value FROM json_each(?)) AND ${R.join(" AND ")}`:"WHERE o.id IN (SELECT value FROM json_each(?))";A&&g.push(E);let f=this.db.prepare(`
      SELECT o.*
      FROM observations o
      LEFT JOIN sdk_sessions s ON s.memory_session_id = o.memory_session_id
      ${N}
      ${S}
      ${A}
    `).all(...g).map(u=>{let T=wt(u.metadata);if(c){let{metadata:M,...p}=u;return{...p,...T}}return{...u,...T}});if(!d)return f;let b=new Map(f.map(u=>[u.id,u])),P=e.map(u=>b.get(u)).filter(u=>!!u);return E?P.slice(0,E):P}getSummaryForSession(e,s){let n=[e],r="";return s&&(r=`
        AND EXISTS (
          SELECT 1
          FROM sdk_sessions sdk
          WHERE sdk.memory_session_id = session_summaries.memory_session_id
            AND COALESCE(NULLIF(sdk.platform_source, ''), '${h}') = ?
        )
      `,n.push(y(s))),this.db.prepare(`
      SELECT
        request, investigated, learned, completed, next_steps,
        files_read, files_edited, notes, prompt_number, created_at,
        created_at_epoch
      FROM session_summaries
      WHERE memory_session_id = ?
      ${r}
      ORDER BY ${v("created_at_epoch")} DESC, id DESC
      LIMIT 1
    `).get(...n)||null}getSessionById(e){return this.db.prepare(`
      SELECT id, content_session_id, memory_session_id, project,
             COALESCE(platform_source, '${h}') as platform_source,
             user_prompt, custom_title, status,
             observed_model, observed_billing
      FROM sdk_sessions
      WHERE id = ?
      LIMIT 1
    `).get(e)||null}findSessionDbIdByContentSessionId(e,s){return this.db.prepare(`
      SELECT id
      FROM sdk_sessions
      WHERE COALESCE(NULLIF(platform_source, ''), ?) = ?
        AND content_session_id = ?
      LIMIT 1
    `).get(h,y(s),e)?.id??null}setSessionObservedMetadata(e,s,n){this.db.prepare(`
      UPDATE sdk_sessions
      SET observed_model = COALESCE(?, observed_model),
          observed_billing = COALESCE(?, observed_billing)
      WHERE id = ?
    `).run(s||null,n||null,e)}getSdkSessionsBySessionIds(e,s=[]){if(e.length===0&&s.length===0)return[];let n=[...new Set(e),...new Set(s)],r=new Map;for(let o=0;o<n.length;o+=500){let i=n.slice(o,o+500),a=i.filter(d=>typeof d=="string"),_=i.filter(d=>typeof d=="number"),c=[];a.length&&c.push(`memory_session_id IN (${a.map(()=>"?").join(",")})`),_.length&&c.push(`id IN (SELECT session_db_id FROM user_prompts WHERE id IN (${_.map(()=>"?").join(",")}))`);let E=this.db.prepare(`
        SELECT id, content_session_id, memory_session_id, project,
               COALESCE(platform_source, '${h}') as platform_source,
               user_prompt, custom_title,
               started_at, started_at_epoch, completed_at, completed_at_epoch, status
        FROM sdk_sessions
        WHERE ${c.join(" OR ")}
        ORDER BY started_at_epoch DESC
      `);for(let d of E.all(...i))r.set(d.id,d)}return[...r.values()].sort((o,i)=>$(i.started_at_epoch)-$(o.started_at_epoch)||i.id-o.id)}getPromptNumberFromUserPrompts(e,s,n,r={}){let o=this.resolvePromptSessionDbId(e,s),i=o!==null?"session_db_id = ?":"content_session_id = ?",a=o!==null?o:e,_;if(n!==void 0&&n<W&&(n*=1e3),n!==void 0?_=this.db.prepare(`
        SELECT COALESCE(MAX(prompt_number), 0) as count FROM user_prompts WHERE ${i} AND ${v("created_at_epoch")} <= ?
      `).get(a,n).count:_=this.db.prepare(`
        SELECT COALESCE(MAX(prompt_number), 0) as count FROM user_prompts WHERE ${i}
      `).get(a).count,o!==null&&r.includePrivateTurns!==!1){let c=n!==void 0?this.db.prepare(`SELECT COALESCE(MAX(prompt_number), 0) as count FROM private_prompt_turns WHERE session_db_id = ? AND ${v("created_at_epoch")} <= ?`).get(o,n):this.db.prepare("SELECT COALESCE(MAX(prompt_number), 0) as count FROM private_prompt_turns WHERE session_db_id = ?").get(o);_=Math.max(_,c.count)}return _}savePrivatePromptTurn(e,s,n){return this.db.transaction(()=>{let r=n!=null&&Number.isSafeInteger(n)&&n>0?n:Date.now(),o=this.db.prepare("SELECT prompt_number FROM private_prompt_turns WHERE session_db_id = ? AND created_at_epoch = ?").get(s,r);if(o)return o.prompt_number;let i=this.getPromptNumberFromUserPrompts(e,s)+1;return this.db.prepare("INSERT OR IGNORE INTO private_prompt_turns(session_db_id, prompt_number, created_at_epoch) VALUES (?, ?, ?)").run(s,i,r),this.db.prepare("SELECT COALESCE(MAX(prompt_number), 0) as n FROM private_prompt_turns WHERE session_db_id = ?").get(s).n}).immediate()}hasPrivatePromptTurnAfter(e,s){return this.db.prepare("SELECT 1 FROM private_prompt_turns WHERE session_db_id = ? AND prompt_number > ? LIMIT 1").get(e,s)!==null}latestPromptTurnBoundaryAt(e){return this.db.prepare(`
      SELECT MAX(at) AS at FROM (
        SELECT MAX(${v("created_at_epoch")}) AS at FROM user_prompts WHERE session_db_id = ?
        UNION ALL
        SELECT MAX(${v("created_at_epoch")}) AS at FROM private_prompt_turns WHERE session_db_id = ?
      )
    `).get(e,e)?.at??null}getMainThreadPrompts(e,s){let n=this.resolvePromptSessionDbId(e,void 0,s);return n===null?null:Bn(this.db,n)}getLatestPromptTextFromUserPrompts(e,s){let n=this.resolvePromptSessionDbId(e,s),r=n!==null?"session_db_id = ?":"content_session_id = ?",o=n!==null?n:e;return this.db.prepare(`
      SELECT prompt_text
      FROM user_prompts
      WHERE ${r}
        AND prompt_text IS NOT NULL
        AND length(trim(prompt_text)) > 0
      ORDER BY prompt_number DESC, created_at_epoch DESC
      LIMIT 1
    `).get(o)?.prompt_text??null}createSDKSession(e,s,n,r,o,i){let a=new Date,_=a.getTime(),c=o?y(o):h;if(this.isBeforeSessionDeletion(c,e,i))throw new Error("session_deleted");let E=Ke(n),d=this.db.prepare(`
      SELECT id, platform_source
      FROM sdk_sessions
      WHERE COALESCE(NULLIF(platform_source, ''), ?) = ?
        AND content_session_id = ?
    `).get(h,c,e);if(d)return s&&this.db.prepare(`
          UPDATE sdk_sessions SET project = ?
          WHERE id = ? AND (project IS NULL OR project = '' OR (project = 'unknown' AND cwd IS NULL))
        `).run(s,d.id),E&&E!==je&&this.db.prepare(`
          UPDATE sdk_sessions SET user_prompt = ?
          WHERE id = ? AND (user_prompt IS NULL OR user_prompt = '' OR user_prompt = ?)
        `).run(E,d.id,je),r&&this.db.prepare(`
          UPDATE sdk_sessions SET custom_title = ?
          WHERE id = ? AND custom_title IS NULL
        `).run(r,d.id),d.id;let m=this.db.prepare(`
      INSERT INTO sdk_sessions
      (content_session_id, memory_session_id, project, platform_source, user_prompt, custom_title, started_at, started_at_epoch, status)
      VALUES (?, NULL, ?, ?, ?, ?, ?, ?, 'active')
    `).run(e,s,c,E,r||null,a.toISOString(),_);return Number(m.lastInsertRowid)}setSessionCwd(e,s,n){s.trim()&&this.db.prepare("UPDATE sdk_sessions SET cwd = ?, project_key_source = ? WHERE id = ? AND cwd IS NULL").run(s,n??null,e)}getSessionCwd(e){return this.db.prepare("SELECT cwd FROM sdk_sessions WHERE id = ?").get(e)?.cwd??null}promptCommitted(e,s,n){if(this.db.inTransaction)return;this.notifySearchDocumentSaved("prompt",n);let r=s===null?null:this.db.prepare("SELECT project FROM sdk_sessions WHERE id = ?").get(s);oe(r?{projects:[r.project]}:"all",e,"additive",{kinds:["prompt"]})}saveUserPrompt(e,s,n,r,o,i,a,_){let c=new Date(a??Date.now()),E=c.getTime(),d=Ke(n),m=this.resolvePromptSessionDbId(e,r),A=this.db.prepare(`
      INSERT INTO user_prompts
      (session_db_id, content_session_id, prompt_number, prompt_text, created_at, created_at_epoch, native_prompt_id, native_prompt_hash, submitted_by_agent_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(m,e,s,d,c.toISOString(),E,o??null,i??null,_??null),g=Number(A.lastInsertRowid);return this.promptCommitted("saveUserPrompt",m,g),g}saveNativeUserPrompt(e,s,n,r,o=r){if(!n||n.length>256||/[\s\x00-\x1f\x7f]/.test(n))throw new Error("Invalid native prompt identity");let i=Ke(r),a=(0,Ce.createHash)("sha256").update(Ae(o).trim()).digest("hex"),_=this.db.transaction(()=>{let c=this.db.prepare(`SELECT id, prompt_number, native_prompt_hash FROM user_prompts
        WHERE session_db_id = ? AND native_prompt_id = ?`).get(s,n);if(c){if(c.native_prompt_hash!==a)throw new Error("Native prompt identity was reused with different text");return{id:c.id,promptNumber:c.prompt_number,duplicate:!0}}let E=this.getPromptNumberFromUserPrompts(e,s)+1;return this.reopenCompletedSession(s),{id:this.saveUserPrompt(e,E,i,s,n,a),promptNumber:E,duplicate:!1}}).immediate();return _.duplicate||this.promptCommitted("saveNativeUserPrompt",s,_.id),_}streamObservationTokenFields(){return ie(this.db.prepare("SELECT title, subtitle, narrative, facts, discovery_tokens FROM observations ORDER BY id"))}getUserPrompt(e,s,n){let r=this.resolvePromptSessionDbId(e,n);if(r!==null){let a=this.db.prepare(`
        SELECT prompt_text
        FROM user_prompts
        WHERE session_db_id = ? AND prompt_number = ?
        LIMIT 1
      `).get(r,s);return a?a.prompt_text:this.db.prepare("SELECT 1 FROM private_prompt_turns WHERE session_db_id = ? AND prompt_number = ?").get(r,s)?"":null}let i=this.db.prepare(`
      SELECT prompt_text
      FROM user_prompts
      WHERE content_session_id = ? AND prompt_number = ?
      LIMIT 1
    `).get(e,s);return i?i.prompt_text:null}dedupConfig(){let e=fe.loadFromFile(Qe),s=(r,o)=>{let i=Number(e[r]);return Number.isFinite(i)?i:o},n=(r,o)=>Math.trunc(s(r,o));return{enabled:e.CLAUDE_MEM_DEDUP_ENABLED==="true",cosineThreshold:s("CLAUDE_MEM_DEDUP_COSINE_THRESHOLD",.8),idfVetoDf:n("CLAUDE_MEM_DEDUP_IDF_VETO_DF",10),minSharedTokens:n("CLAUDE_MEM_DEDUP_MIN_SHARED_TOKENS",2),maxScan:n("CLAUDE_MEM_DEDUP_MAX_SCAN",2e3),maxBackfillRows:n("CLAUDE_MEM_DEDUP_MAX_BACKFILL_ROWS",5e4),minProjectDocs:n("CLAUDE_MEM_DEDUP_MIN_PROJECT_DOCS",10)}}listDedupCandidates(e,s=100,n){let r="SELECT c.id, c.project, c.method, c.score, c.status, c.created_at_epoch, c.observation_id, o1.title AS observation_title, c.duplicate_of_id, o2.title AS duplicate_of_title FROM observation_dedup_candidates c JOIN observations o1 ON o1.id = c.observation_id JOIN observations o2 ON o2.id = c.duplicate_of_id ",o="(? IS NULL OR c.status = ?) ",i="ORDER BY c.score DESC, c.id DESC LIMIT ?",a=n??null,_=Number.isFinite(s)?Math.max(1,Math.trunc(s)):100;return e?this.db.prepare(`${r}WHERE c.project = ? AND ${o}${i}`).all(e,a,a,_):this.db.prepare(`${r}WHERE ${o}${i}`).all(a,a,_)}resolveDedupCandidate(e,s){return this.db.prepare("UPDATE observation_dedup_candidates SET status = ? WHERE id = ?").run(s,e).changes>0}isDedupEnabled(){return this.dedupConfig().enabled}runDedupScan(){return Rn(this.db,this.dedupConfig())}maintainDedupOnInsert(e,s,n,r){ln(this.db,e,n),gn(this.db,e,r.minProjectDocs)&&hn(this.db,e,s,n,r)}storeObservation(e,s,n,r,o=0,i,a,_={}){if(!xt(n.title))throw new Error("storeObservation requires a non-empty title");let c=this.storeObservations(e,s,[n],null,r,o,i,a,_),E=c.observationIds[0];return{id:E,createdAtEpoch:c.createdAtEpoch,mergedIntoExisting:c.mergedIntoExisting[0]??!1,inserted:c.insertedObservationIds.includes(E)}}storeSummary(e,s,n,r,o=0,i){let a=i??Date.now(),_=new Date(a).toISOString(),E=this.db.prepare(`
      INSERT INTO session_summaries
      (memory_session_id, project, request, investigated, learned, completed,
       next_steps, files_read, files_edited, notes, prompt_number, discovery_tokens, created_at, created_at_epoch)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(e,s,n.request,n.investigated,n.learned,n.completed,n.next_steps,JSON.stringify(n.files_read??[]),JSON.stringify(n.files_edited??[]),n.notes,r||null,o,_,a),d=Number(E.lastInsertRowid);return this.notifySearchDocumentSaved("summary",d),oe({projects:[s]},"storeSummary"),{id:d,createdAtEpoch:a}}storeObservations(e,s,n,r,o,i=0,a,_,c={}){let E=a??Date.now(),d=new Date(E).toISOString(),m=Ls(E),S=new Date(E),A=this.dedupConfig(),g=y(this.cachedStatement("SELECT platform_source FROM sdk_sessions WHERE memory_session_id = ? LIMIT 1").get(e)?.platform_source),I=this.db.transaction(()=>{let N=[],O=[],f=[],b=this.cachedStatement(`
        INSERT INTO observations
        (memory_session_id, project, type, title, subtitle, facts, narrative, concepts,
         files_read, files_modified, prompt_number, discovery_tokens, agent_type, agent_id, content_hash, created_at, created_at_epoch,
         generated_by_model, metadata, title_norm_key, reinforcement_dates, last_reinforced, branch, commit_sha)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(memory_session_id, content_hash) DO NOTHING
        RETURNING id
      `),P=this.cachedStatement("SELECT id, type, subtitle, facts, concepts FROM observations WHERE memory_session_id = ? AND content_hash = ?"),u=(p,C)=>{C&&this.cachedStatement("UPDATE observations SET branch = NULL, commit_sha = NULL WHERE id = ? AND commit_sha IS NOT NULL AND commit_sha <> ?").run(p,C)};for(let p of n){if(!xt(p.title)){l.debug("DB","Skipping observation with empty title");continue}let C=c.sourceEventKey?"event-"+(0,Ce.createHash)("sha256").update(JSON.stringify([e,c.sourceEventKey,p.title,p.narrative])).digest("hex"):Ns(e,p.title,p.narrative);if(C.startsWith("tuple-")){let G=Pt(e,p.title,p.narrative),j=me(G,p),_e=this.cachedStatement(`SELECT id, type, subtitle, facts, concepts FROM observations
            WHERE memory_session_id = ? AND content_hash IN (?, ?)
              AND title IS ? AND COALESCE(narrative, '') = ?
            ORDER BY content_hash = ? DESC`).all(e,G,j,p.title,p.narrative??"",j).find(Rt=>me(G,Rt)===j);if(_e){u(_e.id,p.commit_sha),Te(this.db,_e.id,S),N.push(_e.id),O.push(!1);continue}}let U=me(C,p),w=C,X=P.get(e,U);if(X){u(X.id,p.commit_sha),Te(this.db,X.id,S),N.push(X.id),O.push(!1);continue}let Q=Be(s,g,p.title,Re(p.agent_id,p.agent_type));if(A.enabled){let G=P.get(e,w);if(G&&me(C,G)!==U&&(w=U,G=null),G){u(G.id,p.commit_sha),Te(this.db,G.id,S),N.push(G.id),O.push(!1);continue}let j=c.skipTitleDedup?null:un(this.db,s,Q,p.title);if(j){this.cachedStatement("UPDATE observations SET occurrence_count = occurrence_count + 1 WHERE id = ?").run(j.id),u(j.id,p.commit_sha),Te(this.db,j.id,S),N.push(j.id),O.push(!0);continue}}let Le=()=>b.all(e,s,p.type,p.title,p.subtitle,JSON.stringify(p.facts),p.narrative,JSON.stringify(p.concepts),JSON.stringify(p.files_read),JSON.stringify(p.files_modified),o||null,i,p.agent_type??null,p.agent_id??null,w,d,E,_||null,p.metadata??null,Q,m.dates,m.lastReinforced,p.branch??null,p.commit_sha??null)[0]??null,V=Le(),Z=V?null:P.get(e,w);if(Z&&w===C&&me(C,Z)!==U&&(w=U,V=Le(),Z=V?null:P.get(e,w)),V){A.enabled&&this.maintainDedupOnInsert(s,V.id,p.title,A),this.indexObservationFiles(V.id,p.files_read,p.files_modified),N.push(V.id),O.push(!1),f.push(V.id);continue}if(!Z)throw new Error(`storeObservations: ON CONFLICT without existing row for content_hash=${w}`);u(Z.id,p.commit_sha),Te(this.db,Z.id,S),N.push(Z.id),O.push(!1)}if(f.length>1){let p=this.cachedStatement("UPDATE observations SET discovery_tokens = ? WHERE id = ?"),C=ss(i,f.length);f.forEach((U,w)=>p.run(C[w],U))}let T=null,M=!1;if(r){let p=gr(n),C=r.files_read??p.files_read,U=r.files_edited??p.files_edited,w=o?this.cachedStatement(`SELECT id, request, investigated, learned, completed, next_steps,
                      files_read, files_edited, notes, discovery_tokens
               FROM session_summaries
               WHERE memory_session_id = ? AND prompt_number = ?
               ORDER BY id DESC LIMIT 1`).get(e,o):void 0;if(w){let X=r.request&&r.request.trim()?r.request:w.request??"",Q=r.investigated&&r.investigated.trim()?r.investigated:w.investigated??"",Le=r.learned&&r.learned.trim()?r.learned:w.learned??"",V=r.completed&&r.completed.trim()?r.completed:w.completed??"",Z=r.next_steps??"",G=r.notes&&r.notes.trim()?r.notes:w.notes,j=[...new Set([...kt(w.files_read),...C])],_e=[...new Set([...kt(w.files_edited),...U])],Rt=Math.max(w.discovery_tokens??0,i);this.cachedStatement(`
            UPDATE session_summaries SET
              request = ?, investigated = ?, learned = ?, completed = ?, next_steps = ?,
              files_read = ?, files_edited = ?, notes = ?, discovery_tokens = ?,
              created_at = ?, created_at_epoch = ?,
              branch = CASE WHEN ? IS NOT NULL THEN ? ELSE branch END,
              commit_sha = COALESCE(?, commit_sha)
            WHERE id = ?
          `).run(X,Q,Le,V,Z,JSON.stringify(j),JSON.stringify(_e),G,Rt,d,E,c.summaryGitHead?.commitSha??null,c.summaryGitHead?.commitSha?c.summaryGitHead.branch:null,c.summaryGitHead?.commitSha??null,w.id),r.request=X,r.investigated=Q,r.learned=Le,r.completed=V,r.next_steps=Z,r.notes=G,r.files_read=j,r.files_edited=_e,T=w.id,M=!0}else{let Q=this.cachedStatement(`
            INSERT INTO session_summaries
            (memory_session_id, project, request, investigated, learned, completed,
             next_steps, files_read, files_edited, notes, prompt_number, discovery_tokens, created_at, created_at_epoch,
             branch, commit_sha)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(e,s,r.request,r.investigated,r.learned,r.completed,r.next_steps,JSON.stringify(C),JSON.stringify(U),r.notes,o||null,i,d,E,c.summaryGitHead?.commitSha?c.summaryGitHead.branch:null,c.summaryGitHead?.commitSha??null);T=Number(Q.lastInsertRowid)}}return c.committedToolUses?.toolUseIds.length&&this.markCommittedToolUses(c.committedToolUses),{observationIds:N,mergedIntoExisting:O,insertedObservationIds:f,summaryId:T,createdAtEpoch:E,summaryUpdated:M}}).immediate();return this.notifySearchDocumentsSaved(I.observationIds,I.summaryId),oe({projects:[s]},"storeObservations",I.summaryUpdated?"removal":"additive"),I}notifySearchDocumentsSaved(e,s=null){for(let n of e)this.notifySearchDocumentSaved("observation",n);s!==null&&this.notifySearchDocumentSaved("summary",s)}notifySearchDocumentSaved(e,s){if(!this.db.inTransaction)try{this.onSearchDocumentSaved?.(e,s)}catch(n){l.warn("SEARCH","Could not notify the search index of a committed document",{kind:e,id:s},n instanceof Error?n:void 0)}}updateDiscoveryTokens(e,s,n){if(e.length===0&&s===null)return;let r=new Set;this.db.transaction(()=>{let o=this.cachedStatement(`UPDATE observations SET discovery_tokens = ?
        WHERE id = ? AND discovery_tokens IS NOT ? RETURNING project, merged_into_project`),i=this.cachedStatement("SELECT 1 FROM observations WHERE id = ?"),a=[...new Set(e)].filter(c=>i.get(c)!=null),_=ss(n,a.length);for(let[c,E]of a.entries()){let d=_[c],m=o.all(d,E,d);for(let S of m)for(let A of es(S))r.add(A)}s!==null&&this.cachedStatement("UPDATE session_summaries SET discovery_tokens = MAX(COALESCE(discovery_tokens, 0), ?) WHERE id = ?").run(n,s)})(),r.size>0&&oe({projects:[...r]},"updateDiscoveryTokens")}getSessionSummariesByIds(e,s={}){if(e.length===0)return[];let{orderBy:n="date_desc",platformSource:r}=s,o=Zt(s.limit),i=n==="relevance",a=n==="date_asc"?"ASC":"DESC",_=i?"":`ORDER BY ${v("ss.created_at_epoch")} ${a}, ss.id ${a}`,c=o&&!i?"LIMIT ?":"",E=[JSON.stringify(e)],d=[],m=we("ss",s,{includeMerged:!0});m&&(d.push(m.sql),E.push(...m.params));let S=gt("ss.commit_sha",s.branchScope);S&&(d.push(S.sql),E.push(...S.params)),r&&(d.push(`COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?`),E.push(y(r)));let A=d.length>0?`AND ${d.join(" AND ")}`:"";c&&E.push(o);let R=this.db.prepare(`
      SELECT ss.*
      FROM ${$i(s.viewerSearch)}
      WHERE ss.id IN (SELECT value FROM json_each(?)) ${A}
      ${_}
      ${c}
    `).all(...E);if(!i)return R;let I=new Map(R.map(O=>[O.id,O])),N=e.map(O=>I.get(O)).filter(O=>!!O);return o?N.slice(0,o):N}getUserPromptsByIds(e,s={}){if(e.length===0)return[];let{orderBy:n="date_desc",platformSource:r}=s,o=Zt(s.limit),i=n==="relevance",a=n==="date_asc"?"ASC":"DESC",_=i?"":`ORDER BY ${v("up.created_at_epoch")} ${a}, up.id ${a}`,c=o&&!i?"LIMIT ?":"",E=[JSON.stringify(e)],d=[];s.viewerSearch&&d.push(xe);let m=yt(this.db,s);m&&(d.push(m.sql),E.push(...m.params)),r&&(d.push(`COALESCE(NULLIF(s.platform_source, ''), '${h}') = ?`),E.push(y(r)));let S=d.length>0?`AND ${d.join(" AND ")}`:"";c&&E.push(o);let g=this.db.prepare(`
      SELECT
        up.*,
        s.project,
        s.memory_session_id,
        COALESCE(NULLIF(s.platform_source, ''), '${h}') as platform_source
      FROM user_prompts up
      JOIN sdk_sessions s ON up.session_db_id = s.id
      WHERE up.id IN (SELECT value FROM json_each(?)) ${S}
      ${_}
      ${c}
    `).all(...E);if(!i)return g;let R=new Map(g.map(N=>[N.id,N])),I=e.map(N=>R.get(N)).filter(N=>!!N);return o?I.slice(0,o):I}getTimelineAroundTimestamp(e,s=10,n=10,r,o,i,a){return this.getTimelineAroundObservation(null,e,s,n,r,o,i,a)}getTimelineAroundObservation(e,s,n=10,r=10,o,i,a,_){let c=i?y(i):void 0,E=te({project:o,projects:a}),d=(T,M,p=!1,C=!1)=>{let U=[],w=[],X=C?gt(`${T}.commit_sha`,_):null;if(X&&(U.push(X.sql),w.push(...X.params)),E.length>0){let Q=se(T,E,{includeMerged:p});U.push(Q.sql),w.push(...Q.params)}return c&&(U.push(`COALESCE(NULLIF(${M}.platform_source, ''), '${h}') = ?`),w.push(c)),{clause:U.length>0?`AND ${U.join(" AND ")}`:"",params:w}},m=d("o","src",!0,!0),S=d("ss","src",!0,!0),A=d("s","s"),g=e===null?s:$(s),R=v("o.created_at_epoch"),I=T=>T.length?$(T[T.length-1].created_at_epoch):g,N,O;if(e!==null){let T=`
        SELECT o.id, o.created_at_epoch
        FROM observations o
        LEFT JOIN sdk_sessions src ON src.memory_session_id = o.memory_session_id
        WHERE ${R} <= ?1 AND (${R} < ?1 OR o.id <= ?2)
          ${m.clause}
        ORDER BY ${R} DESC
        LIMIT ?
      `,M=`
        SELECT o.id, o.created_at_epoch
        FROM observations o
        LEFT JOIN sdk_sessions src ON src.memory_session_id = o.memory_session_id
        WHERE ${R} >= ?1 AND (${R} > ?1 OR o.id >= ?2)
          ${m.clause}
        ORDER BY ${R} ASC
        LIMIT ?
      `;try{let p=this.db.prepare(T).all(g,e,...m.params,n+1),C=this.db.prepare(M).all(g,e,...m.params,r+1);if(p.length===0&&C.length===0)return{observations:[],sessions:[],prompts:[]};N=I(p),O=I(C)}catch(p){return p instanceof Error?l.error("DB","Error getting boundary observations",{project:o},p):l.error("DB","Error getting boundary observations with non-Error",{},new Error(String(p))),{observations:[],sessions:[],prompts:[]}}}else{let T=`
        SELECT o.created_at_epoch
        FROM observations o
        LEFT JOIN sdk_sessions src ON src.memory_session_id = o.memory_session_id
        WHERE ${R} < ? ${m.clause}
        ORDER BY ${R} DESC
        LIMIT ?
      `,M=`
        SELECT o.created_at_epoch
        FROM observations o
        LEFT JOIN sdk_sessions src ON src.memory_session_id = o.memory_session_id
        WHERE ${R} > ? ${m.clause}
        ORDER BY ${R} ASC
        LIMIT ?
      `;try{let p=this.db.prepare(T).all(g,...m.params,n),C=this.db.prepare(M).all(g,...m.params,r);N=I(p),O=I(C)}catch(p){return p instanceof Error?l.error("DB","Error getting boundary timestamps",{project:o},p):l.error("DB","Error getting boundary timestamps with non-Error",{},new Error(String(p))),{observations:[],sessions:[],prompts:[]}}}for(let T of[{alias:"ss",from:"session_summaries ss LEFT JOIN sdk_sessions src ON src.memory_session_id = ss.memory_session_id",scope:S},{alias:"up",from:"user_prompts up JOIN sdk_sessions s ON up.session_db_id = s.id",scope:A}]){let M=v(`${T.alias}.created_at_epoch`);for(let p of[{comparison:"<",order:"DESC",depth:n},{comparison:">",order:"ASC",depth:r}]){if(p.depth===0)continue;let C=this.db.prepare(`
          SELECT ${T.alias}.created_at_epoch
          FROM ${T.from}
          WHERE ${M} ${p.comparison} ? ${T.scope.clause}
          ORDER BY ${M} ${p.order}
          LIMIT ?
        `).all(g,...T.scope.params,p.depth),U=I(C);N=Math.min(N,U),O=Math.max(O,U)}}let f=(T,M,p,C)=>{let U=v(`${p}.created_at_epoch`);return this.db.prepare(`
        SELECT * FROM (
          SELECT * FROM (
            SELECT ${T} FROM ${M}
            WHERE ${U} >= ? AND ${U} < ? ${C.clause}
            ORDER BY ${U} DESC, ${p}.id DESC LIMIT ?
          )
          UNION ALL
          SELECT ${T} FROM ${M}
          WHERE ${U} = ? ${C.clause}
          UNION ALL
          SELECT * FROM (
            SELECT ${T} FROM ${M}
            WHERE ${U} > ? AND ${U} <= ? ${C.clause}
            ORDER BY ${U} ASC, ${p}.id ASC LIMIT ?
          )
        )
        ORDER BY ${v("created_at_epoch")} ASC, id ASC
      `).all(N,g,...C.params,n,g,...C.params,g,O,...C.params,r)},b=f("o.*","observations o LEFT JOIN sdk_sessions src ON src.memory_session_id = o.memory_session_id","o",m),P=f("ss.*","session_summaries ss LEFT JOIN sdk_sessions src ON src.memory_session_id = ss.memory_session_id","ss",S),u=f(`up.*, s.project, s.memory_session_id, COALESCE(NULLIF(s.platform_source, ''), '${h}') as platform_source`,"user_prompts up JOIN sdk_sessions s ON up.session_db_id = s.id","up",A);return{observations:b,sessions:P.map(T=>({id:T.id,memory_session_id:T.memory_session_id,project:T.project,request:T.request,completed:T.completed,next_steps:T.next_steps,created_at:T.created_at,created_at_epoch:T.created_at_epoch})),prompts:u.map(T=>({id:T.id,content_session_id:T.content_session_id,prompt_number:T.prompt_number,prompt_text:T.prompt_text,project:T.project,platform_source:T.platform_source,created_at:T.created_at,created_at_epoch:T.created_at_epoch}))}}getOrCreateManualSession(e,s=h){return this.db.transaction(()=>{let n=y(s),r=`manual-${e}-${n}`,o=`manual-content-${e}-${n}`,i=this.db.prepare(`
        SELECT memory_session_id FROM sdk_sessions WHERE platform_source = ? AND content_session_id = ?
      `).get(n,o);if(i)return i.memory_session_id;let a=this.db.prepare("SELECT memory_session_id, project, platform_source FROM sdk_sessions WHERE memory_session_id = ?").get(r);if(a?.project===e&&y(a.platform_source)===n)return a.memory_session_id;let c=this.db.prepare("SELECT 1 FROM deleted_memory_sessions WHERE memory_session_id = ?").get(r)||a?`${r}-${(0,Ce.randomUUID)()}`:r,E=this.getSessionDeletedAtEpochMs(n,o),d=new Date(Math.max(Date.now(),(E??-1)+1));return this.db.prepare(`
        INSERT INTO sdk_sessions (memory_session_id, content_session_id, project, platform_source, started_at, started_at_epoch, status)
        VALUES (?, ?, ?, ?, ?, ?, 'active')
      `).run(c,o,e,n,d.toISOString(),d.getTime()),l.info("SESSION","Created manual session",{memorySessionId:c,project:e,platformSource:n}),c}).immediate()}finalizeCachedStatements(){for(let e of this.statementCache.values())e.finalize();this.statementCache.clear()}close(){this.finalizeCachedStatements();try{this.db.close(!0)}catch(e){l.warn("DB","Strict close refused (statements outstanding on this Bun); falling back to lazy close",{},e),this.db.close(!1)}}cachedStatement(e){let s=this.statementCache.get(e);return s||(s=this.db.prepare(e),this.statementCache.set(e,s)),s}importSdkSession(e){let s=y(e.platform_source),n=this.db.prepare(`SELECT id FROM sdk_sessions
       WHERE platform_source = ? AND content_session_id = ?`).get(s,e.content_session_id);if(n)return{imported:!1,id:n.id};let r=e.custom_title??null;if(r!==null&&typeof r!="string")throw new TypeError("Imported custom_title must be a string or null");let o=this.db.prepare(`
      INSERT INTO sdk_sessions (
        content_session_id, memory_session_id, project, platform_source, user_prompt, custom_title,
        started_at, started_at_epoch, completed_at, completed_at_epoch, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);return this.db.transaction(()=>({imported:!0,id:o.run(e.content_session_id,e.memory_session_id,e.project,s,e.user_prompt,r,e.started_at,e.started_at_epoch,e.completed_at,e.completed_at_epoch,e.status).lastInsertRowid}))()}importSessionSummary(e){if(typeof e?.memory_session_id!="string"||e.memory_session_id.trim()==="")return l.warn("DB","Skipping imported session summary without memory_session_id",{project:typeof e?.project=="string"?e.project:null}),{imported:!1,id:0};let s=this.db.prepare(`SELECT id FROM session_summaries WHERE memory_session_id = ?
        AND request IS ? AND investigated IS ? AND learned IS ? AND completed IS ?
        AND next_steps IS ? AND files_read IS ? AND files_edited IS ? AND notes IS ?
        AND prompt_number IS ? AND created_at_epoch = ?`).get(e.memory_session_id,D(e.request),D(e.investigated),D(e.learned),D(e.completed),D(e.next_steps),D(e.files_read),D(e.files_edited),D(e.notes),e.prompt_number??null,e.created_at_epoch);if(s)return{imported:!1,id:s.id};let r=this.db.prepare(`
      INSERT INTO session_summaries (
        memory_session_id, project, request, investigated, learned,
        completed, next_steps, files_read, files_edited, notes,
        prompt_number, discovery_tokens, created_at, created_at_epoch, merged_into_project
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(e.memory_session_id,e.project,D(e.request),D(e.investigated),D(e.learned),D(e.completed),D(e.next_steps),D(e.files_read),D(e.files_edited),D(e.notes),e.prompt_number,e.discovery_tokens||0,e.created_at,e.created_at_epoch,typeof e.merged_into_project=="string"?e.merged_into_project:null),o=Number(r.lastInsertRowid);return this.notifySearchDocumentSaved("summary",o),oe({projects:es(e)},"importSessionSummary"),{imported:!0,id:o}}importObservation(e){if(typeof e?.memory_session_id!="string"||e.memory_session_id.trim()==="")return l.warn("DB","Skipping imported observation without memory_session_id",{title:typeof e?.title=="string"?e.title:null,type:typeof e?.type=="string"?e.type:null}),{imported:!1,id:0};let s=this.db.prepare(`
      SELECT id FROM observations
      WHERE memory_session_id = ? AND text IS ? AND type = ?
        AND title IS ? AND subtitle IS ? AND facts IS ? AND narrative IS ?
        AND concepts IS ? AND files_read IS ? AND files_modified IS ?
        AND prompt_number IS ? AND agent_type IS ?
        AND agent_id IS ? AND created_at_epoch = ?
    `).get(e.memory_session_id,D(e.text),e.type,D(e.title),D(e.subtitle),D(e.facts),D(e.narrative),D(e.concepts),D(e.files_read),D(e.files_modified),e.prompt_number??null,e.agent_type??null,e.agent_id??null,e.created_at_epoch);if(s)return{imported:!1,id:s.id};for(let i of["metadata","generated_by_model","reinforcement_dates","last_reinforced"])if(e[i]!=null&&typeof e[i]!="string")throw new TypeError(`Imported ${i} must be a string or null`);let n=e.occurrence_count??1;if(!Number.isSafeInteger(n)||n<1)throw new TypeError("Imported occurrence_count must be a positive safe integer");let r=this.db.prepare(`
      INSERT INTO observations (
        memory_session_id, project, text, type, title, subtitle,
        facts, narrative, concepts, files_read, files_modified,
        prompt_number, discovery_tokens, agent_type, agent_id,
        created_at, created_at_epoch, merged_into_project,
        metadata, generated_by_model, occurrence_count, reinforcement_dates, last_reinforced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `),o=this.db.transaction(()=>{let a=r.run(e.memory_session_id,e.project,D(e.text),e.type,D(e.title),D(e.subtitle),D(e.facts),D(e.narrative),D(e.concepts),D(e.files_read),D(e.files_modified),e.prompt_number,e.discovery_tokens||0,e.agent_type??null,e.agent_id??null,e.created_at,e.created_at_epoch,typeof e.merged_into_project=="string"?e.merged_into_project:null,e.metadata??null,e.generated_by_model??null,n,e.reinforcement_dates??null,e.last_reinforced??null).lastInsertRowid;Is(this.db,a,e.files_read,e.files_modified);let _=this.db.prepare(`SELECT o.title, o.agent_id, o.agent_type, s.platform_source
        FROM observations o LEFT JOIN sdk_sessions s ON s.memory_session_id = o.memory_session_id
        WHERE o.id = ?`).get(a);this.db.prepare("UPDATE observations SET title_norm_key = ? WHERE id = ?").run(Be(e.project,_.platform_source,_.title,Re(_.agent_id,_.agent_type)),a);let c=this.dedupConfig();return c.enabled&&this.maintainDedupOnInsert(e.project,a,_.title,c),a})();return this.notifySearchDocumentSaved("observation",o),oe({projects:es(e)},"importObservation"),{imported:!0,id:o}}rebuildObservationsFTSIndex(){this.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='observations_fts'").all().length>0&&this.db.run("INSERT INTO observations_fts(observations_fts) VALUES('rebuild')")}importUserPrompt(e){let s=null,n=e.platform_source?y(e.platform_source):void 0;if(typeof e.session_db_id=="number"){let m=this.db.prepare(`
        SELECT id, content_session_id, COALESCE(NULLIF(platform_source, ''), '${h}') as platform_source
        FROM sdk_sessions
        WHERE id = ?
        LIMIT 1
      `).get(e.session_db_id);m&&m.content_session_id===e.content_session_id&&(!n||y(m.platform_source)===n)&&(s=m.id)}s===null&&(s=this.resolvePromptSessionDbId(e.content_session_id,void 0,n));let r=s!==null?"session_db_id = ?":"content_session_id = ?",o=s??e.content_session_id,i=e.native_prompt_id??null,_=(i===null?void 0:this.db.prepare(`
      SELECT id FROM user_prompts WHERE ${r} AND native_prompt_id = ?
    `).get(o,i))??this.db.prepare(`
      SELECT id FROM user_prompts
      WHERE ${r} AND prompt_number = ? AND prompt_text IS ? AND created_at_epoch = ?
        ${i===null?"":"AND native_prompt_id IS NULL"}
    `).get(o,e.prompt_number,D(e.prompt_text),e.created_at_epoch);if(_)return{imported:!1,id:_.id};let E=this.db.prepare(`
      INSERT INTO user_prompts (
        session_db_id, content_session_id, prompt_number, prompt_text,
        created_at, created_at_epoch, native_prompt_id, native_prompt_hash
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(s,e.content_session_id,e.prompt_number,D(e.prompt_text),e.created_at,e.created_at_epoch,e.native_prompt_id??null,e.native_prompt_hash??null),d=Number(E.lastInsertRowid);return this.promptCommitted("importUserPrompt",s,d),{imported:!0,id:d}}};0&&(module.exports={SessionStore,rollupObservationFileLists,splitTurnDiscoveryTokens});
//# sourceMappingURL=SessionStore.js.map
