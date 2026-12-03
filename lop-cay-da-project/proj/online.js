import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,signOut,updateProfile} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,updateDoc,deleteDoc,increment,serverTimestamp,collection,query,orderBy,limit,getDocs,onSnapshot,addDoc} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {firebaseConfig as C} from "./firebase-config.js";
if(/^YOUR/.test(C.apiKey)){window.Online={ready:false}}else{
const auth=getAuth(initializeApp(C)),db=getFirestore();
let room=null,hb=null,subs=[],xp=0,cache=[];
const live=d=>!d.t||d.t.toMillis()>Date.now()-50000;
const clean=n=>{n=String(n||"").trim().slice(0,20);return n.length<2?"Học viên":n};
async function ensure(u,name){const r=doc(db,"users",u.uid);if(!(await getDoc(r)).exists())await setDoc(r,{name:clean(name||u.displayName),xp:0,updatedAt:serverTimestamp()})}
const O={ready:true,
 user:()=>auth.currentUser,
 async signup(n,e,p){const c=await createUserWithEmailAndPassword(auth,e,p);await updateProfile(c.user,{displayName:clean(n)});await ensure(c.user,n)},
 async login(e,p){const c=await signInWithEmailAndPassword(auth,e,p);await ensure(c.user)},
 async google(){const c=await signInWithPopup(auth,new GoogleAuthProvider());await ensure(c.user)},
 async out(){await O.leave();await signOut(auth)},
 async me(){const s=await getDoc(doc(db,"users",auth.currentUser.uid));return s.exists()?s.data():null},
 async add(gain,prog,ep){const u={updatedAt:serverTimestamp(),prog};if(gain)u.xp=increment(gain);if(ep!=null)u.ep=ep;await updateDoc(doc(db,"users",auth.currentUser.uid),u)},
 async top(){const s=await getDocs(query(collection(db,"users"),orderBy("xp","desc"),limit(20)));return s.docs.map(d=>({id:d.id,...d.data()}))},
 async join(onMem,onMsg){
  await O.leave();const u=auth.currentUser;let pick=null;
  for(let i=1;i<=5&&!pick;i++){const s=await getDocs(collection(db,"rooms","lop"+i,"members"));if(s.docs.filter(d=>live(d.data())&&d.id!==u.uid).length<6)pick="lop"+i}
  if(!pick)return null;
  room=pick;const mr=doc(db,"rooms",room,"members",u.uid);
  O._beat=()=>setDoc(mr,{name:clean(u.displayName),xp,t:serverTimestamp()});
  await O._beat();hb=setInterval(()=>{O._beat().catch(()=>{});onMem(cache.filter(live))},20000);
  subs.push(onSnapshot(collection(db,"rooms",room,"members"),s=>{cache=s.docs.map(d=>({id:d.id,...d.data()}));onMem(cache.filter(live))}));
  let first=true;
  subs.push(onSnapshot(query(collection(db,"rooms",room,"msgs"),orderBy("t","desc"),limit(30)),s=>{const ch=s.docChanges().filter(c=>c.type==="added").map(c=>c.doc.data());(first?ch.reverse():ch).forEach(onMsg);first=false}));
  return room},
 beat(x){xp=x;if(room&&O._beat)O._beat().catch(()=>{})},
 send(t){return addDoc(collection(db,"rooms",room,"msgs"),{uid:auth.currentUser.uid,name:clean(auth.currentUser.displayName),text:String(t).slice(0,200),t:serverTimestamp()})},
 leave(){clearInterval(hb);subs.forEach(f=>f());subs=[];const r=room;room=null;cache=[];if(r&&auth.currentUser)return deleteDoc(doc(db,"rooms",r,"members",auth.currentUser.uid)).catch(()=>{})}
};
window.Online=O}
