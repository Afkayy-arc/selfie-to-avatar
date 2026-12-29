// Turns MediaPipe's 478 face points into the closest option per group.
// ponytail: hand-set cut-offs, not calibrated. Tune on a varied set of real selfies (with consent) before relying on them.
export const GROUPS={
 hair:{title:'Hair',options:['Bald','Buzz cut','Short','Swept','Curly','Bob','Long']},
 beard:{title:'Beard',options:['None','Stubble','Moustache','Goatee','Full']},
 eyes:{title:'Eye shape',options:['As the face','Almond','Round','Hooded','Single lid','Soft corners','Deep set']},
 face:{title:'Face shape',options:['As the face','Oval','Round','Square','Long','Heart']},
 brows:{title:'Brows',options:['Straight','Soft arch','High arch']},
 nose:{title:'Nose width',options:['Narrow','Medium','Wide']},
 mouth:{title:'Lips',options:['Thin','Medium','Full']},
 glasses:{title:'Glasses',options:['None','Round','Square']},
 cover:{title:'Head covering',options:['None','Headscarf','Cap']},
 top:{title:'Clothes',options:['T-shirt','Shirt','Blazer']}}
export const SKIN=[['Porcelain','#f6d9c6'],['Fair','#eec3a4'],['Beige','#dfa983'],['Tan','#c98e66'],['Olive brown','#ad7650'],['Brown','#8a5a3b'],['Deep brown','#65402b'],['Ebony','#472c20']]
export const HAIR=[['Black','#1f1a19'],['Dark brown','#38271f'],['Brown','#5c3d2a'],['Light brown','#85603f'],['Blonde','#c69f62'],['Red','#96492a'],['Grey','#8d8d8f'],['White','#dcdad6']]
export const EYE_COLOURS=[['Dark brown','#3c2417'],['Brown','#5e3823'],['Hazel','#7b6131'],['Amber','#94682a'],['Grey green','#64685a'],['Green','#5d7d52'],['Blue','#5a86aa'],['Light blue','#86a7b8'],['Grey','#7c848b']]
const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4
function lab([r,g,b]){r=lin(r);g=lin(g);b=lin(b);const f=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,X=f((.4124*r+.3576*g+.1805*b)/.9505),Y=f(.2126*r+.7152*g+.0722*b),Z=f((.0193*r+.1192*g+.9505*b)/1.089);return[116*Y-16,500*(X-Y),200*(Y-Z)]}
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),med=a=>a.sort((p,q)=>p-q)[a.length>>1]
const nearest=(list,c)=>{const a=lab(c);return list.map(([n,h])=>[n,Math.hypot(...lab(rgb(h)).map((v,i)=>v-a[i]))]).sort((p,q)=>p[1]-q[1])[0][0]}
export const nearestEye=c=>nearest(EYE_COLOURS,c),nearestHair=c=>nearest(HAIR,c),nearestSkin=c=>nearest(SKIN,c)
// hair = {data,w,h}: 1 where the segmenter saw hair
export function match(p,shapes,img,hair){
 const W=img.width,H=img.height,P=i=>[p[i].x*W,p[i].y*H,p[i].z*W],D=(a,b)=>Math.hypot(...P(a).map((v,i)=>v-P(b)[i])),avg=(a,b)=>(a+b)/2,S=Object.fromEntries(shapes.map(s=>[s.categoryName,s.score]))
 const px=(cx,cy,r,ok=()=>true)=>{const o=[[],[],[]];for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const d=Math.hypot(x-cx,y-cy)/r;if(x<0||y<0||x>=W||y>=H||d>1||!ok(d,y-cy))continue;const i=(y*W+x)*4;for(let k=0;k<3;k++)o[k].push(img.data[i+k])}return o[0].length?o.map(med):null}
 const pick={},why={},warn=[],f=v=>v.toFixed(2)
 // eyes
 const open=avg(D(159,145)/D(33,133),D(386,374)/D(263,362)),span=D(33,263),up=(o,i)=>(P(i)[1]-P(o)[1])/D(o,i),roll=(P(263)[1]-P(33)[1])/span,tilt=avg(up(33,133)+roll,up(263,362)-roll),lid=avg(D(159,52),D(386,282))/span
 pick.eyes=open>.37?'Round':lid<.13?'Hooded':tilt<-.02?'Soft corners':'Almond';why.eyes=`Openness ${f(open)}, corner tilt ${f(tilt)}, brow gap ${f(lid)}. Single lid and Deep set are never picked automatically.`
 // face
 const fw=D(234,454),len=D(10,152)/fw,jaw=D(172,397)/fw,brow=D(54,284)/fw
 pick.face=len>1.38?'Long':jaw>.84&&len<1.25?'Square':len<1.14?'Round':brow-jaw>.09?'Heart':'Oval';why.face=`Length to width ${f(len)}, jaw ${f(jaw)}, forehead ${f(brow)}.`
 // brows: how far the peak sits above the line between the brow ends
 const arch=(a,m,b)=>{const[A,M,B]=[P(a),P(m),P(b)],t=(M[0]-A[0])/(B[0]-A[0]);return(A[1]+t*(B[1]-A[1])-M[1])/D(a,b)},ar=avg(arch(70,105,107),arch(300,334,336))
 pick.brows=ar<.1?'Straight':ar<.2?'Soft arch':'High arch';why.brows=`Arch ${f(ar)}.`
 const nw=D(129,358)/fw;pick.nose=nw<.25?'Narrow':nw<.31?'Medium':'Wide';why.nose=`Nose to face width ${f(nw)}.`
 const lips=(D(0,13)+D(14,17))/D(61,291);pick.mouth=lips<.28?'Thin':lips<.42?'Medium':'Full';why.mouth=`Lip height to width ${f(lips)}.`
 // colours: lower iris ring avoids the pupil, lid shadow and most reflections
 const iris=[[468,[469,470,471,472]],[473,[474,475,476,477]]].map(([c,r])=>px(P(c)[0],P(c)[1],r.reduce((s,i)=>s+Math.hypot(P(i)[0]-P(c)[0],P(i)[1]-P(c)[1]),0)/4,(d,dy)=>d>.45&&d<.85&&dy>0)).filter(Boolean)
 pick.eyeColour=iris.length?nearestEye([0,1,2].map(k=>iris.reduce((s,c)=>s+c[k],0)/iris.length)):'Dark brown'
 // skin: many patches, then the 35th percentile by lightness, so shiny highlights don't make people look paler
 const sk=[50,280,205,425,101,330,117,346,187,411,151,108,337,147,376].map(i=>px(P(i)[0],P(i)[1],Math.max(3,fw*.03))).filter(Boolean).sort((a,b)=>lab(a)[0]-lab(b)[0]),skin='#'+(sk[Math.floor(sk.length*.35)]||[200,150,120]).map(v=>v.toString(16).padStart(2,'0')).join('')
 const lum=i=>{const c=px(P(i)[0],P(i)[1],Math.max(2,fw*.025));return c?lab(c)[0]:0},cheek=avg(lum(50),lum(280)),dk=(...a)=>cheek-a.reduce((s,i)=>s+lum(i),0)/a.length,chin=dk(200,199),side=dk(214,434),lip=dk(164)
 pick.beard=chin>16&&side>12?'Full':chin>16?'Goatee':lip>18?'Moustache':chin>9&&side>7?'Stubble':'None';why.beard=`Darker than the cheeks by: chin ${f(chin)}, sides ${f(side)}, upper lip ${f(lip)}. Shadows can fool this.`
 // hair, counted in a frame scaled to the face
 const at=(x,y)=>{const i=Math.floor(x/W*hair.w),j=Math.floor(y/H*hair.h);return i>=0&&j>=0&&i<hair.w&&j<hair.h&&hair.data[j*hair.w+i]},T=P(10),C=P(152),mid=(P(234)[0]+P(454)[0])/2,st=Math.max(1,fw/90),tone=[[],[],[]];let above=0,bob=0,long=0
 const share=(x0,x1,y0,y1,keep)=>{let n=0,k=0;for(let y=y0;y<y1;y+=st)for(let x=x0;x<x1;x+=st){n++;if(!at(x,y))continue;k++;if(keep){const i=(Math.floor(y)*W+Math.floor(x))*4;if(y>=0&&x>=0&&x<W)for(let c=0;c<3;c++)tone[c].push(img.data[i+c])}}return n?k/n:0}
 above=share(mid-fw*.5,mid+fw*.5,T[1]-fw*.45,T[1]+fw*.05,true);const sides=(y0,y1)=>Math.max(share(mid-fw*.95,mid-fw*.42,y0,y1),share(mid+fw*.42,mid+fw*.95,y0,y1));bob=sides(P(13)[1],C[1]);long=sides(C[1]+fw*.12,C[1]+fw*.55)
 pick.hair=above<.06?'Bald':long>.22?'Long':bob>.22?'Bob':above<.26?'Buzz cut':above<.5?'Short':'Swept';why.hair=`Hair above the face ${f(above)}, beside the jaw ${f(bob)}, below the chin ${f(long)}. Curls are never picked automatically.`
 pick.hairColour=tone[0].length>20?nearestHair(tone.map(med)):'Dark brown'
 pick.glasses=pick.cover='None';pick.top='T-shirt';why.glasses=why.cover=why.top='Not read from the photo. Choose it yourself.'
 // photo quality
 if(Math.abs(D(1,234)/D(1,454)-1)>.35)warn.push('Face is turned to one side, so shapes are less accurate.')
 if(avg(S.eyeBlinkLeft,S.eyeBlinkRight)>.45)warn.push('Eyes look partly closed.')
 if(avg(S.mouthSmileLeft,S.mouthSmileRight)>.5)warn.push('A smile changes the eye, nose and lip readings. Try a relaxed face.')
 if(fw<160)warn.push('Face is small in the photo. Move closer.')
 pick.skin=nearestSkin(rgb(skin));const eye=(a,b)=>D(a,b)/fw
 return{pick,why,warn,skin,num:{open,tilt,len,jaw,brow,arch:ar,nose:nw,lips,mouth:eye(61,291),gap:D(468,473)/fw,browGap:lid}}}
