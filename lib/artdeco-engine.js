/* Moteur du configurateur ArtDeco (calculs, plan SVG, rendu 3D, devis).
   Code client : lancé une seule fois par le composant <ArtDecoEngine />. */
import * as THREE from 'three';
import { WHATSAPP_NUMBER } from './contact';

let started = false;

export function startArtDeco() {
  if (started) return;
  started = true;
  // Langue de la page (français ou darija) pour les textes côté client ; l'admin reste en français
  const AR = document.documentElement.lang === 'ar';
  const tr = (fr, ar) => (AR ? ar : fr);
  /* ============ Réglages ============ */

  const MIRRORS=[{id:'simple',name:'Miroir simple',hex:'#BCC2C6',hi:'#EEF1F3'},{id:'bronze',name:'Miroir bronze',hex:'#B59A68',hi:'#E2D0A6'},{id:'dore',name:'Miroir doré',hex:'#C9A95C',hi:'#F0DFA8'},{id:'fume',name:'Miroir fumé',hex:'#7D7A75',hi:'#C9C6C0'}];
  // Les pièces teinte prennent toujours la couleur du mur (légèrement ombrée pour lire le relief).
  // Nuancier pastel. Références NCS ; teintes écran indicatives, à valider sur nuancier physique.
  const WALLS=[
    {id:'blanc',name:'Blanc coton',code:'NCS S 0502-Y',hex:'#F3F0E7'},
    {id:'ivoire',name:'Ivoire',code:'NCS S 0505-Y20R',hex:'#EFE6D6'},
    {id:'beurre',name:'Jaune beurre',code:'NCS S 0510-Y10R',hex:'#F3E8C8'},
    {id:'abricot',name:'Abricot pâle',code:'NCS S 0810-Y40R',hex:'#F0DCC6'},
    {id:'poudre',name:'Rose poudré',code:'NCS S 0907-Y90R',hex:'#EBD7D0'},
    {id:'lin',name:'Lin',code:'NCS S 1005-Y20R',hex:'#E2D8C8'},
    {id:'grege',name:'Grège',code:'NCS S 1505-Y40R',hex:'#D6CCBF'},
    {id:'sauge',name:'Sauge pastel',code:'NCS S 1010-G50Y',hex:'#D3D9C2'},
    {id:'amande',name:'Vert amande',code:'NCS S 1015-G30Y',hex:'#C8D6BE'},
    {id:'brume',name:'Bleu brume',code:'NCS S 1005-B20G',hex:'#D3DCDC'},
    {id:'lavande',name:'Lavande',code:'NCS S 1005-R60B',hex:'#DAD7DF'}];
  const lab=o=>o.code?`${o.name} · ${o.code}`:o.name;
  function lum(hex){const n=parseInt(hex.slice(1),16);return (0.299*(n>>16)+0.587*(n>>8&255)+0.114*(n&255))/255}
  function mix(hex,to,t){const a=parseInt(hex.slice(1),16),b=parseInt(to.slice(1),16);const ch=s=>Math.round((a>>s&255)*(1-t)+(b>>s&255)*t);return '#'+[16,8,0].map(s=>ch(s).toString(16).padStart(2,'0')).join('')}
  function tintHex(wallId){const w=byId(WALLS,wallId).hex;return lum(w)>0.5?mix(w,'#000000',0.06):mix(w,'#FFFFFF',0.08)}
  const tintName=()=>'Teinte '+byId(WALLS,S.wall).name.toLowerCase();
  const SHAPES=[{id:'pilule',name:'Pilule'},{id:'arche',name:'Arche'},{id:'archeInv',name:'Arche inversée'},{id:'ovale',name:'Ovale'},{id:'rect',name:'Rect. arrondi'},{id:'module',name:'Module 4 pièces'},{id:'geo',name:'Géométrique'},{id:'hexa',name:'Hexagone'},{id:'losange',name:'Losange'},{id:'chevron',name:'Chevron'},{id:'biseau',name:'Biseau'},{id:'epi',name:'Épi'},{id:'ecaille',name:'Écaille'},{id:'poisson',name:'Écaille de poisson'}];

  const S={manual:false,W:262,H:372,mx:6,my:6,w:17,L:67,gx:6,gy:6,auto:true,n:5,cols:11,spread:'gap',offset:0,minCut:8,
    shape:'pilule',userCols:0,userN:0,withMirror:true,mirror:'bronze',wall:'blanc',patId:null,filter:'all',overrides:new Map(),free:null};

  /* ============ Utilitaires ============ */
  const $=s=>document.querySelector(s);
  // Fait défiler une rangée horizontale jusqu'à l'élément choisi, sans jamais faire défiler la page
  function scrollRow(row,el,center){const r=el.getBoundingClientRect(),t=row.getBoundingClientRect();
    if(!center&&r.left>=t.left&&r.right<=t.right)return;row.scrollLeft+=r.left-t.left-(t.width-r.width)/2}
  const fmt=x=>(Math.round(x*10)/10).toLocaleString('fr-FR',{maximumFractionDigits:1});
  const byId=(arr,id)=>arr.find(o=>o.id===id);
  const mod=(a,b)=>((a%b)+b)%b;
  let uid=0;
  function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove("show"),4000)}
  function hash(c,r,seed){let h=Math.imul(c+1,374761393)^Math.imul(r+3,668265263)^Math.imul(seed+7,2246822519);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296}

  /* ============ Calepinage ============ */
  function layout(s){
    const err=[];const Wi=s.W-2*s.mx, Hi=s.H-2*s.my;
    const n=Math.max(1,Math.round(s.n));
    const HX=HEXLOS.has(s.shape);                               // hexagone, losange, écaille de poisson : rangées emboîtées, une sur deux décalée d'une demi-pièce
    const FS=s.shape==='poisson';                              // écaille de poisson : le haut arrondi se loge dans la pointe des deux pièces du dessus
    const KX=s.shape==='losange'?.5:.75;                       // part de la hauteur d'une pièce entre deux rangées
    const rowP=L=>FS?L-s.w/2+.85*s.gy:KX*L+s.gy;               // pas vertical entre deux rangées
    let L=s.L;
    if(s.auto) L=FS?Math.floor((Hi/n+s.w/2-.85*s.gy)*10)/10:HX?Math.floor((Hi/n-s.gy)/KX*10)/10:Math.floor((Hi-(n-1)*s.gy)/n);
    const restY=HX?(Hi-n*rowP(L))/2:(Hi-n*L-(n-1)*s.gy)/2;
    if(Wi<=0||Hi<=0) err.push('Les marges dépassent la taille du mur.');
    if(L<5) err.push(`Longueur de pièce trop courte (${fmt(L)} cm). Réduisez le nombre de pièces par colonne ou l'espace entre pièces.`);
    if(!s.auto&&restY<-0.01) err.push(`Les ${n} pièces dépassent la hauteur utile de ${fmt(-2*restY)} cm. Réduisez la longueur ou le nombre de pièces.`);
    let cols=s.cols>0?Math.round(s.cols):Math.floor((Wi+s.gx)/(s.w+s.gx));
    if(cols<1){cols=1;err.push('Aucune colonne ne tient dans la largeur. Réduisez la largeur des pièces ou les marges.')}
    let gx=s.gx, side=0, mxEff=s.mx;
    if(s.spread==='gap'&&cols>1){gx=(Wi-cols*s.w)/(cols-1)}
    else{side=(Wi-cols*s.w-(cols-1)*gx)/2}
    if(gx<-0.01) err.push(`Les ${cols} colonnes dépassent la largeur utile de ${fmt(-(gx*(cols-1)))} cm. Retirez une colonne ou réduisez la largeur des pièces.`);
    else if(side<-0.01) err.push(`Les colonnes dépassent la largeur utile de ${fmt(-2*side)} cm. Retirez une colonne ou réduisez l'espace.`);
    mxEff=s.mx+side;
    const pieces=[];const top=s.my,bot=s.H-s.my,pitch=L+s.gy;
    if(!err.length&&HX){
      // Rangées horizontales emboîtées : les rangées impaires sont décalées d'une demi-pièce et ont une pièce de moins (aucune coupe)
      // Rangée du haut et rangée du bas coupées à mi-hauteur : le mur est plein jusqu'aux marges
      const px=s.w+gx,py=rowP(L);
      for(let r=0;r<=n;r++){const odd=r%2===1,y=top+restY+r*py-L/2,bord=r===0||r===n,v=bord?L/2:L;
        for(let c=0;c<cols-(odd?1:0);c++){const x=mxEff+c*px+(odd?px/2:0);pieces.push({c,r:r+1,x,y,vis:v,cut:bord})}
        // Rangées décalées : une demi-pièce à chaque bord, coupée dans la hauteur (2 moitiés = 1 pièce)
        if(odd&&cols>1){pieces.push({c:-1,r:r+1,x:mxEff-px/2,y,vis:v/2,cut:true,half:'g'});pieces.push({c:cols-1,r:r+1,x:mxEff+(cols-1)*px+px/2,y,vis:v/2,cut:true,half:'d'})}}
    }else if(!err.length){
      for(let c=0;c<cols;c++){
        const x=mxEff+c*(s.w+gx);
        const shift=(s.offset&&c%2)?s.offset/100*pitch:0;
        const k0=shift?-1:0,k1=shift?n:n-1;
        for(let k=k0;k<=k1;k++){
          const y=top+restY+shift+k*pitch;
          const vis=Math.min(y+L,bot)-Math.max(y,top);
          if(vis<=0.05)continue;
          const cut=vis<L-0.05;
          if(cut&&vis<s.minCut)continue;
          pieces.push({c,r:k+1,x,y,vis,cut});
        }
      }
    }
    return {L,n,restY,cols,gx,side,mxEff,pieces,err,rows:n+2};
  }

  /* ============ Alternances ============ */
  function buildPatterns(lay,pmax=6,sh=S.shape){
    const list=[];const seen=new Set();
    const sig=fn=>{let a='';for(let c=0;c<lay.cols;c++)for(let r=0;r<lay.rows;r++)a+=fn(c,r)?'1':'0';return a};
    const inv=s=>s.replace(/[01]/g,d=>d==='1'?'0':'1');
    // Mosaïques : motifs dessinés (vrai = miroir)
    const C=lay.cols,R=lay.rows,cx=(C-1)/2,cy=(R-1)/2;
    const MOS=[
      sh==='geo'                                               // géométrique : pièces teinte en quinconce, comme sur la photo de référence
        ?['S-01','Signature · modèle géométrique, 1 pièce teinte sur 4 en quinconce',(c,r)=>!(mod(c,2)===0&&mod(c/2+r,2)===0)]
        :['S-01','Signature · teinte 1 sur 2, une colonne sur 2, en quinconce',(c,r)=>!(c%2===1&&(r+(c>>1))%2===1)],
      ['M-01','Damier',(c,r)=>(c+r)%2===0],
      ['M-02','Chevrons',(c,r)=>mod(r+Math.abs(mod(c,6)-3),3)===0],
      ['M-03','Losanges',(c,r)=>(Math.abs(mod(c,6)-3)+Math.abs(mod(r,6)-3))%3===0],
      ['M-04','Vagues',(c,r)=>mod(r+Math.round(1.6*Math.sin(c*0.8)),3)===0],
      ['M-05','Escalier',(c,r)=>mod(r-Math.floor(c/2),3)===0],
      ['M-06','Croix',(c,r)=>(mod(c,4)===1&&mod(r,4)!==3)||(mod(r,4)===1&&mod(c,4)!==3)],
      ['M-07','Cadre miroir',(c,r)=>c===0||c===C-1||r<=1||r>=R-2],
      ['M-08','Médaillon central',(c,r)=>((c-cx)/(C/2))**2+((r-cy)/(R/2))**2<0.42],
      ['M-09','Dégradé horizontal',(c,r)=>hash(c,r,31)<(C>1?c/(C-1):.5)*0.9+0.05],
      ['M-10','Dégradé vertical',(c,r)=>hash(c,r,53)<(1-r/Math.max(1,R-1))*0.9+0.05],
      ['M-11','Colonnes 2 sur 3',(c,r)=>mod(c,3)!==1],
      ['M-12','Bandes horizontales',(c,r)=>mod(r,4)<2]
    ];
    if(C>1)MOS.forEach(([id,note,fn])=>{const s=sig(fn);if(!s.includes('0')||!s.includes('1')||seen.has(s)||seen.has(inv(s)))return;seen.add(s);list.push({id,fam:'mosaique',fn,note:'mosaïque · '+note})});
    // Option « tout miroir » : aucune pièce teinte, placée juste après le motif Signature
    list.splice(Math.min(1,list.length),0,{id:'M-00',fam:'mosaique',fn:()=>true,note:'mosaïque · Tout miroir, aucune pièce teinte'});
    for(let p=2;p<=pmax;p++){let i=0;
      for(let k=1;k<p;k++)for(let a=0;a<p;a++)for(let b=0;b<p;b++){
        const fn=(c,r)=>mod(r*a+c*b,p)<k;
        const s=sig(fn);if(!s.includes('0')||!s.includes('1'))continue;
        if(seen.has(s)||seen.has(inv(s)))continue;seen.add(s);
        i++;list.push({id:`P${p}-${String(i).padStart(2,'0')}`,fam:String(p),fn,note:`${k}/${p} · ↓${a} · →${b}`});
      }
    }
    for(let i=1;i<=11;i++){const seed=i*97,d=0.28+((i*7)%5)*0.05;
      list.push({id:`L-${String(i).padStart(2,'0')}`,fam:'libre',fn:(c,r)=>hash(c,r,seed)<d,note:`libre · ${Math.round(d*100)} % miroir`});}
    return list;
  }
  let PATTERNS=[];let patSig='';
  const NOPAT={id:'Sans miroir',note:'100 % pièces teinte',fn:()=>false,none:true};
  function currentPat(){if(!S.withMirror)return NOPAT;return PATTERNS.find(p=>p.id===S.patId)||PATTERNS[0]}
  function isMirror(pc,pat,ov){if(pat.none)return false;const key=pc.c+','+pc.r;if(ov&&ov.has(key))return ov.get(key);return pat.fn(pc.c,pc.r)}

  /* ============ Rendu SVG ============ */
  /* Module 4 pièces : deux coins opposés arrondis, en miroir une colonne et une rangée sur deux */
  /* Formes imbriquées (mosaïque) : tracé en cm dans la cellule de la pièce, y vers le bas.
     base : largeur de cellule auto / largeur standard, ratio : longueur / cellule, off : décalage des colonnes */
  const HEXLOS=new Set(['hexa','losange','poisson']);  // formes en rangées emboîtées, bords complétés par des demi-pièces
  const NEST={
    geo:{base:1,ratio:1,off:0},
    hexa:{base:1,ratio:1.15,off:0},losange:{base:1,ratio:1.3,off:0},chevron:{base:1,ratio:1.3,off:0},
    biseau:{base:1,ratio:2.2,off:0},epi:{base:1,ratio:2.2,off:0},ecaille:{base:1,ratio:1.1,off:50},poisson:{base:1,ratio:4.7,off:0}};
  function nestSeg(sh,w,L,flip){
    // Hexagone pointe en haut : posé en colonne droite, sans décalage ni pièce coupée
    if(sh==='hexa'){const a=.25*L;return [['M',0,a],['L',w/2,0],['L',w,a],['L',w,L-a],['L',w/2,L],['L',0,L-a]]}
    // Écaille de poisson (modèle atelier) : haut en demi-cercle, côtés droits, bas en pointe formée de deux quarts de cercle creux
    if(sh==='poisson'){const r=w/2,N=10,P=[];
      for(let i=0;i<=N;i++){const a=Math.PI+Math.PI*i/N;P.push([r+r*Math.cos(a),r+r*Math.sin(a)])}
      P.push([w,L-r]);
      for(let i=1;i<=N;i++){const a=-Math.PI/2-Math.PI/2*i/N;P.push([w+r*Math.cos(a),L+r*Math.sin(a)])}
      for(let i=1;i<=N;i++){const a=-Math.PI/2*i/N;P.push([r*Math.cos(a),L+r*Math.sin(a)])}
      return P.map(([x,y],i)=>[i?'L':'M',x,y])}
    if(sh==='losange')return [['M',0,L/2],['L',w/2,0],['L',w,L/2],['L',w/2,L]];  // losange : largeur = colonne, pointes en haut et en bas
    if(sh==='chevron'){const k=.45*w;return [['M',0,0],['L',w/2,k],['L',w,0],['L',w,L],['L',w/2,L+k],['L',0,L]]}
    if(sh==='biseau'||sh==='epi'){const k=.5*w,f=sh==='epi'&&flip;
      return f?[['M',0,k],['L',w,0],['L',w,L],['L',0,L+k]]:[['M',0,0],['L',w,k],['L',w,L+k],['L',0,L]]}
    const h=.35*w;return [['M',0,h],['Q',w/2,-h,w,h],['L',w,L+h],['Q',w/2,L-h,0,L+h]]; // écaille
  }
  function nestDims(sh,w,L){const D=w;
    return {w:D,L:L+(sh==='chevron'?.45*w:sh==='biseau'||sh==='epi'?.5*w:sh==='ecaille'?.35*w:0)}}
  /* Géométrique : modèle atelier relevé sur la photo de référence, 8 colonnes × 5 rangées répétées sur tout le mur
     (sq = carré, ci = cercle, q = quart de rond, centre au coin indiqué, lf = feuille).
     geoSeed : 1 = modèle répété tel quel, 2 = chaque répétition vers le bas est décalée de 4 colonnes. */
  const GEO=['sq','ci','q-tl','q-tr','q-bl','q-br','lf'];
  const GEO_M=[
    ['q-tl','q-br','lf','q-bl','q-tl','sq','ci','q-bl'],
    ['q-bl','ci','q-bl','ci','q-tl','ci','q-bl','ci'],
    ['ci','q-bl','q-tl','q-br','lf','q-bl','q-tl','q-br'],
    ['q-bl','q-tl','q-bl','ci','q-bl','ci','q-tl','ci'],
    ['q-tl','sq','ci','q-bl','q-tl','q-br','lf','q-bl']];
  function geoType(pc){const c=pc?pc.c:0,r=pc?pc.r-1:0;
    return GEO_M[mod(r,5)][mod(c+(S.geoSeed===2?4*Math.floor(r/5):0),8)]}
  function geoPts(t,s){const P=[],arc=(cx,cy,a0,a1,r=s,n=20)=>{for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;P.push([cx+r*Math.cos(a),cy+r*Math.sin(a)])}},h=Math.PI/2;
    if(t==='sq')return [[0,0],[s,0],[s,s],[0,s]];
    if(t==='ci'){arc(s/2,s/2,0,4*h,s/2,64);P.pop();return P}
    if(t==='lf'){arc(0,s,3*h,4*h);arc(s,0,h,2*h);return P}
    const k={'q-tl':[0,0,0],'q-tr':[s,0,1],'q-br':[s,s,2],'q-bl':[0,s,3]}[t];P.push([k[0],k[1]]);arc(k[0],k[1],k[2]*h,(k[2]+1)*h);return P}
  $('#geo-shuffle').addEventListener('click',()=>{S.geoSeed=S.geoSeed===2?1:2;update(false)});
  function variant(pc){return S.shape==='module'?modDiag(pc):S.shape==='epi'?pc.c%2:S.shape==='geo'?geoType(pc):0}
  function modDiag(pc){return pc?((pc.c%2)^(pc.r%2===0?1:0)):0}
  function shapeEl(sh,x,y,w,L,fill,extra='',pc){
    const r=w/2;
    if(sh==='geo')return `<path d="${geoPts(geoType(pc),Math.min(w,L)).map(([a,b],i)=>(i?'L':'M')+(+(x+a+(w-Math.min(w,L))/2).toFixed(2))+' '+(+(y+b+(L-Math.min(w,L))/2).toFixed(2))).join('')}Z" fill="${fill}" ${extra}/>`;
    if(NEST[sh]){const f=v=>+v.toFixed(2);return `<path d="${nestSeg(sh,w,L,pc&&pc.c%2).map(([t,...a])=>t+a.map((v,i)=>f(v+(i%2?y:x))).join(' ')).join('')}Z" fill="${fill}" ${extra}/>`}
    switch(sh){
      case 'module':{const q=+Math.min(w*.366,L/2).toFixed(2);
        return modDiag(pc)
          ?`<path d="M${x} ${y}H${x+w-q}A${q} ${q} 0 0 1 ${x+w} ${y+q}V${y+L}H${x+q}A${q} ${q} 0 0 1 ${x} ${y+L-q}Z" fill="${fill}" ${extra}/>`
          :`<path d="M${x+q} ${y}H${x+w}V${y+L-q}A${q} ${q} 0 0 1 ${x+w-q} ${y+L}H${x}V${y+q}A${q} ${q} 0 0 1 ${x+q} ${y}Z" fill="${fill}" ${extra}/>`}
      case 'arche':return `<path d="M${x} ${y+L}V${y+r}A${r} ${r} 0 0 1 ${x+w} ${y+r}V${y+L}Z" fill="${fill}" ${extra}/>`;
      case 'archeInv':return `<path d="M${x} ${y}V${y+L-r}A${r} ${r} 0 0 0 ${x+w} ${y+L-r}V${y}Z" fill="${fill}" ${extra}/>`;
      case 'ovale':return `<ellipse cx="${x+r}" cy="${y+L/2}" rx="${r}" ry="${L/2}" fill="${fill}" ${extra}/>`;
      case 'rect':return `<rect x="${x}" y="${y}" width="${w}" height="${L}" rx="${Math.min(w*0.18,4)}" fill="${fill}" ${extra}/>`;
      default:return `<rect x="${x}" y="${y}" width="${w}" height="${L}" rx="${r}" fill="${fill}" ${extra}/>`;
    }
  }
  function renderWall(s,lay,pat,opt={}){
    const id='w'+(++uid);const m=byId(MIRRORS,s.mirror),wl=byId(WALLS,s.wall),tint=tintHex(s.wall);
    const ov=opt.overrides,dark=lum(wl.hex)<0.5,flat=opt.flat;
    const par=opt.slice?'xMidYMid slice':'xMidYMid meet';
    let o=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s.W} ${s.H}" preserveAspectRatio="${par}"${opt.cm?` width="${s.W}cm" height="${s.H}cm"`:''}>`;
    const cx0=HEXLOS.has(s.shape)?lay.mxEff:0;                // hexagone, losange : les demi-pièces s'arrêtent à la marge
    o+=`<defs><clipPath id="${id}c"><rect x="${cx0}" y="${s.my}" width="${s.W-2*cx0}" height="${s.H-2*s.my}"/></clipPath>`;
    if(!flat){
      const u=Math.max(s.w,8)/17; // échelle des ombres selon la taille des pièces
      // Relief : ombre portée des pièces teinte, ombre interne légère des miroirs
      o+=`<filter id="${id}s" x="-40%" y="-15%" width="180%" height="140%"><feDropShadow dx="${(0.7*u).toFixed(2)}" dy="${(1.6*u).toFixed(2)}" stdDeviation="${(1.3*u).toFixed(2)}" flood-color="#1a120a" flood-opacity="${dark?.55:.3}"/></filter>`;
      o+=`<filter id="${id}m" x="-20%" y="-10%" width="140%" height="120%"><feDropShadow dx="0" dy="${(0.5*u).toFixed(2)}" stdDeviation="${(0.5*u).toFixed(2)}" flood-color="#000" flood-opacity=".35"/></filter>`;
      // Miroirs : reflet de la pièce (fond sombre chaud + bande claire), 3 variantes pour casser la répétition
      const deep=mix(m.hex,'#17110c',.62),mid=mix(m.hex,'#2a2018',.3),lite=mix(m.hi,'#ffffff',.15);
      [[.18,.55,.72],[.08,.38,.6],[.28,.66,.84]].forEach((v,k)=>{
        o+=`<linearGradient id="${id}g${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="${v[0]}" stop-color="${deep}"/><stop offset="${v[1]}" stop-color="${mix(deep,m.hex,.45)}"/><stop offset="${v[2]}" stop-color="${lite}"/><stop offset="1" stop-color="${mix(m.hex,'#17110c',.3)}"/></linearGradient>`;
      });
      o+=`<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".38" stop-color="#fff" stop-opacity=".28"/><stop offset=".46" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
      // Pièces teinte : modelé du bord arrondi (lumière à gauche, ombre propre à droite)
      o+=`<linearGradient id="${id}t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="${dark?.14:.55}"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark?.3:.13}"/></linearGradient>`;
      o+=`<linearGradient id="${id}tv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8ea" stop-opacity="${dark?.1:.35}"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark?.15:.06}"/></linearGradient>`;
      // Mur : éclairage chaud venant du plafond (comme une gorge lumineuse) et pied de mur plus sombre
      o+=`<radialGradient id="${id}l" cx=".5" cy="0" r="1.05" fx=".5" fy="0"><stop offset="0" stop-color="#fff1d6" stop-opacity="${dark?.22:.6}"/><stop offset=".55" stop-color="#fff1d6" stop-opacity="${dark?.05:.12}"/><stop offset="1" stop-color="#fff1d6" stop-opacity="0"/></radialGradient>`;
      o+=`<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1a0c" stop-opacity="${dark?.35:.14}"/></linearGradient>`;
    }
    o+=`</defs><rect width="${s.W}" height="${s.H}" fill="${wl.hex}"/>`;
    if(!flat)o+=`<rect width="${s.W}" height="${s.H}" fill="url(#${id}l)"/><rect width="${s.W}" height="${s.H}" fill="url(#${id}b)"/>`;
    o+=`<g clip-path="url(#${id}c)">`;
    const stroke=opt.wire?'#151311':dark?'rgba(0,0,0,.35)':'rgba(0,0,0,.09)';
    const tints=[],mirrors=[];
    for(const pc of lay.pieces){(isMirror(pc,pat,ov)?mirrors:tints).push(pc)}
    const x=pc=>+pc.x.toFixed(2),y=pc=>+pc.y.toFixed(2);
    const data=(pc,mir)=>opt.interactive?` data-k="${pc.c},${pc.r}" data-m="${mir?1:0}"`:'';
    if(flat){
      for(const pc of lay.pieces){const mir=isMirror(pc,pat,ov);
        o+=shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,mir?m.hex:tint,`stroke="${stroke}" stroke-width="${opt.wire?0.4:Math.max(0.25,s.w/60)}"`+data(pc,mir),pc);}
      if(opt.wire)o+=`</g><rect x="0.2" y="0.2" width="${s.W-.4}" height="${s.H-.4}" fill="none" stroke="#151311" stroke-width="0.4"/><g>`;
      return o+'</g></svg>';
    }
    // Miroirs d'abord (posés au plus près du mur), puis pièces teinte en relief par dessus leur ombre
    for(const pc of mirrors){
      const v=Math.floor(hash(pc.c,pc.r,7)*3);
      o+=`<g filter="url(#${id}m)">`+shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,`url(#${id}g${v})`,`stroke="${mix(m.hi,'#ffffff',.2)}" stroke-width="${Math.max(0.3,s.w/45)}"`+data(pc,1),pc)+'</g>';
      o+=shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,`url(#${id}r)`,'pointer-events="none"',pc);
    }
    for(const pc of tints){
      o+=`<g filter="url(#${id}s)">`+shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,tint,`stroke="${stroke}" stroke-width="${Math.max(0.2,s.w/80)}"`+data(pc,0),pc)+'</g>';
      o+=shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,`url(#${id}t)`,'pointer-events="none"',pc);
      o+=shapeEl(s.shape,x(pc),y(pc),s.w,lay.L,`url(#${id}tv)`,'pointer-events="none"',pc);
    }
    return o+'</g></svg>';
  }

  /* ============ Interface ============ */
  const NUM=['W','H','mx','my','w','L','gx','gy','n','cols','minCut'];
  NUM.forEach(k=>{const el=$('#f-'+k);el.value=S[k]||(k==='cols'?'':0);
    el.addEventListener('input',()=>{
      const raw=el.value.trim();
      if(k==='cols'&&raw===''){S.cols=0;el.parentElement.classList.remove('bad');return update(true)}
      const v=parseFloat(raw.replace(',','.'));
      const bad=isNaN(v)||v<+el.min;el.parentElement.classList.toggle('bad',bad);
      if(bad)return;S[k]=v;update(['cols','n','W','w','gx','mx','H','my','gy','L'].includes(k));
    });
  });
  $('#f-auto').checked=S.auto;
  $('#f-manual').addEventListener('change',e=>{S.manual=e.target.checked;
    if(S.manual){S.mx=Math.round(LAY.mxEff*10)/10;S.cols=LAY.cols;['mx','cols'].forEach(k=>$('#f-'+k).value=S[k])}
    lockAuto();update(true)});
  $('#f-auto').addEventListener('change',e=>{S.auto=e.target.checked;update(true)});
  $('#f-spread').addEventListener('change',e=>{S.spread=e.target.value;update(true)});
  $('#f-offset').addEventListener('change',e=>{S.offset=+e.target.value;update(true)});

  function shapeIcon(id){if(id==='poisson')return `<svg viewBox="0 0 10 28" aria-hidden="true">${shapeEl(id,2.2,.5,5.6,26.5,'#151311')}</svg>`;const ns=NEST[id];if(ns){const w=3.6,g=.7,L=w*ns.ratio,P=L+g;let o='';for(let c=0;c<3;c++){const sh=ns.off&&c%2?P/2:0;for(let k=-2;k<28/P+1;k++)o+=shapeEl(id,c*(w+g)-.6,k*P+sh,w,L,'#151311','',{c,r:k})}return `<svg viewBox="0 0 10 28" aria-hidden="true">${o}</svg>`}if(id==='module'){const P=(c,r)=>shapeEl('module',1+c*4.4,1+r*13.4,3.6,12.6,'#151311','',{c,r:r+1});return `<svg viewBox="0 0 10 28" aria-hidden="true">${P(0,0)+P(1,0)+P(0,1)+P(1,1)}</svg>`}const s={W:10,H:28,my:0};return `<svg viewBox="0 0 10 28" aria-hidden="true">${shapeEl(id,1,1,8,26,'#151311')}</svg>`}
  $('#shapes').innerHTML=SHAPES.map(sh=>`<button type="button" class="shape caption-5" data-shape="${sh.id}" aria-pressed="${sh.id===S.shape}">${shapeIcon(sh.id)}<span>${sh.name}</span></button>`).join('');
  $('#shapes').addEventListener('click',e=>{const b=e.target.closest('[data-shape]');if(!b)return;S.shape=b.dataset.shape;
    document.querySelectorAll('[data-shape]').forEach(x=>x.setAttribute('aria-pressed',x===b));update(false)});

  function swatches(el,arr,key,lbl){
    el.innerHTML=arr.map(o=>`<button type="button" class="sw" style="background:${o.hex}" data-id="${o.id}" aria-pressed="${o.id===S[key]}" aria-label="${lab(o)}" title="${lab(o)}"></button>`).join('');
    $(lbl).textContent=lab(byId(arr,S[key]));
    el.addEventListener('click',e=>{const b=e.target.closest('.sw');if(!b)return;S[key]=b.dataset.id;
      el.querySelectorAll('.sw').forEach(x=>x.setAttribute('aria-pressed',x===b));$(lbl).textContent=lab(byId(arr,S[key]));update(false)});
  }
  swatches($('#sw-mirror'),MIRRORS,'mirror','#lbl-mirror');
  [['#c-cols','userCols','cols','#f-cols'],['#c-n','userN','n','#f-n']].forEach(([q,k,sk,adm])=>{const el=$(q);
    el.addEventListener('input',()=>{const v=parseInt(el.value,10);const bad=isNaN(v)||v<1||v>60;el.parentElement.classList.toggle('bad',bad&&el.value!=='');
      if(bad)return;S[k]=v;if(S.manual){S[sk]=v;$(adm).value=v}update(true)});
    el.addEventListener('blur',()=>{el.parentElement.classList.remove('bad');update(false)})});
  $('#c-auto').addEventListener('click',()=>{S.userCols=0;S.userN=0;if(S.manual){S.cols=0;$('#f-cols').value=''}update(true)});
  $('#f-mirror').addEventListener('change',e=>{S.withMirror=e.target.checked;document.body.classList.toggle('no-mirror',!S.withMirror);update(false)});
  swatches($('#sw-wall'),WALLS,'wall','#lbl-wall');

  /* ============ Simulateur rapide (clients) : largeur, hauteur, couleurs, commande ============ */
  const qsW=$('#qs-W'),qsH=$('#qs-H');
  [[qsW,'W','#f-W'],[qsH,'H','#f-H']].forEach(([el,k,adm])=>el.addEventListener('input',()=>{
    const v=parseFloat(el.value.replace(',','.'));const bad=isNaN(v)||v<20||v>2000;
    el.parentElement.classList.toggle('bad',bad&&el.value!=='');
    $('#qs-err').hidden=!(bad&&el.value!=='');if(bad){$('#qs-err').textContent=tr('Saisissez une mesure entre 20 et 2000 cm.','دخل قياس ما بين 20 و 2000 سم.');return}
    S[k]=v;$(adm).value=v;update(true)}));
  // Client : les couleurs (mur, miroir) se choisissent après la commande, avec l'atelier. Seul l'admin les règle ici.
  const isAdmin=()=>document.body.classList.contains('admin');
  $('#qs-order').addEventListener('click',()=>$('#open-quote').onclick());
  // Agrandir le mur dans une fenêtre
  const wz=$('#wall-zoom');
  $('#qs-zoom').addEventListener('click',()=>{if(LAY.err.length)return;
    const wb=$('#wz-body');wb.innerHTML=renderWall(S,LAY,currentPat(),{overrides:S.overrides,flat:true});
    // Le cadre prend les proportions du mur saisi : pas de vide autour
    wb.style.aspectRatio=`${S.W} / ${S.H}`;wb.style.width=`min(100%, calc(70vh * ${(S.W/S.H).toFixed(4)}))`;
    $('#wz-sum').textContent=tr(`${S.W} × ${S.H} cm · ${fab().n} pièces · ${LAY.cols} colonnes`,`${S.W} × ${S.H} سم · ${fab().n} قطعة · ${LAY.cols} عمود`);
    wz.showModal()});
  wz.addEventListener('click',e=>{if(e.target===wz||e.target.closest('[data-close]'))wz.close()});
  function renderQuick(){
    const ae=document.activeElement;if(ae!==qsW)qsW.value=S.W;if(ae!==qsH)qsH.value=S.H;
    const err=LAY.err;
    if(err.length){$('#qs-err').hidden=false;if(AR)$('#qs-err').textContent='هاد القياسات ما كيناسبوش. جرب قياسات أخرى.';else $('#qs-err').innerHTML=err.join('<br>')}else $('#qs-err').hidden=true;
    $('#qs-wall-svg').innerHTML=err.length?'':renderWall(S,LAY,currentPat(),{overrides:S.overrides,flat:true});
    $('#qs-preview').classList.toggle('is-empty',err.length>0);
    $('#qs-sum').textContent=err.length?'':tr(`${fab().n} pièces · ${LAY.cols} colonnes`,`${fab().n} قطعة · ${LAY.cols} عمود`);
    $('#qs-order').disabled=err.length>0;
    if($('#qs-more').open)renderQuickOpts();
  }

  /* Options facultatives du simulateur client : rendues seulement quand le bloc est ouvert */
  const MIR_AR={simple:'عادية',bronze:'برونزية',dore:'ذهبية',fume:'مدخنة'};
  const QS_SHAPES=SHAPES.map(x=>x.id).filter(id=>!['ovale','chevron','biseau','epi','ecaille'].includes(id)); // formes de l'espace admin, sans ovale, chevron, biseau, épi et écaille
  const SHAPE_AR={pilule:'كبسولة',arche:'قوس',archeInv:'قوس مقلوب',ovale:'بيضاوي',rect:'مستطيل مدور',module:'موديل 4 قطع',geo:'هندسي',hexa:'سداسي',losange:'معين',chevron:'شيفرون',biseau:'مائل',epi:'سنبلة',ecaille:'قشور',poisson:'قشور الحوت'};
  const mirName=id=>AR?MIR_AR[id]:byId(MIRRORS,id).name;
  const FAM_AR={all:'الكل',mosaique:'موزاييك','2':'وحدة على جوج','3':'على ثلاثة','4':'على ربعة','5':'على خمسة','6':'على ستة',libre:'حرة'};
  let qsObs=null,qsScroll=true;
  function renderQuickOpts(){
    const sw=(o,on,lbl)=>`<button type="button" class="sw" style="background:${o.hex}" data-id="${o.id}" aria-pressed="${on}" aria-label="${lbl}" title="${lbl}"></button>`;
    $('#qs-wall').innerHTML=WALLS.map(o=>sw(o,o.id===S.wall,o.name)).join('');
    $('#qs-lbl-wall').textContent=AR?'':byId(WALLS,S.wall).name;
    $('#qs-mirror').innerHTML=`<button type="button" class="sw sw-none" data-id="" aria-pressed="${!S.withMirror}" aria-label="${tr('Sans miroir','بلا مراية')}" title="${tr('Sans miroir','بلا مراية')}"></button>`
      +MIRRORS.map(o=>sw(o,S.withMirror&&o.id===S.mirror,mirName(o.id))).join('');
    $('#qs-lbl-mirror').textContent=S.withMirror?mirName(S.mirror):tr('Sans miroir','بلا مراية');
    $('#qs-shapes').innerHTML=QS_SHAPES.map(id=>{const nm=AR?SHAPE_AR[id]:byId(SHAPES,id).name;
      return `<button type="button" class="qs-shape" data-shape-q="${id}" aria-pressed="${S.shape===id}" title="${nm}">${shapeIcon(id)}<span class="caption-5">${nm}</span></button>`}).join('');
    // Toutes les alternances de l'espace admin, filtrables par famille ; vignettes dessinées à l'affichage
    const cur=currentPat(),ok=S.withMirror&&!LAY.err.length;
    const fam=S.qsFam||'all',list=ok?(fam==='all'?PATTERNS:PATTERNS.filter(p=>p.fam===fam)):[];
    $('#qs-fams').innerHTML=ok?FAMS.map(f=>{const n=f.k==='all'?PATTERNS.length:PATTERNS.filter(p=>p.fam===f.k).length;if(!n)return '';
      return `<button type="button" class="chip caption-4" data-fam-q="${f.k}" aria-pressed="${fam===f.k}">${AR?FAM_AR[f.k]:f.l} ${n}</button>`}).join(''):'';
    $('#qs-motifs').innerHTML=list.length?list.map(p=>`<button type="button" class="qs-motif" data-pat-q="${p.id}" aria-pressed="${p.id===cur.id}" title="${p.id}"><span class="qs-mini"></span><span class="caption-5 mono">${p.id}</span></button>`).join('')
      :`<p class="caption-5 muted">${tr('Choisissez un miroir pour voir les motifs.','اختار مراية باش تشوف التصاميم.')}</p>`;
    $('#qs-lbl-motif').textContent=S.withMirror?`${cur.id} · ${list.findIndex(p=>p.id===cur.id)+1||'–'} / ${list.length}`:'';
    if(qsObs)qsObs.disconnect();
    qsObs=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const b=en.target,p=PATTERNS.find(x=>x.id===b.dataset.patQ);
      if(p)b.querySelector('.qs-mini').innerHTML=renderWall(S,LAY,p,{flat:true});qsObs.unobserve(b)}),{root:$('#qs-motifs'),rootMargin:'0px 200px'});
    $('#qs-motifs').querySelectorAll('.qs-motif').forEach(b=>qsObs.observe(b));
    if(qsScroll){qsScroll=false;['#qs-motifs','#qs-shapes'].forEach(q=>{const el=$(q+' [aria-pressed="true"]');if(el)scrollRow(el.parentElement,el,true)})}
  }
  $('#qs-more').addEventListener('toggle',()=>{if($('#qs-more').open){qsScroll=true;renderQuickOpts()}});
  $('#qs-fams').addEventListener('click',e=>{const b=e.target.closest('[data-fam-q]');if(!b)return;S.qsFam=b.dataset.famQ;$('#qs-motifs').scrollLeft=0;renderQuickOpts()});
  $('#qs-wall').addEventListener('click',e=>{const b=e.target.closest('.sw');if(!b)return;S.wall=b.dataset.id;S.custom=true;syncUI();update(false)});
  $('#qs-mirror').addEventListener('click',e=>{const b=e.target.closest('.sw');if(!b)return;
    S.withMirror=!!b.dataset.id;if(b.dataset.id)S.mirror=b.dataset.id;S.custom=true;
    $('#f-mirror').checked=S.withMirror;document.body.classList.toggle('no-mirror',!S.withMirror);syncUI();update(false)});
  $('#qs-shapes').addEventListener('click',e=>{const b=e.target.closest('[data-shape-q]');if(!b)return;S.shape=b.dataset.shapeQ;S.custom=true;syncUI();update(true)});
  $('#qs-motifs').addEventListener('click',e=>{const b=e.target.closest('[data-pat-q]');if(!b)return;S.patId=b.dataset.patQ;S.overrides.clear();S.custom=true;update(false,true)});

  const FAMS=[{k:'all',l:'Toutes'},{k:'mosaique',l:'Mosaïque'},{k:'2',l:'1 sur 2'},{k:'3',l:'sur 3'},{k:'4',l:'sur 4'},{k:'5',l:'sur 5'},{k:'6',l:'sur 6'},{k:'libre',l:'Libres'}];
  $('#chips').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;S.filter=b.dataset.f;renderChips();renderThumbs()});
  function renderChips(){
    $('#chips').innerHTML=FAMS.map(f=>{const n=f.k==='all'?PATTERNS.length:PATTERNS.filter(p=>p.fam===f.k).length;
      return `<button type="button" class="chip caption-4" data-f="${f.k}" aria-pressed="${S.filter===f.k}">${f.l} ${n}</button>`}).join('');
  }
  let thumbObs;
  function renderThumbs(){
    const list=S.filter==='all'?PATTERNS:PATTERNS.filter(p=>p.fam===S.filter);
    const tr=$('#track');
    if(!list.length){tr.innerHTML='<p class="empty caption-5">Aucune alternance dans cette famille pour ce mur. Essayez une autre famille ou ajoutez des colonnes.</p>';return}
    tr.innerHTML=list.map(p=>`<button type="button" class="thumb" data-p="${p.id}" aria-pressed="${p.id===S.patId}" aria-label="Alternance ${p.id}"><span class="t"></span><span>${p.id}</span></button>`).join('');
    thumbObs&&thumbObs.disconnect();
    thumbObs=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const b=en.target;const p=PATTERNS.find(x=>x.id===b.dataset.p);
      b.querySelector('.t').innerHTML=renderWall(S,LAY,p,{flat:true});thumbObs.unobserve(b)}),{root:tr,rootMargin:'0px 200px'});
    tr.querySelectorAll('.thumb').forEach(b=>thumbObs.observe(b));
    const sel=tr.querySelector('[aria-pressed="true"]');if(sel)scrollRow(tr,sel);
  }
  $('#track').addEventListener('click',e=>{const b=e.target.closest('.thumb');if(!b)return;S.patId=b.dataset.p;S.overrides.clear();
    $('#track').querySelectorAll('.thumb').forEach(x=>x.setAttribute('aria-pressed',x===b));update(false,true)});
  $('#sh-prev').onclick=()=>$('#shapes').scrollBy({left:-$('#shapes').clientWidth*.8});
  $('#sh-next').onclick=()=>$('#shapes').scrollBy({left:$('#shapes').clientWidth*.8});
  $('#prev').onclick=()=>$('#track').scrollBy({left:-$('#track').clientWidth*.8});
  $('#next').onclick=()=>$('#track').scrollBy({left:$('#track').clientWidth*.8});

  $('#preview').addEventListener('click',e=>{const el=e.target.closest('[data-k]');if(!el||!S.withMirror)return;
    S.overrides.set(el.dataset.k,el.dataset.m!=='1');update(false,true)});
  $('#t-undo').onclick=()=>{S.overrides.clear();update(false,true)};
  $('#t-invert').onclick=()=>{const pat=currentPat();LAY.pieces.forEach(pc=>S.overrides.set(pc.c+','+pc.r,!isMirror(pc,pat,S.overrides)));update(false,true)};
  $('#t-random').onclick=()=>{const seed=Math.floor(Math.random()*1e6),d=.3+Math.random()*.25;
    S.overrides.clear();LAY.pieces.forEach(pc=>S.overrides.set(pc.c+','+pc.r,hash(pc.c,pc.r,seed)<d));update(false,true);toast('Tirage libre appliqué. Annulez les retouches pour revenir au motif.')};
  $('#t-svg').onclick=()=>{if(LAY.err.length)return;const svg=renderWall(S,LAY,currentPat(),{overrides:S.overrides,cm:true,flat:true});
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));a.download=`artdeco-${currentPat().id}-${S.W}x${S.H}.svg`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);toast('Plan SVG téléchargé, échelle 1:1 en centimètres.')};

  // Fiche technique d'installation (PDF) : croquis coté, implantation par colonne, débit et consignes
  $('#t-fiche').onclick=async()=>{if(LAY.err.length)return;const btn=$('#t-fiche');btn.disabled=true;
    try{const pat=currentPat(),c=counts();
      const pieces=LAY.pieces.map(pc=>({c:pc.c,r:pc.r,x:pc.x,y:pc.y,vis:pc.vis,cut:pc.cut,mir:S.withMirror&&isMirror(pc,pat,S.overrides)}));
      const debit=[...c.rows.entries()].map(([k,q])=>{const [len,m,cut]=k.split('|');return{len:+len,mir:!!+m,cut:!!+cut,q}}).sort((a,b)=>a.cut-b.cut||b.len-a.len||b.mir-a.mir);
      const mi=byId(MIRRORS,S.mirror);
      const {ficheTechnique}=await import('./fiche-technique.js');
      const out=await ficheTechnique({W:S.W,H:S.H,mx:LAY.mxEff,my:S.my,restY:LAY.restY,gx:LAY.gx,gy:S.gy,w:S.w,L:LAY.L,n:LAY.n,cols:LAY.cols,offset:S.offset||0,minCut:S.minCut,
        forme:byId(SHAPES,S.shape).name,rond:['pilule','ovale'].includes(S.shape),miroir:mi.name,miroirHex:mi.hex,teinte:tintName(),teinteHex:tintHex(S.wall),mur:byId(WALLS,S.wall).name,
        motif:pat.id||'—',retouche:S.overrides.size>0&&!pat.none,avecMiroir:!!S.withMirror,
        svg:renderWall(S,LAY,pat,{overrides:S.overrides,flat:true}),pieces,debit,nbMiroirs:c.m,fab:fab(),nbTeintes:c.t,coupesM:c.mc,coupesT:c.tc,apercu:!!window.__ficheApercu});
      if(out){window.__ficheData=out;return}
      toast('Fiche technique téléchargée.')}
    catch(e){console.error(e);toast("La fiche technique n'a pas pu être créée. Réessayez.")}
    finally{btn.disabled=LAY.err.length>0}};

  let LAY;
  // Pièces à fabriquer : deux morceaux coupés dont la somme tient dans une pièce entière viennent d'une seule pièce (aucune chute)
  // Chaque finition à part : une moitié miroir ne s'assemble qu'avec une moitié miroir, idem pour la teinte
  function fabGroupe(ps){const cuts=ps.filter(p=>p.cut).map(p=>p.vis).sort((a,b)=>b-a);let i=0,j=cuts.length-1,units=0,paires=0;
    while(i<=j){if(i<j&&cuts[i]+cuts[j]<=LAY.L+0.05){paires++;j--}units++;i++}
    return{n:ps.length-cuts.length+units,paires,poses:ps.length,coupes:cuts.length}}
  function fab(){const pat=PATTERNS.length?currentPat():null,estM=pc=>!!(S.withMirror&&pat&&isMirror(pc,pat,S.overrides)),mir=LAY.pieces.filter(estM),tei=LAY.pieces.filter(pc=>!estM(pc));
    const m=fabGroupe(mir),t=fabGroupe(tei);return{n:m.n+t.n,paires:m.paires+t.paires,poses:LAY.pieces.length,m,t}}
  const detailFab=g=>`${g.poses} posées${g.paires?` · ${g.paires} coupée${g.paires>1?'s':''} en deux`:''}${g.coupes-2*g.paires>0?` · ${g.coupes-2*g.paires} moitié${g.coupes-2*g.paires>1?'s':''} en trop`:''}`;
  function counts(){const pat=currentPat();const res={m:0,t:0,mc:0,tc:0,rows:new Map()};
    for(const pc of LAY.pieces){const mir=isMirror(pc,pat,S.overrides);
      if(mir){res.m++;if(pc.cut)res.mc++}else{res.t++;if(pc.cut)res.tc++}
      const len=pc.cut?Math.round(pc.vis*10)/10:LAY.L;const key=`${len}|${mir?1:0}|${pc.cut?1:0}`;res.rows.set(key,(res.rows.get(key)||0)+1)}
    return res}

  const AUTO_FIELDS=['mx','my','w','L','gx','gy','n','cols','minCut'];
  const TROIS=new Set(['module','geo','hexa','losange']); // formes posées à 8 pièces par colonne
  function applyAuto(){
    const w=Math.min(20,Math.max(8,Math.round(S.W/15)));      // largeur pièce d'après la largeur du mur
    const g=Math.max(2,Math.round(w*0.35));                    // espaces et marges proportionnels à la pièce
    const mod=S.shape==='module';                              // module : pièces 1:1,67, rangées alignées
    const n=S.userN||Math.max(1,Math.round((S.H-g)/((mod?1.67:4)*w+g)));  // pièces par colonne : choix client, sinon proportion pilule 1:4
    const NS=NEST[S.shape];
    if(mod||NS){                                               // module et formes imbriquées : largeur de pièce automatique, joints fins constants
      const ratio=NS?NS.ratio:1.67;
      const gm=Math.max(1.5,Math.round(w*0.16*10)/10);
      // Ces formes : toujours 8 pièces par colonne (sauf choix admin) ; la largeur de pièce découle de la hauteur du mur
      const fix3=TROIS.has(S.shape),n3=S.userN||(S.shape==='module'?6:8);
      const w3=S.shape==='hexa'||S.shape==='losange'?((S.H-2*gm)/n3-gm)/(S.shape==='losange'?.5:.75)/ratio:(S.H-2*gm-(n3-1)*gm)/n3/(S.shape==='geo'?1:ratio);
      const b=fix3?w3*(NS?NS.base:1):(NS?w*NS.base:w);
      const cols=S.userCols||Math.max(1,Math.round((S.W-gm)/(b+gm)));
      const wm=Math.floor((S.W-2*gm-(cols-1)*gm)/cols*10)/10;
      const nm=fix3?n3:(S.userN||Math.max(1,Math.round((S.H-2*gm)/(S.shape==='poisson'?(ratio-.5)*wm+.85*gm:ratio*wm+gm))));
      const Lm=Math.floor((S.H-2*gm-(nm-1)*gm)/nm);
      if(S.shape==='geo'){                                     // géométrique : pièces carrées, jamais déformées
        const n2=fix3?n3:(S.userN||Math.max(1,Math.floor((S.H-gm)/(wm+gm))));
        const sq=Math.min(wm,Math.floor((S.H-2*gm-(n2-1)*gm)/n2*10)/10);
        Object.assign(S,{w:sq,L:sq,gx:gm,gy:gm,mx:gm,my:gm,n:n2,cols,spread:'gap',auto:false,offset:0,minCut:Math.max(3,Math.round(sq/4))});
        return;
      }
      Object.assign(S,{w:wm,gx:gm,gy:gm,mx:gm,my:gm,n:nm,cols,spread:'gap',auto:true,offset:NS?NS.off:0,minCut:Math.max(3,Math.round(Lm/4))});
      return;
    }
    const L=Math.floor((S.H-2*g-(n-1)*g)/n);
    Object.assign(S,{w,gx:g,gy:g,mx:g,my:g,n,cols:S.userCols||0,spread:'gap',auto:true,offset:mod?0:50,minCut:Math.max(3,Math.round(L/4))});
  }
  function lockAuto(){
    const m=S.manual;
    AUTO_FIELDS.forEach(k=>{const el=$('#f-'+k);
      if(!m){el.readOnly=true;el.parentElement.classList.add('ro');el.parentElement.classList.remove('bad');
        el.value=k==='cols'?LAY.cols:k==='L'?LAY.L:k==='gx'?Math.round(LAY.gx*10)/10:k==='mx'?Math.round(LAY.mxEff*10)/10:S[k];}
    });
    if(m){['mx','my','w','gy','n','cols','minCut'].forEach(k=>{const el=$('#f-'+k);el.readOnly=false;el.parentElement.classList.remove('ro')})}
    $('#f-auto').disabled=!m;$('#f-spread').disabled=!m;$('#f-offset').disabled=!m;
    $('#f-auto').checked=S.auto;$('#f-offset').value=String(S.offset);$('#f-spread').value=S.spread;
  }
  function update(geomChanged,patOnly){
    if(!S.manual)applyAuto();
    LAY=layout(S);
    // champs calculés
    const inL=$('#in-L'),fL=$('#f-L');inL.classList.toggle('ro',S.auto);fL.readOnly=S.auto;if(S.auto)fL.value=LAY.L;
    const inGx=$('#in-gx'),fGx=$('#f-gx');const gxRO=S.spread==='gap'&&LAY.cols>1;inGx.classList.toggle('ro',gxRO);fGx.readOnly=gxRO;
    if(gxRO&&!LAY.err.length)fGx.value=Math.round(LAY.gx*10)/10;
    if(!(S.cols>0))$('#f-cols').placeholder=`auto (${LAY.cols})`;
    if(!S.manual)lockAuto();
    [['#c-cols',LAY.cols,S.userCols],['#c-n',LAY.n,S.userN]].forEach(([q,v,u])=>{const el=$(q);if(document.activeElement!==el)el.value=v;el.parentElement.classList.toggle('set',!!u)});
    $('#c-auto-wrap').hidden=!(S.userCols||S.userN);$('#geo-wrap').hidden=S.shape!=='geo';
    $('#calcL').innerHTML=LAY.err.length?'—':`<b>${fmt(LAY.L)} cm</b><br>reste ${fmt(Math.max(0,LAY.restY))} cm en haut et en bas`;
    const err=LAY.err;$('#errors').classList.toggle('show',err.length>0);$('#errors-txt').innerHTML=err.join('<br>');
    $('#open-quote').disabled=err.length>0;$('#t-svg').disabled=err.length>0;$('#t-fiche').disabled=err.length>0;
    $('#summary').textContent=err.length?'':`${LAY.cols} colonnes · ${fab().n} pièces à fabriquer · ${S.spread==='gap'?`espace de ${fmt(LAY.gx)} cm entre colonnes`:`marges de ${fmt(LAY.mxEff)} cm de chaque côté`}`;
    // alternances
    if(geomChanged||!PATTERNS.length){const sig=`${LAY.cols}|${LAY.rows}|${S.shape==='geo'}`;if(sig!==patSig){patSig=sig;PATTERNS=buildPatterns(LAY);S.overrides.clear()}
      if(!PATTERNS.find(p=>p.id===S.patId))S.patId=PATTERNS[0].id}
    const pat=currentPat();
    $('#code').textContent=pat.id+(S.overrides.size&&!pat.none?' · retouché':'');$('#notation').textContent=pat.note;
    const list=S.filter==='all'?PATTERNS:PATTERNS.filter(p=>p.fam===S.filter);const pos=list.findIndex(p=>p.id===pat.id);
    $('#alt-pos').textContent=`${pos>=0?pos+1:'–'} / ${list.length}`;
    $('#t-undo').disabled=!S.overrides.size;
    $('#dim-w').textContent=`${fmt(S.W)} cm`;$('#dim-h').textContent=`${fmt(S.H)} cm`;
    mark3D();
    $('#preview').innerHTML=err.length?'<p class="empty body-6">Corrigez les dimensions pour afficher l\'aperçu.</p>':renderWall(S,LAY,pat,{overrides:S.overrides,interactive:true,flat:true,wire:true});
    if(!patOnly){renderChips();renderThumbs()}
    // stats + débit
    if(!err.length)$('#summary').textContent=`${LAY.cols} colonnes · ${fab().n} pièces à fabriquer · ${S.spread==='gap'?`espace de ${fmt(LAY.gx)} cm entre colonnes`:`marges de ${fmt(LAY.mxEff)} cm de chaque côté`}`;
    const c=counts();const mN=byId(MIRRORS,S.mirror).name,tN=tintName();
    $('#stats').innerHTML=[['Colonnes',LAY.cols,''],['Pièces à fabriquer',fab().n,fab().paires?`dont ${fab().paires} coupées en deux · ${LAY.pieces.length} posées`:''],[mN,fab().m.n,detailFab(fab().m)],[tN,fab().t.n,detailFab(fab().t)],['Espace colonnes',fmt(LAY.gx)+' cm','']]
      .map(([l,v,s])=>`<div class="stat"><span class="caption-5 muted">${l}</span><b>${v}</b>${s?`<span class="caption-5 muted">${s}</span>`:''}</div>`).join('');
    const rows=[...c.rows.entries()].map(([k,q])=>{const [len,m,cut]=k.split('|');return {len:+len,m:+m,cut:+cut,q}}).sort((a,b)=>a.cut-b.cut||b.len-a.len||b.m-a.m);
    $('#debit').innerHTML=rows.length?rows.map(r=>`<tr><td class="n">${fmt(r.len)} cm</td><td>${r.m?mN:tN}</td><td class="n">${r.q}</td><td>${r.cut?'coupée':'entière'}</td></tr>`).join(''):'<tr><td colspan="4" class="muted">Aucune pièce pour ces dimensions.</td></tr>';
    renderQuick();
  }

  /* ============ Rendu 3D (three.js) ============ */
  const R3={ok:false,mode:'3d',yaw:0.42,pitch:0.08,dirty:true,raf:0,pieces:[]};
  function lin(hex){return new THREE.Color(hex).convertSRGBToLinear()}
  function shape3(sh,w,L,d=0){
    const S=new THREE.Shape(),r=w/2;
    if(sh==='geo'){const q=Math.min(w,L),ox=(w-q)/2,oy=(L-q)/2;geoPts(d,q).forEach(([a,b],i)=>i?S.lineTo(ox+a,L-oy-b):S.moveTo(ox+a,L-oy-b));return S}
    if(NEST[sh]){nestSeg(sh,w,L,d).forEach(([t,...a])=>{const q=a.map((v,i)=>i%2?L-v:v);t==='M'?S.moveTo(...q):t==='L'?S.lineTo(...q):S.quadraticCurveTo(...q)});return S}
    if(sh==='module'){const q=Math.min(w*.366,L/2);
      if(d){S.moveTo(0,L);S.lineTo(w-q,L);S.absarc(w-q,L-q,q,Math.PI/2,0,true);S.lineTo(w,0);S.lineTo(q,0);S.absarc(q,q,q,-Math.PI/2,-Math.PI,true);S.lineTo(0,L)}
      else{S.moveTo(q,L);S.lineTo(w,L);S.lineTo(w,q);S.absarc(w-q,q,q,0,-Math.PI/2,true);S.lineTo(0,0);S.lineTo(0,L-q);S.absarc(q,L-q,q,Math.PI,Math.PI/2,true)}
      return S}
    if(sh==='arche'){S.moveTo(0,0);S.lineTo(w,0);S.lineTo(w,L-r);S.absarc(r,L-r,r,0,Math.PI,false);S.lineTo(0,0)}
    else if(sh==='archeInv'){S.moveTo(0,L);S.lineTo(0,r);S.absarc(r,r,r,Math.PI,2*Math.PI,false);S.lineTo(w,L);S.lineTo(0,L)}
    else if(sh==='ovale'){S.absellipse(r,L/2,r,L/2,0,Math.PI*2,false,0)}
    else if(sh==='rect'){const k=Math.min(w*.18,4);S.moveTo(k,0);S.lineTo(w-k,0);S.quadraticCurveTo(w,0,w,k);S.lineTo(w,L-k);S.quadraticCurveTo(w,L,w-k,L);S.lineTo(k,L);S.quadraticCurveTo(0,L,0,L-k);S.lineTo(0,k);S.quadraticCurveTo(0,0,k,0)}
    else{S.moveTo(0,r);S.absarc(r,r,r,Math.PI,2*Math.PI,false);S.lineTo(w,L-r);S.absarc(r,L-r,r,0,Math.PI,false);S.lineTo(0,r)}
    return S;
  }
  function marbleTex(){
    const N=1024,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    g.fillStyle='#d8c4a5';g.fillRect(0,0,N,N);
    for(let i=0;i<2600;i++){g.fillStyle=`rgba(${rnd()<.5?'255,248,236':'160,128,92'},${rnd()*.05})`;g.beginPath();g.arc(rnd()*N,rnd()*N,rnd()*70+10,0,7);g.fill()}
    for(let i=0;i<18;i++){g.strokeStyle=`rgba(${rnd()<.6?'140,110,80':'252,246,236'},${.12+rnd()*.25})`;g.lineWidth=.4+rnd()*2.2;g.beginPath();let x=rnd()*N,y=rnd()*N;g.moveTo(x,y);for(let k=0;k<9;k++){x+=(rnd()-.3)*200;y+=(rnd()-.5)*150;g.lineTo(x,y)}g.stroke()}
    g.strokeStyle='rgba(120,96,70,.35)';g.lineWidth=2;g.strokeRect(1,1,N/2-2,N/2-2);g.strokeRect(N/2+1,1,N/2-2,N/2-2);g.strokeRect(1,N/2+1,N/2-2,N/2-2);g.strokeRect(N/2+1,N/2+1,N/2-2,N/2-2);
    const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return t;
  }
  function envTex(renderer){
    // Pièce virtuelle que reflètent les miroirs : salon clair et neutre, grande fenêtre, plafond lumineux.
    // Tons doux et peu saturés pour des reflets propres, sans taches sombres ni verdâtres.
    const es=new THREE.Scene(),B=(c)=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide});
    const room=new THREE.Mesh(new THREE.BoxGeometry(1200,500,1200),B(lin('#cfc5b6')));room.position.y=200;es.add(room);
    const add=(w,h,x,y,z,rx,ry,m)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(rx,ry,0);es.add(o)};
    add(1200,1200,0,-49,0,-Math.PI/2,0,B(lin('#9c8a70')));            // sol
    add(1200,1200,0,449,0,Math.PI/2,0,B(lin('#f6f1e9')));             // plafond
    add(1190,70,0,-14,594,0,Math.PI,B(lin('#a89a86')));               // plinthe en face
    add(1190,70,-594,-14,0,0,Math.PI/2,B(lin('#a89a86')));
    add(1190,70,594,-14,0,0,-Math.PI/2,B(lin('#a89a86')));
    add(420,300,-160,190,595,0,Math.PI,B(new THREE.Color(2.4,2.3,2.15)));   // grande fenêtre en face
    add(380,300,-595,190,80,0,Math.PI/2,B(new THREE.Color(1.6,1.52,1.4)));  // fenêtre latérale
    add(260,330,330,175,595,0,Math.PI,B(lin('#e4d9c8')));             // rideau clair
    const glow=B(new THREE.Color(6,5,3.8));
    for(let i=-2;i<=2;i++)add(26,26,i*220,447,140,Math.PI/2,0,glow);
    add(1100,8,0,440,590,0,Math.PI,B(new THREE.Color(3.5,3,2.2)));
    const pm=new THREE.PMREMGenerator(renderer);const t=pm.fromScene(es,0.04,1,3000).texture;pm.dispose();return t;
  }
  function init3D(){
    try{
      const el=$('#preview3d');
      const renderer=new THREE.WebGLRenderer({antialias:true});
      renderer.setPixelRatio(Math.min(devicePixelRatio,2));
      renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.localClippingEnabled=true;
      el.prepend(renderer.domElement);
      Object.assign(R3,{renderer,scene:new THREE.Scene(),camera:new THREE.PerspectiveCamera(32,1,1,6000),env:envTex(renderer),marble:marbleTex(),ray:new THREE.Raycaster(),ok:true});
      R3.scene.background=lin('#201913');
      const fit=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);R3.camera.aspect=w/h;R3.camera.updateProjectionMatrix();draw3()};
      new ResizeObserver(fit).observe(el);fit();
      // Rotation à la souris / au doigt, clic = basculer une pièce
      el.addEventListener('pointerdown',e=>{R3.drag={x:e.clientX,y:e.clientY,yaw:R3.yaw,pitch:R3.pitch,moved:false};el.setPointerCapture(e.pointerId)});
      el.addEventListener('pointermove',e=>{const d=R3.drag;if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(Math.abs(dx)+Math.abs(dy)>4)d.moved=true;
        R3.yaw=Math.max(-.85,Math.min(.85,d.yaw-dx*.005));R3.pitch=Math.max(-.04,Math.min(.4,d.pitch+dy*.003));draw3()});
      el.addEventListener('pointerup',e=>{const d=R3.drag;R3.drag=null;if(!d||d.moved)return;
        const r=el.getBoundingClientRect();R3.ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:-(e.clientY-r.top)/r.height*2+1},R3.camera);
        const hit=R3.ray.intersectObjects(R3.pieces)[0];if(!hit||!S.withMirror)return;const u=hit.object.userData;S.overrides.set(u.k,!u.m);update(false,true)});
      $('#view-tabs').hidden=false;
      $('#view-tabs').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;setView(b.dataset.v)});
      setView('3d');
      return true;
    }catch(err){console.warn('Rendu 3D indisponible',err);R3.ok=false;return false}
  }
  function setView(v){R3.mode=v;document.querySelectorAll('#view-tabs [data-v]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
    document.querySelector('.preview-box').classList.toggle('is3d',v==='3d');if(v==='3d'){R3.dirty=true;build3D()}}
  function mark3D(){R3.dirty=true;if(R3.ok&&R3.mode==='3d')build3D()}
  function cam3(){
    const c=R3.camera,t=new THREE.Vector3(S.W/2,S.H*.47,0),f=Math.tan(c.fov*Math.PI/360);
    const d=Math.max((S.H*.56)/f,(S.W*.58+20)/(f*c.aspect));
    c.position.set(t.x+Math.sin(R3.yaw)*d,Math.max(40,t.y+Math.sin(R3.pitch)*d-S.H*.05),Math.cos(R3.yaw)*d);c.lookAt(t);
  }
  function draw3(){if(!R3.ok||R3.raf)return;R3.raf=requestAnimationFrame(()=>{R3.raf=0;cam3();R3.renderer.render(R3.scene,R3.camera)})}
  function build3D(){
    if(!R3.ok||!R3.dirty)return;R3.dirty=false;
    const sc=R3.scene;
    if(R3.group){sc.remove(R3.group);R3.group.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(x=>x.dispose())})}
    const g=new THREE.Group();R3.group=g;sc.add(g);R3.pieces=[];
    const W=S.W,H=S.H,X=W+2400,wl=byId(WALLS,S.wall),m=byId(MIRRORS,S.mirror),dark=lum(wl.hex)<.5;
    const std=o=>new THREE.MeshStandardMaterial(o);
    // Mur, plafond, sol
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(X,H),std({color:lin(wl.hex),roughness:.93}));wall.position.set(W/2,H/2,-.2);wall.receiveShadow=true;g.add(wall);
    const ceil=new THREE.Mesh(new THREE.PlaneGeometry(X,1600),std({color:lin('#f3ece1'),roughness:.9,emissive:lin('#cfc3b2'),emissiveIntensity:.55}));ceil.rotation.x=Math.PI/2;ceil.position.set(W/2,H,800);g.add(ceil);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(X,1600),std({map:R3.marble,roughness:.16,envMap:R3.env,envMapIntensity:.9}));
    R3.marble.repeat.set(X/120,1600/120);floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,800);floor.receiveShadow=true;g.add(floor);
    const strip=new THREE.Mesh(new THREE.BoxGeometry(W,1.2,1.2),new THREE.MeshBasicMaterial({color:new THREE.Color(3.2,2.6,1.8)}));strip.position.set(W/2,H-.8,2);g.add(strip);
    // Lumières : gorge lumineuse au plafond qui rase le mur, appoint doux de face
    g.add(new THREE.HemisphereLight(lin('#fff0dc'),lin('#6b5642'),dark?.5:.38));
    // Lumière principale de fenêtre (haut gauche) : ombre douce décalée sous chaque pièce pour lire le relief
    const key=new THREE.DirectionalLight(lin('#fff4e6'),dark?.5:.42);key.position.set(W/2-H*.55,H*1.35,H*.9);key.target.position.set(W/2,H/2,0);
    key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0008;key.shadow.normalBias=.4;
    const sc2=key.shadow.camera,ext=Math.max(W,H)*.75+40;sc2.left=-ext;sc2.right=ext;sc2.top=ext;sc2.bottom=-ext;sc2.near=1;sc2.far=H*4+400;g.add(key,key.target);
    const fill=new THREE.DirectionalLight(lin('#f1ece6'),.16);fill.position.set(W/2+300,H*.5,700);fill.target.position.set(W/2,H/2,0);g.add(fill,fill.target);
    const n=Math.max(2,Math.round(W/85));
    for(let i=0;i<n;i++){const x=W*(i+.5)/n,sp=new THREE.SpotLight(lin('#ffd09a'),dark?1.5:1.1,0,.75,.85,1);
      sp.position.set(x,H-2,16);sp.target.position.set(x,H*.05,0);sp.castShadow=true;sp.shadow.mapSize.set(1024,1024);sp.shadow.bias=-.0015;sp.shadow.normalBias=.6;sp.shadow.camera.near=5;sp.shadow.camera.far=H*2+200;g.add(sp,sp.target)}
    if(!LAY.err.length){
      const clip=[new THREE.Plane(new THREE.Vector3(0,1,0),-S.my),new THREE.Plane(new THREE.Vector3(0,-1,0),H-S.my),new THREE.Plane(new THREE.Vector3(1,0,0),HEXLOS.has(S.shape)?-LAY.mxEff:0),new THREE.Plane(new THREE.Vector3(-1,0,0),HEXLOS.has(S.shape)?W-LAY.mxEff:W)];
      const tintM=std({color:lin(tintHex(S.wall)),roughness:.5,envMap:R3.env,envMapIntensity:.45,clippingPlanes:clip,clipShadows:true,side:THREE.DoubleSide});
      // Miroir : face polie + tranche métallique satinée plus sombre, comme un vrai miroir biseauté
      const mirFace=std({color:lin(mix(m.hex,m.hi,.35)),metalness:1,roughness:.06,envMap:R3.env,envMapIntensity:1.15,clippingPlanes:clip,clipShadows:true});
      const mirEdge=std({color:lin(mix(m.hex,'#000000',.35)),metalness:.9,roughness:.32,envMap:R3.env,envMapIntensity:.8,clippingPlanes:clip,clipShadows:true});
      const mirM=[mirFace,mirEdge];
      const bev=Math.min(.6,S.w*.04),GT=[],GM=[];
      for(const d of (S.shape==='geo'?GEO:S.shape==='module'||S.shape==='epi'?[0,1]:[0])){const sh=shape3(S.shape,S.w,LAY.L,d);
        GT[d]=new THREE.ExtrudeGeometry(sh,{depth:Math.max(1.6,S.w*.13),bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelOffset:-bev,bevelSegments:4,curveSegments:28});
        GM[d]=new THREE.ExtrudeGeometry(sh,{depth:.7,bevelEnabled:true,bevelThickness:.25,bevelSize:.3,bevelOffset:-.3,bevelSegments:3,curveSegments:28});
        GT[d].userData.shared=GM[d].userData.shared=true}
      const pat=currentPat();
      for(const pc of LAY.pieces){const mir=isMirror(pc,pat,S.overrides);
        const d=variant(pc),me=new THREE.Mesh(mir?GM[d]:GT[d],mir?mirM:tintM);me.position.set(pc.x,H-(pc.y+LAY.L),mir?.1:0);
        me.castShadow=true;me.receiveShadow=!mir;me.userData={k:pc.c+','+pc.r,m:mir};g.add(me);R3.pieces.push(me)}
    }
    draw3();
  }

  /* ============ Devis WhatsApp ============ */
  function buildMessage(name,city,note,contact){
    const pat=currentPat(),c=counts();const mN=byId(MIRRORS,S.mirror).name,tN=tintName();
    const rows=[...c.rows.entries()].map(([k,q])=>{const [len,m,cut]=k.split('|');return `• ${fmt(+len)} cm · ${+m?mN:tN} · ${q} ${+cut?'coupées':'entières'}`});
    return [
  `Bonjour Be Interior, je souhaite un devis pour un habillage mural.${AR?' (client en darija)':''}`,``,
  (pat.none?`*Motif* : sans miroir, 100 % pièces teinte`:`*Motif* : ${pat.id} (${pat.note})${S.overrides.size?`, ${S.overrides.size} retouches`:''}`),
  ((isAdmin()||S.custom)?`*Mur* : ${fmt(S.W)} × ${fmt(S.H)} cm, couleur ${byId(WALLS,S.wall).name.toLowerCase()}, ${byId(WALLS,S.wall).code} (pièces teinte assorties)`:`*Mur* : ${fmt(S.W)} × ${fmt(S.H)} cm`),
  `*Forme* : ${byId(SHAPES,S.shape).name}`,``,
  `*Détails techniques (atelier)*`,
  `• Largeur pièce : ${fmt(NEST[S.shape]?nestDims(S.shape,S.w,LAY.L).w:S.w)} cm`,
  `• Longueur pièce : ${fmt(NEST[S.shape]?nestDims(S.shape,S.w,LAY.L).L:LAY.L)} cm`,
  `• Espace entre colonnes : ${fmt(LAY.gx)} cm`,
  `• Espace entre pièces : ${fmt(S.gy)} cm`,
  `• Marge gauche / droite : ${fmt(LAY.mxEff)} cm`,
  `• Marge haut / bas : ${fmt(S.my)} cm`,
  `• Pièces par colonne : ${LAY.n}`,
  `• Nombre de colonnes : ${LAY.cols}`,
  `• Coupe minimale : ${fmt(S.minCut)} cm`,
  `• Décalage entre colonnes : ${S.offset?S.offset+' %':'aucun'}`,
  `• Total : ${fab().n} pièces à fabriquer${fab().paires?` (dont ${fab().paires} coupées en deux, ${LAY.pieces.length} morceaux posés)`:''}`,
  ...(S.withMirror?[`• Miroir : ${fab().m.n} pièces (${detailFab(fab().m)})`]:[]),`• Teinte : ${fab().t.n} pièces (${detailFab(fab().t)})`,``,
  ((isAdmin()||S.custom)?`*Finitions* : ${S.withMirror?mN+', ':''}${tN}`:`*Couleurs* : à choisir avec l'atelier (mur et miroir)`),``,
  `*Nom* : ${name}`,`*Ville* : ${city}`,...(contact?[`*Contact* : ${contact}`]:[]),...(note?[`*Précisions* : ${note}`]:[])
    ].join('\n');
  }
  const dlg=$('#quote');let simTimers=[];
  // Enregistre la demande dans l'espace admin (Supabase), même si le client n'envoie jamais le message WhatsApp
  let lastSaved='';
  // Anti-robot Cloudflare Turnstile (invisible pour la plupart des visiteurs)
  const TURNSTILE_KEY=process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY||'';
  let tsWidget=null;
  function tsInit(){if(!TURNSTILE_KEY||tsWidget!==null||!window.turnstile)return;
    tsWidget=window.turnstile.render('#q-turnstile',{sitekey:TURNSTILE_KEY,size:'flexible',appearance:'interaction-only',language:AR?'ar':'fr'})}
  async function tsToken(){if(!TURNSTILE_KEY)return '';
    for(let i=0;i<60;i++){tsInit();const t=tsWidget!==null?window.turnstile.getResponse(tsWidget):'';if(t)return t;await new Promise(r=>setTimeout(r,250))}
    return ''}
  // Composition enregistrée avec la demande : sert au devis et à la rouvrir dans le simulateur de l'atelier
  function configDemande(){const c=counts();return{langue:AR?'darija':'fr',W:S.W,H:S.H,forme:S.shape,miroir:S.withMirror?S.mirror:null,mur:S.wall,pieces:fab().n,posees:LAY.pieces.length,coupeesEnDeux:fab().paires,
      // détail pour l'estimation du devis dans l'espace atelier
      choixClient:!!S.custom,cols:LAY.cols,largeurPiece:S.w,longueurPiece:LAY.L,miroirs:fab().m.n,teintes:fab().t.n,miroirsPoses:c.m,teintesPosees:c.t,miroirsCoupes:c.mc,teintesCoupees:c.tc,
      debit:[...c.rows.entries()].map(([k,q])=>{const [len,m,cut]=k.split('|');return{long:+len,miroir:!!+m,coupe:!!+cut,qte:q}})}}
  async function saveQuote(d,opts={}){
    const st=$('#q-saved-txt');
    if(d.message===lastSaved){st.textContent=tr("Votre demande est bien enregistrée. L'atelier vous recontacte. Vous pouvez aussi l'envoyer sur WhatsApp.",'الطلب ديالك تسجل. الورشة غادي تتصل بيك، وتقدر حتى تصيفطو على واتساب.');return}
    st.textContent=tr('Enregistrement de votre demande…','كنسجلو الطلب ديالك…');
    const svg=renderWall(S,LAY,currentPat(),{overrides:S.overrides,flat:true});
    const captcha=opts.token||await tsToken();
    const body={...d,captcha,hp:$('#q-hp').value,motif:currentPat().id,config:configDemande(),apercu:svg.length<200000?svg:null};
    try{
      // Envoi au serveur Node.js du site (app/api/devis), qui vérifie puis enregistre dans Supabase
      // keepalive : l'envoi continue même si le visiteur part aussitôt vers WhatsApp (limite 64 Ko, l'aperçu est retiré s'il est trop lourd)
      let json=JSON.stringify(body);if(opts.keepalive&&json.length>60000){body.apercu=null;json=JSON.stringify(body)}
      const r=await fetch('/api/devis',{method:'POST',headers:{'Content-Type':'application/json'},body:json,keepalive:!!opts.keepalive});
      if(!r.ok)throw new Error(r.status);
      lastSaved=d.message;st.textContent=tr("Votre demande est bien enregistrée. L'atelier vous recontacte. Vous pouvez aussi l'envoyer sur WhatsApp.",'الطلب ديالك تسجل. الورشة غادي تتصل بيك، وتقدر حتى تصيفطو على واتساب.');
    }catch(e){st.textContent=tr("La demande n'a pas pu être enregistrée. Envoyez la sur WhatsApp ou réessayez dans un instant.",'ما قدرناش نسجلو الطلب. صيفطو على واتساب ولا عاود من بعد شوية.')}
    finally{if(tsWidget!==null)window.turnstile.reset(tsWidget)} // un jeton anti-robot ne sert qu'une fois
  }
  $('#open-quote').onclick=()=>{if(LAY.err.length)return;
    $('#q-mini').innerHTML=renderWall(S,LAY,currentPat(),{overrides:S.overrides,flat:true});
    $('#q-code').textContent=currentPat().id+(S.overrides.size&&S.withMirror?' · retouché':'');
    $('#q-sum').textContent=tr(`Mur ${fmt(S.W)} × ${fmt(S.H)} cm · ${fab().n} pièces · `,`الحيط ${fmt(S.W)} × ${fmt(S.H)} سم · ${fab().n} قطعة · `)+((isAdmin()||S.custom)?`${S.withMirror?byId(MIRRORS,S.mirror).name+' et ':''}${tintName().toLowerCase()}`:tr('couleurs à choisir avec l\'atelier','الألوان كنختاروهم مع الورشة'));
    $('#step-form').hidden=false;$('#step-chat').hidden=true;dlg.showModal();tsInit();setTimeout(()=>$('#q-name').focus(),50)};
  dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))closeDlg()});
  dlg.addEventListener('close',()=>simTimers.forEach(clearTimeout));
  function closeDlg(){simTimers.forEach(clearTimeout);dlg.close()}
  ['name','city','contact'].forEach(k=>$('#q-'+k).addEventListener('input',()=>$('#fld-'+k).classList.remove('invalid')));
  $('#q-form').addEventListener('submit',e=>{e.preventDefault();
    const name=$('#q-name').value.trim(),city=$('#q-city').value.trim(),note=$('#q-note').value.trim(),contact=$('#q-contact').value.trim();
    const okC=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)||contact.replace(/\D/g,'').length>=8;
    $('#fld-name').classList.toggle('invalid',name.length<2);$('#fld-city').classList.toggle('invalid',city.length<2);$('#fld-contact').classList.toggle('invalid',!okC);
    if(name.length<2){$('#q-name').focus();return}if(city.length<2){$('#q-city').focus();return}if(!okC){$('#q-contact').focus();return}
    // Le détail complet (motif, pièces, réglages atelier) part dans l'espace admin ;
    // le client n'envoie sur WhatsApp qu'un récapitulatif court : largeur et hauteur du mur.
    const full=buildMessage(name,city,note,contact);
    // Choix facultatifs du client (couleur, miroir, forme, motif), ajoutés seulement s'il les a réglés
    const shapeNm=AR?(SHAPE_AR[S.shape]||byId(SHAPES,S.shape).name):byId(SHAPES,S.shape).name;
    const choix=!S.custom?[]:AR?[`*لون الحيط* : ${byId(WALLS,S.wall).name}`,`*المراية* : ${S.withMirror?mirName(S.mirror):'بلا مراية'}`,`*شكل القطع* : ${shapeNm}`,...(S.withMirror?[`*التصميم* : ${currentPat().id}`]:[]),``]
      :[`*Couleur du mur* : ${byId(WALLS,S.wall).name}`,`*Miroir* : ${S.withMirror?byId(MIRRORS,S.mirror).name.toLowerCase():'sans miroir'}`,`*Forme* : ${shapeNm}`,...(S.withMirror?[`*Motif* : ${currentPat().id}`]:[]),``];
    const msg=isAdmin()?full:AR?[
      `السلام Be Interior، بغيت عرض الثمن ديال تلبيس الحيط.`,``,
      `*عرض الحيط* : ${fmt(S.W)} سم`,`*علو الحيط* : ${fmt(S.H)} سم`,``,...choix,
      `*الاسم* : ${name}`,`*المدينة* : ${city}`,...(note?[`*ملاحظات* : ${note}`]:[])].join('\n'):[
      `Bonjour Be Interior, je souhaite un devis pour un habillage mural.`,``,
      `*Largeur du mur* : ${fmt(S.W)} cm`,`*Hauteur du mur* : ${fmt(S.H)} cm`,``,...choix,
      `*Nom* : ${name}`,`*Ville* : ${city}`,...(note?[`*Précisions* : ${note}`]:[])].join('\n');
    // Envoi direct : la demande part dans l'espace admin et WhatsApp s'ouvre aussitôt, sans étape d'aperçu
    const token=tsWidget!==null?window.turnstile.getResponse(tsWidget):'';
    const data={nom:name,ville:city,contact,note:note||null,message:full};
    if(token||!TURNSTILE_KEY)saveQuote(data,{token,keepalive:true});else saveQuote(data);
    const url=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
    const w=window.open(url,'_blank');if(w)w.opener=null;else location.href=url;
    closeDlg();
    toast(tr('Demande envoyée à l’atelier. Finalisez l’envoi dans WhatsApp.','الطلب وصل للورشة. كمل الإرسال فواتساب.'));
  });
  $('#q-back').onclick=()=>{simTimers.forEach(clearTimeout);$('#step-chat').hidden=true;$('#step-form').hidden=false};
  function simulate(msg,first){
    simTimers.forEach(clearTimeout);simTimers=[];
    $('#step-form').hidden=true;$('#step-chat').hidden=false;
    const me=$('#b-me'),them=$('#b-them'),typ=$('#typing'),ticks=$('#b-ticks'),st=$('#chat-status');
    [me,them].forEach(b=>b.classList.remove('in'));typ.classList.remove('show');ticks.className='ph ph-check';them.style.display='none';
    const now=new Date(),hh=now.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
    // Aperçu client : le bloc technique destiné à l'atelier est retiré de l'affichage
    const shown=msg.replace(/\*Détails techniques \(atelier\)\*\n(?:• .*\n)+\n?/,'');
    $('#b-me-txt').innerHTML=shown.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*([^*]+)\*/g,'<b>$1</b>');
    $('#b-time').textContent=hh;$('#b-time2').textContent=hh;st.textContent=tr('compte professionnel','حساب مهني');
    const T=(f,ms)=>simTimers.push(setTimeout(f,ms));
    T(()=>me.classList.add('in'),120);
    T(()=>{ticks.className='ph ph-checks'},900);
    T(()=>{ticks.className='ph ph-checks read';st.textContent=tr('en ligne','متصل')},1700);
    T(()=>{typ.classList.add('show');st.textContent=tr("en train d'écrire…",'كيكتب…');scrollChat()},2300);
    T(()=>{typ.classList.remove('show');st.textContent=tr('en ligne','متصل');them.style.display='';
      $('#b-them-txt').textContent=AR?`السلام ${first}، شكرا على الطلب ديالك. غادي نشوفو القياسات ونرجعو ليك هنا بالثمن.`:`Bonjour ${first}, merci pour votre composition ${S.withMirror?currentPat().id:'sans miroir'}. Nous étudions les mesures et revenons vers vous ici avec votre devis.`;
      requestAnimationFrame(()=>them.classList.add('in'));scrollChat()},4200);
  }
  function scrollChat(){const b=$('#chat-body');b.scrollTo({top:b.scrollHeight,behavior:'smooth'})}

  /* ============ Hero + inspirations ============ */
  function demo(over,patIdx=0,patFam){const s={...S,overrides:new Map(),...over};const lay=layout(s);const pats=buildPatterns(lay,3,s.shape);
    const pool=patFam?pats.filter(p=>p.fam===patFam):pats;return {s,lay,pat:pool[patIdx%pool.length]}}
  (function insp(){if($('#insp-grid').dataset.insta)return; // posts Instagram déjà affichés par le serveur
    const cfg=[
    [{mirror:'simple',wall:'lin',shape:'rect',offset:0},'/inspirations/insp-20.jpg',tr('Entrée · miroir rétroéclairé et noyer','مدخل · مراية بالضو من اللور وخشب الجوز')],
    [{mirror:'simple',wall:'ivoire',shape:'arche',offset:50},'/inspirations/insp-21.jpg',tr('Salon · arches ton sur ton et lattes sauge','صالون · أقواس بنفس اللون وألواح خضراء فاتحة')],
    [{mirror:'simple',wall:'blanc',shape:'pilule',offset:50},'/inspirations/insp-22.jpg',tr('Salle à manger · pilules en relief sur blanc','بيت الماكلة · قطع بارزة على الأبيض')],
    [{mirror:'bronze',wall:'grege',shape:'rect',offset:50},'/inspirations/insp-23.jpg',tr('Salon · carreaux arrondis grège','صالون · مربعات مدورة بلون رمادي فاتح')]];
    $('#insp-grid').innerHTML=cfg.map(([o,src,cap],k)=>`<button type="button" class="insp-card reveal" data-k="${k}" aria-label="${tr('Charger l\'inspiration '+cap+' dans le configurateur','ستعمل هاد الفكرة: '+cap)}"><div class="im"><img src="${src}" alt="${cap}" loading="lazy" decoding="async"></div></button>`).join('');
    $('#insp-grid').addEventListener('click',e=>{const b=e.target.closest('.insp-card');if(!b)return;const [o]=cfg[+b.dataset.k];
      ['mirror','wall','shape','offset'].forEach(k=>S[k]=o[k]);
      syncUI();update(true);document.getElementById(document.body.classList.contains('admin')?'configurateur':'simulateur').scrollIntoView({block:'center'});toast(isAdmin()?'Finitions et forme appliquées à vos dimensions.':tr('Style appliqué à l\'aperçu. Les couleurs se confirment avec l\'atelier.','تطبق الستيل على المعاينة. الألوان كنأكدوهم مع الورشة.'))});
  })();
  function syncUI(){
    document.querySelectorAll('[data-shape]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.shape===S.shape));
    [['#sw-mirror','mirror',MIRRORS,'#lbl-mirror'],['#sw-wall','wall',WALLS,'#lbl-wall']].forEach(([el,k,arr,l])=>{
      $(el).querySelectorAll('.sw').forEach(x=>x.setAttribute('aria-pressed',x.dataset.id===S[k]));$(l).textContent=lab(byId(arr,S[k]))});
    $('#f-offset').value=String(S.offset);
  }
  $('#f-offset').value=String(S.offset);
  update(true);
  init3D();

  /* ============ Menu ============ */
  const mb=$('.menu-btn'),menu=$('#menu');
  function setMenu(open){mb.setAttribute('aria-expanded',open);mb.setAttribute('aria-label',open?tr('Fermer le menu','سد القائمة'):tr('Ouvrir le menu','حل القائمة'));menu.classList.toggle('open',open);menu.setAttribute('aria-hidden',!open);
    menu.querySelectorAll('a').forEach((a,i)=>{a.style.transitionDelay=open?Math.min(i*60,400)+'ms':'0ms';a.tabIndex=open?0:-1});document.body.style.overflow=open?'hidden':''}
  setMenu(false);
  mb.onclick=()=>setMenu(mb.getAttribute('aria-expanded')!=='true');
  menu.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open'))setMenu(false)});

  /* ============ Reveals ============ */
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ro=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');ro.unobserve(en.target)}}),{rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.reveal').forEach(el=>reduce?el.classList.add('in'):ro.observe(el));
  /* Espace admin : seulement sur la page /atelier/simulateur (protégée par la connexion 2FA) */
  if(document.getElementById('atelier-sim')){document.body.classList.add('admin','atelier-sim');window.dispatchEvent(new Event('resize'))}
  /* ============ Ajuster la composition d'un client (/atelier/simulateur?demande=…) ============ */
  // Remet le simulateur dans l'état d'une demande. Les valeurs viennent du formulaire public : tout est vérifié.
  function restaurer(cfg,motif){
    const e=cfg.etat&&typeof cfg.etat==='object'?cfg.etat:{};
    const dans=(arr,id,def)=>arr.some(o=>o.id===id)?id:def,nb=(v,a,b,def)=>typeof v==='number'&&v>=a&&v<=b?v:def;
    Object.assign(S,{W:nb(cfg.W,20,2000,262),H:nb(cfg.H,20,2000,372),shape:dans(SHAPES,cfg.forme,'pilule'),wall:dans(WALLS,cfg.mur,'blanc'),withMirror:!!cfg.miroir,mirror:dans(MIRRORS,cfg.miroir,'bronze'),
      manual:!!e.manuel,userCols:nb(e.userCols,0,60,0),userN:nb(e.userN,0,60,0),geoSeed:e.geoSeed===2?2:1,filter:'all',patId:typeof motif==='string'?motif:null,custom:!!cfg.choixClient});
    if(S.manual){const r=e.reglages||{};['mx','my','w','L','gx','gy','n','cols','minCut'].forEach(k=>{S[k]=nb(r[k],0,2000,S[k])});S.auto=r.auto!==false;S.spread=r.spread==='margin'?'margin':'gap';S.offset=nb(r.offset,0,100,0)}
    S.overrides.clear();PATTERNS=[];patSig='';
    const champs=()=>{NUM.forEach(k=>{$('#f-'+k).value=S[k]||(k==='cols'?'':0)});$('#f-auto').checked=S.auto;$('#f-spread').value=S.spread;$('#f-manual').checked=S.manual;$('#f-mirror').checked=S.withMirror;document.body.classList.toggle('no-mirror',!S.withMirror);syncUI()};
    champs();if(S.manual)lockAuto();update(true);
    // Demande du site : si le client avait un autre nombre de colonnes, on le reprend
    if(!cfg.etat&&!S.manual&&nb(cfg.cols,1,60,0)&&LAY.cols!==cfg.cols){S.userCols=cfg.cols;update(true)}
    if(Array.isArray(e.retouches))for(const x of e.retouches)if(Array.isArray(x)&&/^-?\d+,-?\d+$/.test(x[0]))S.overrides.set(x[0],!!x[1]);
    champs();update(false);
  }
  const etatActuel=()=>({manuel:S.manual,userCols:S.userCols,userN:S.userN,geoSeed:S.geoSeed||1,
    ...(S.manual?{reglages:{mx:S.mx,my:S.my,w:S.w,L:S.L,gx:S.gx,gy:S.gy,n:S.n,cols:S.cols,minCut:S.minCut,auto:S.auto,spread:S.spread,offset:S.offset}}:{}),
    retouches:[...S.overrides].map(([k,v])=>[k,v?1:0])});
  (function ajusterDemande(){
    const bar=$('#dm-bar');if(!bar)return;
    let d;try{d=JSON.parse(bar.dataset.demande)}catch{return}
    const cfg=d.config&&typeof d.config==='object'?d.config:{},btn=$('#dm-save'),info=$('#dm-info'),retour=$('#dm-client');
    const origine=cfg.origine||{config:Object.fromEntries(Object.entries(cfg).filter(([k])=>!['etat','origine','modifie'].includes(k))),motif:d.motif};
    const cle=()=>JSON.stringify([S.W,S.H,S.shape,S.wall,S.withMirror&&S.mirror,currentPat().id,etatActuel()]);
    restaurer(cfg,d.motif);
    // Une ancienne demande peut avoir été dessinée avec une version précédente du modèle : on prévient au lieu de le cacher
    if(cfg.pieces&&(fab().n!==cfg.pieces||(cfg.miroirs!==undefined&&fab().m.n!==cfg.miroirs)))
      info.textContent=`Attention : le client avait ${cfg.pieces} pièces${cfg.miroirs!==undefined?` dont ${cfg.miroirs} miroirs`:''}, le simulateur en calcule ${fab().n} dont ${fab().m.n} miroirs. Vérifiez avant d'enregistrer.`;
    let depart=cle(),parti=false;
    addEventListener('beforeunload',ev=>{if(!parti&&cle()!==depart)ev.preventDefault()});
    if(retour)retour.onclick=()=>{restaurer(origine.config||{},origine.motif);toast('Composition du client rétablie. Enregistrez pour la garder.')};
    btn.onclick=async()=>{
      if(LAY.err.length)return toast('Corrigez les dimensions avant d’enregistrer.');
      btn.disabled=true;
      try{
        const svg=renderWall(S,LAY,currentPat(),{overrides:S.overrides,flat:true});
        const config={...configDemande(),langue:cfg.langue||'fr',etat:etatActuel(),origine,modifie:new Date().toISOString()};
        const r=await fetch(`/api/devis/${d.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({composition:{config,motif:currentPat().id,apercu:svg.length<200000?svg:null}})});
        if(r.status===401){toast('Session expirée. Reconnectez-vous dans un autre onglet, puis réessayez.');return}
        if(!r.ok)throw new Error(r.status);
        parti=true;location.href=`/atelier?d=${d.id}`;
      }catch(err){console.error(err);toast('Enregistrement impossible. Réessayez.')}
      finally{btn.disabled=false}
    };
  })();
  // Le formulaire de réglages ne doit jamais recharger la page
  $('#cfg').addEventListener('submit', e => e.preventDefault());
}
