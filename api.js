// Lien avec la base. L'adresse et la clé publique sont dans config.js.
(()=>{const c=window.IMMI_CFG||{},page=document.documentElement.dataset.app||'mama',ready=/^https?:/.test(c.url||'')&&!!c.key;
const sb=ready?supabase.createClient(c.url,c.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'immi-'+page}}):null;
const ok=async p=>{const{data,error}=await p;if(error)throw error;return data};
// Essai entre amies : e-mail + mot de passe (config mode:'password'). Avec les vraies clientes : code par e-mail.
const pass=async(email,password)=>{const a=await sb.auth.signInWithPassword({email,password});if(!a.error)return'ok';if(!/invalid.*credentials/i.test((a.error.code||'')+' '+a.error.message))throw a.error;
const b=await sb.auth.signUp({email,password});if(b.data?.session)return'ok';if(b.error&&!/already/i.test((b.error.code||'')+' '+b.error.message))throw b.error;return b.error||!b.data?.user?.identities?.length?'bad':'confirm'};
window.API={ready,sb,ok,pw:c.mode=='password',pass,mail:e=>String(e||'').trim().toLowerCase(),isMail:e=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e),
me:async()=>sb?(await sb.auth.getSession()).data.session?.user||null:null,
send:e=>ok(sb.auth.signInWithOtp({email:e})),check:(email,token)=>ok(sb.auth.verifyOtp({email,token,type:'email'})),
rpc:(f,a)=>ok(sb.rpc(f,a)),get:(t,s='*')=>sb.from(t).select(s),out:()=>sb.auth.signOut({scope:'local'}),
low:e=>(e?.status??e?.originalError?.status)===429||/rate|seconds/i.test(e?.message||'')};
if('serviceWorker'in navigator&&location.protocol=='https:')navigator.serviceWorker.register('sw.js').catch(()=>{})})();
