function unlzma(src,maxOut){"use strict";
  if(!(src instanceof Uint8Array)||src.length<13)throw new Error("lzma: corto");
  let ip=13;const pb0=src[0];if(pb0>=225)throw new Error("lzma: props");
  const lc=pb0%9,lp=((pb0/9)|0)%5,pb=(pb0/45)|0;
  let dict=(src[1]|src[2]<<8|src[3]<<16|src[4]<<24)>>>0;if(dict<4096)dict=4096;
  let lo=(src[5]|src[6]<<8|src[7]<<16|src[8]<<24)>>>0,hi=(src[9]|src[10]<<8|src[11]<<16|src[12]<<24)>>>0;
  const known=!(lo===0xffffffff&&hi===0xffffffff);if(known&&hi!==0)throw new Error("lzma: tamaño");
  const outLen=known?lo:0;if(maxOut&&outLen>maxOut)throw new Error("lzma: tamaño");
  let out=new Uint8Array(known?outLen:Math.max(1<<16,src.length*4)),op=0;
  /* decodificador de rango */
  let range=0xffffffff,code=0;if(src[ip++]!==0)throw new Error("lzma: rc");
  for(let i=0;i<4;i++)code=((code<<8)|src[ip++])>>>0;
  const nb=()=>ip<src.length?src[ip++]:0;
  function bit(p,i){let v=p[i],b=(range>>>11)*v>>>0;let r;
    if(code<b){range=b;p[i]=v+((2048-v)>>>5);r=0}else{range=(range-b)>>>0;code=(code-b)>>>0;p[i]=v-(v>>>5);r=1}
    if(range<0x1000000){range=(range<<8)>>>0;code=((code<<8)|nb())>>>0}return r}
  function direct(n){let r=0;for(;n>0;n--){range>>>=1;let t=(code-range)>>>0;let neg=code<range?1:0;code=neg?code:t;r=(r<<1)+(1-neg);
      if(range<0x1000000){range=(range<<8)>>>0;code=((code<<8)|nb())>>>0}}return r>>>0}
  const P=n=>new Uint16Array(n).fill(1024);
  function tree(p,o,n){let m=1;for(let i=0;i<n;i++)m=(m<<1)+bit(p,o+m);return m-(1<<n)}
  function rtree(p,o,n){let m=1,s=0;for(let i=0;i<n;i++){const b=bit(p,o+m);m=(m<<1)+b;s|=b<<i}return s}
  function LenDec(){return {c:P(2),low:P(16<<3),mid:P(16<<3),high:P(256)}}
  function len(L,ps){if(!bit(L.c,0))return tree(L.low,ps<<3,3);if(!bit(L.c,1))return 8+tree(L.mid,ps<<3,3);return 16+tree(L.high,0,8)}
  const lit=P(0x300<<(lc+lp)),posSlot=P(4<<6),posDec=P(115),align=P(16);
  const isMatch=P(12<<4),isRep=P(12),isRepG0=P(12),isRepG1=P(12),isRepG2=P(12),isRep0Long=P(12<<4);
  const LD=LenDec(),RD=LenDec();
  let state=0,rep0=0,rep1=0,rep2=0,rep3=0;const pbm=(1<<pb)-1,lpm=(1<<lp)-1;
  function grow(){const n=new Uint8Array(out.length*2);n.set(out);out=n;if(maxOut&&out.length>maxOut*2)throw new Error("lzma: tamaño")}
  function put(b){if(op>=out.length){if(known)throw new Error("lzma: datos");grow()}out[op++]=b}
  while(!known||op<outLen){
    const ps=op&pbm;
    if(!bit(isMatch,(state<<4)+ps)){
      const prev=op>0?out[op-1]:0;const base=0x300*(((op&lpm)<<lc)+(prev>>(8-lc)));let s=1;
      if(state>=7){let mb=out[op-rep0-1];do{const m=(mb>>7)&1;mb<<=1;const b=bit(lit,base+((1+m)<<8)+s);s=(s<<1)|b;if(m!==b)break}while(s<0x100)}
      while(s<0x100)s=(s<<1)|bit(lit,base+s);
      put(s&255);state=state<4?0:state<10?state-3:state-6;continue}
    let L;
    if(bit(isRep,state)){
      if(op===0)throw new Error("lzma: datos");
      if(!bit(isRepG0,state)){if(!bit(isRep0Long,(state<<4)+ps)){state=state<7?9:11;put(out[op-rep0-1]);continue}}
      else{let d;if(!bit(isRepG1,state)){d=rep1}else{if(!bit(isRepG2,state)){d=rep2}else{d=rep3;rep3=rep2}rep2=rep1}rep1=rep0;rep0=d}
      L=len(RD,ps);state=state<7?8:11}
    else{
      rep3=rep2;rep2=rep1;rep1=rep0;L=len(LD,ps);state=state<7?7:10;
      const ls=L<3?L:3;const slot=tree(posSlot,ls<<6,6);
      if(slot<4)rep0=slot;else{const nd=(slot>>1)-1;let d=((2|(slot&1))<<nd)>>>0;
        if(slot<14)d=(d+rtree(posDec,d-slot,nd))>>>0;else{d=(d+(direct(nd-4)<<4))>>>0;d=(d+rtree(align,0,4))>>>0}
        if(d===0xffffffff){if(known&&op!==outLen)throw new Error("lzma: fin");break}rep0=d}}
    L+=2;if(rep0>=op||rep0>=dict)throw new Error("lzma: distancia");
    if(known&&op+L>outLen)throw new Error("lzma: datos");
    for(;L>0;L--)put(out[op-rep0-1])}
  return known?out:out.subarray(0,op)}
onmessage=function(e){var d=e.data;try{var o=unlzma(d.b,d.m);postMessage({id:d.id,o:o},[o.buffer])}catch(x){postMessage({id:d.id,e:String(x&&x.message||x)})}};
