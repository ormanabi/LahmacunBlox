// LahmacunBlox & LahmacunStudio v7.0 — Full 1:1 Roblox .rbxl / .rbxm / .rbxlx / .rbxmx Importer & Exporter
// Fixes GUI overlap (honors ScreenGui.Enabled, ancestor Visible, BorderSizePixel, BackgroundTransparency, ClipsDescendants, RichText, and ignores template Frames inside Scripts!),
// extracts Decals/Textures (rbxassetid://), Sounds/Music, Custom StarterPack Tools, Folder/Model Hierarchy, SpawnLocations, and Luau Scripts!
(function () {
  const ZSTD = (function(){var _e={};"use strict";var r=ArrayBuffer,t=Uint8Array,e=Uint16Array,n=Int16Array,s=Int32Array,i=function(r,e,n){if(t.prototype.slice)return t.prototype.slice.call(r,e,n);(null==e||e<0)&&(e=0),(null==n||n>r.length)&&(n=r.length);var a=new t(n-e);return a.set(r.subarray(e,n)),a},o=function(r,e,n,a){if(t.prototype.fill)return t.prototype.fill.call(r,e,n,a);for((null==n||n<0)&&(n=0),(null==a||a>r.length)&&(a=r.length);n<a;++n)r[n]=e;return r},u=function(r,e,n,a){if(t.prototype.copyWithin)return t.prototype.copyWithin.call(r,e,n,a);for((null==n||n<0)&&(n=0),(null==a||a>r.length)&&(a=r.length);n<a;)r[e++]=r[n++]};var h=["invalid zstd data","window size too large","invalid block type","FSE accuracy too high","match distance too far back","unexpected EOF"],f=function(r,t,e){var n=Error(t||h[r]);if(!e)throw n;return n},l=function(r,t,e){for(var n=0,a=0;n<e;++n)a|=r[t++]<<(n<<3);return a},v=function(r,t){return(r[t]|r[t+1]<<8|r[t+2]<<16|r[t+3]<<24)>>>0},c=function(r,e){var n=r[0]|r[1]<<8|r[2]<<16;if(3126568==n&&253==r[3]){var a=r[4],i=a>>5&1,o=a>>2&1,u=3&a,h=a>>6;8&a&&f(0);var c=6-i,b=3==u?4:u,y=l(r,c,b),p=h?1<<h:i,w=l(r,c+=b,p)+(1==h&&256),g=w;if(!i){var d=1<<10+(r[5]>>3);g=d+(d>>3)*(7&r[5])}g>2145386496&&f(1);var m=new t((1==e?w||g:e?0:g)+12);return m[0]=1,m[4]=4,m[8]=8,{b:c+p,y:0,l:0,d:y,w:e&&1!=e?e:m.subarray(12),e:g,o:new s(m.buffer,0,3),u:w,c:o,m:Math.min(131072,g)}}if(25481893==(n>>4|r[3]<<20))return v(r,4)+8;f(0)},b=function(r){for(var t=0;1<<t<=r;++t);return t-1},y=function(a,s,i){var o=4+(s<<3),u=5+(15&a[s]);u>i&&f(3);for(var h=1<<u,l=h,v=-1,c=-1,y=-1,p=h,w=new r(512+(h<<2)),g=new n(w,0,256),d=new e(w,0,256),m=new e(w,512,h),z=512+(h<<1),E=new t(w,z,h),k=new t(w,z+h);v<255&&l>0;){var A=b(l+1),T=o>>3,x=(1<<A+1)-1,F=(a[T]|a[T+1]<<8|a[T+2]<<16)>>(7&o)&x,S=(1<<A)-1,B=x-l-1,I=F&S;if(I<B?(o+=A,F=I):(o+=A+1,F>S&&(F-=B)),g[++v]=--F,-1==F?(l+=F,E[--p]=v):l-=F,!F)do{var U=o>>3;c=(a[U]|a[U+1]<<8)>>(7&o)&3,o+=2,v+=c}while(3==c)}(v>255||l)&&f(0);for(var D=0,M=(h>>1)+(h>>3)+3,W=h-1,O=0;O<=v;++O){var j=g[O];if(j<1)d[O]=-j;else for(y=0;y<j;++y){E[D]=O;do{D=D+M&W}while(D>=p)}}for(D&&f(0),y=0;y<h;++y){var C=d[E[y]]++,H=k[y]=u-b(C);m[y]=(C<<H)-h}return[o+7>>3,{b:u,s:E,n:k,t:m}]},p=function(r,n){var a=0,s=-1,i=new t(292),u=r[n],h=i.subarray(0,256),l=i.subarray(256,268),v=new e(i.buffer,268);if(u<128){var c=y(r,n+1,6),p=c[1],w=c[0]<<3,g=r[n+=u];g||f(0);for(var d=0,m=0,z=p.b,E=z,k=(++n<<3)-8+b(g);!((k-=z)<w);){var A=k>>3;if(h[++s]=p.s[d+=(r[A]|r[A+1]<<8)>>(7&k)&(1<<z)-1],(k-=E)<w)break;h[++s]=p.s[m+=(r[A=k>>3]|r[A+1]<<8)>>(7&k)&(1<<E)-1],z=p.n[d],d=p.t[d],E=p.n[m],m=p.t[m]}++s>255&&f(0)}else{for(s=u-127;a<s;a+=2){var T=r[++n];h[a]=T>>4,h[a+1]=15&T}++n}var x=0;for(a=0;a<s;++a)(I=h[a])>11&&f(0),x+=I&&1<<I-1;var F=b(x)+1,S=1<<F,B=S-x;for(B&B-1&&f(0),h[s++]=b(B)+1,a=0;a<s;++a){var I;++l[h[a]=(I=h[a])&&F+1-I]}var U=new t(S<<1),D=U.subarray(0,S),M=U.subarray(S);for(v[F]=0,a=F;a>0;--a){var W=v[a];o(M,a,W,v[a-1]=W+l[a]*(1<<F-a))}for(v[0]!=S&&f(0),a=0;a<s;++a){var O=h[a];if(O){var j=v[O];o(D,a,j,v[O]=j+(1<<F-O))}}return[n,{n:M,b:F,s:D}]},w=y(new t([81,16,99,140,49,198,24,99,12,33,196,24,99,102,102,134,70,146,4]),0,6)[1],g=y(new t([33,20,196,24,99,140,33,132,16,66,8,33,132,16,66,8,33,68,68,68,68,68,68,68,68,36,9]),0,6)[1],d=y(new t([32,132,16,66,102,70,68,68,68,68,36,73,2]),0,5)[1],m=function(r,t){for(var e=r.length,n=new s(e),a=0;a<e;++a)n[a]=t,t+=1<<r[a];return n},z=new t(new s([0,0,0,0,16843009,50528770,134678020,202050057,269422093]).buffer,0,36),E=m(z,0),k=new t(new s([0,0,0,0,0,0,0,0,16843009,50528770,117769220,185207048,252579084,16]).buffer,0,53),A=m(k,3),T=function(r,t,e){var n=r.length,a=t.length,s=r[n-1],i=(1<<e.b)-1,o=-e.b;s||f(0);for(var u=0,h=e.b,l=(n<<3)-8+b(s)-h,v=-1;l>o&&v<a;){var c=l>>3;t[++v]=e.s[u=(u<<h|(r[c]|r[c+1]<<8|r[c+2]<<16)>>(7&l))&i],l-=h=e.n[u]}l==o&&v+1==a||f(0)},x=function(r,t,e){var n=6,a=t.length+3>>2,s=a<<1,i=a+s;T(r.subarray(n,n+=r[0]|r[1]<<8),t.subarray(0,a),e),T(r.subarray(n,n+=r[2]|r[3]<<8),t.subarray(a,s),e),T(r.subarray(n,n+=r[4]|r[5]<<8),t.subarray(s,i),e),T(r.subarray(n),t.subarray(i),e)},F=function(r,n,a){var s,u=n.b,h=r[u],l=h>>1&3;n.l=1&h;var v=h>>3|r[u+1]<<5|r[u+2]<<13,c=(u+=3)+v;if(1==l){if(u>=r.length)return;return n.b=u+1,a?(o(a,r[u],n.y,n.y+=v),a):o(new t(v),r[u])}if(!(c>r.length)){if(0==l)return n.b=c,a?(a.set(r.subarray(u,c),n.y),n.y+=v,a):i(r,u,c);if(2==l){var m=r[u],F=3&m,S=m>>2&3,B=m>>4,I=0,U=0;F<2?1&S?B|=r[++u]<<4|(2&S&&r[++u]<<12):B=m>>3:(U=S,S<2?(B|=(63&r[++u])<<4,I=r[u]>>6|r[++u]<<2):2==S?(B|=r[++u]<<4|(3&r[++u])<<12,I=r[u]>>2|r[++u]<<6):(B|=r[++u]<<4|(63&r[++u])<<12,I=r[u]>>6|r[++u]<<2|r[++u]<<10)),++u;var D=a?a.subarray(n.y,n.y+n.m):new t(n.m),M=D.length-B;if(0==F)D.set(r.subarray(u,u+=B),M);else if(1==F)o(D,r[u++],M);else{var W=n.h;if(2==F){var O=p(r,u);I+=u-(u=O[0]),n.h=W=O[1]}else W||f(0);(U?x:T)(r.subarray(u,u+=I),D.subarray(M),W)}var j=r[u++];if(j){255==j?j=32512+(r[u++]|r[u++]<<8):j>127&&(j=j-128<<8|r[u++]);var C=r[u++];3&C&&f(0);for(var H=[g,d,w],L=2;L>-1;--L){var Z=C>>2+(L<<1)&3;if(1==Z){var q=new t([0,0,r[u++]]);H[L]={s:q.subarray(2,3),n:q.subarray(0,1),t:new e(q.buffer,0,1),b:0}}else 2==Z?(u=(s=y(r,u,9-(1&L)))[0],H[L]=s[1]):3==Z&&(n.t||f(0),H[L]=n.t[L])}var G=n.t=H,J=G[0],K=G[1],N=G[2],P=r[c-1];P||f(0);var Q=(c<<3)-8+b(P)-N.b,R=Q>>3,V=0,X=(r[R]|r[R+1]<<8)>>(7&Q)&(1<<N.b)-1,Y=(r[R=(Q-=K.b)>>3]|r[R+1]<<8)>>(7&Q)&(1<<K.b)-1,$=(r[R=(Q-=J.b)>>3]|r[R+1]<<8)>>(7&Q)&(1<<J.b)-1;for(++j;--j;){var _=N.s[X],rr=N.n[X],tr=J.s[$],er=J.n[$],nr=K.s[Y],ar=K.n[Y],sr=1<<nr,ir=sr+((r[R=(Q-=nr)>>3]|r[R+1]<<8|r[R+2]<<16|r[R+3]<<24)>>>(7&Q)&sr-1);R=(Q-=k[tr])>>3;var or=A[tr]+((r[R]|r[R+1]<<8|r[R+2]<<16)>>(7&Q)&(1<<k[tr])-1);R=(Q-=z[_])>>3;var ur=E[_]+((r[R]|r[R+1]<<8|r[R+2]<<16)>>(7&Q)&(1<<z[_])-1);if(R=(Q-=rr)>>3,X=N.t[X]+((r[R]|r[R+1]<<8)>>(7&Q)&(1<<rr)-1),R=(Q-=er)>>3,$=J.t[$]+((r[R]|r[R+1]<<8)>>(7&Q)&(1<<er)-1),R=(Q-=ar)>>3,Y=K.t[Y]+((r[R]|r[R+1]<<8)>>(7&Q)&(1<<ar)-1),ir>3)n.o[2]=n.o[1],n.o[1]=n.o[0],n.o[0]=ir-=3;else{var hr=ir-(0!=ur);hr?(ir=3==hr?n.o[0]-1:n.o[hr],hr>1&&(n.o[2]=n.o[1]),n.o[1]=n.o[0],n.o[0]=ir):ir=n.o[0]}for(L=0;L<ur;++L)D[V+L]=D[M+L];M+=ur;var fr=(V+=ur)-ir;if(fr<0){var lr=-fr,vr=n.e+fr;for(lr>or&&(lr=or),L=0;L<lr;++L)D[V+L]=n.w[vr+L];V+=lr,or-=lr,fr=0}for(L=0;L<or;++L)D[V+L]=D[fr+L];V+=or}if(V!=M)for(;M<D.length;)D[V++]=D[M++];else V=D.length;a?n.y+=V:D=i(D,0,V)}else if(a){if(n.y+=B,M)for(L=0;L<B;++L)D[L]=D[M+L]}else M&&(D=i(D,M));return n.b=c,D}f(2)}},S=function(r,e){if(1==r.length)return r[0];for(var n=new t(e),a=0,s=0;a<r.length;++a){var i=r[a];n.set(i,s),s+=i.length}return n};function B(r,t){for(var e=[],n=+!t,a=0,s=0;r.length;){var i=c(r,n||t);if("object"==typeof i){for(n?(t=null,i.w.length==i.u&&(e.push(t=i.w),s+=i.u)):(e.push(t),i.e=0);!i.l;){var o=F(r,i,t);o||f(5),t?i.e=i.y:(e.push(o),s+=o.length,u(this?.w||i.w,0,o.length),i.w.set(o,i.w.length-o.length))}a=i.b+4*i.c}else a=i;r=r.subarray(a)}return S(e,s)}_e.decompress=B;return _e})();

  const PART_CLASSES = new Set([
    'Part', 'WedgePart', 'CornerWedgePart', 'SpawnLocation',
    'Seat', 'VehicleSeat', 'TrussPart', 'MeshPart', 'UnionOperation', 'PartOperation', 'SkateboardPlatform'
  ]);
  const GUI_CLASSES = new Set([
    'Frame', 'ScrollingFrame', 'TextLabel', 'TextButton', 'TextBox', 'ImageLabel', 'ImageButton', 'ViewportFrame', 'CanvasGroup'
  ]);
  const SCRIPT_CLASSES = new Set(['Script', 'LocalScript', 'ModuleScript']);
  const MAX_PARTS = 9000;

  const MATERIAL_MAP = {
    256: 'Plastic', 272: 'SmoothPlastic', 288: 'Neon',
    512: 'Wood', 528: 'Wood', 800: 'Concrete', 816: 'Concrete', 832: 'Cobblestone',
    848: 'Brick', 864: 'Cobblestone', 1040: 'Metal', 1056: 'DiamondPlate', 1072: 'Metal', 1088: 'Metal',
    1280: 'Grass', 1296: 'Sand', 1536: 'Ice', 1568: 'Glass', 1584: 'ForceField', 1376: 'Lava'
  };
  const REVERSE_MATERIAL_MAP = {
    Plastic: 256, SmoothPlastic: 272, Neon: 288, Wood: 512, Concrete: 816, Cobblestone: 864,
    Brick: 848, Metal: 1088, DiamondPlate: 1056, Grass: 1280, Sand: 1296, Ice: 1536, Glass: 1568, ForceField: 1584, Lava: 288
  };

  const BRICK_COLORS = {
    1: [242, 243, 243], 5: [215, 197, 154], 9: [232, 186, 200], 11: [128, 187, 219],
    18: [204, 142, 105], 21: [196, 40, 28], 22: [196, 112, 160], 23: [13, 105, 172], 24: [245, 205, 48],
    26: [27, 42, 53], 27: [109, 110, 108], 28: [40, 127, 71], 29: [161, 196, 140], 37: [75, 151, 75],
    38: [160, 95, 53], 40: [236, 236, 236], 45: [180, 210, 228], 101: [218, 134, 122], 102: [110, 153, 202],
    104: [107, 50, 124], 105: [226, 155, 64], 106: [218, 133, 65], 107: [0, 143, 156], 108: [104, 92, 67],
    119: [164, 189, 71], 125: [234, 184, 146], 133: [213, 115, 61], 135: [116, 134, 157], 140: [32, 58, 86],
    141: [39, 70, 45], 151: [120, 144, 130], 153: [149, 121, 119], 192: [105, 64, 40], 194: [163, 162, 165],
    199: [99, 95, 98], 208: [229, 228, 223], 217: [124, 92, 70], 226: [253, 234, 141], 301: [80, 109, 84],
    1001: [248, 248, 248], 1002: [205, 205, 205], 1003: [17, 17, 17], 1004: [255, 0, 0],
    1006: [180, 128, 255], 1009: [255, 255, 0], 1010: [0, 0, 255], 1013: [4, 175, 236],
    1015: [170, 0, 170], 1017: [255, 175, 0], 1018: [18, 238, 212], 1019: [0, 255, 255],
    1020: [0, 255, 0], 1031: [98, 37, 209], 1032: [255, 0, 191]
  };

  const NORMALS = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 0, -1]];
  const tmpDv = new DataView(new ArrayBuffer(4));

  function ascii(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return s; }
  function isZstd(c) { return c.length > 4 && c[0] === 0x28 && c[1] === 0xB5 && c[2] === 0x2F && c[3] === 0xFD; }

  function extractAssetId(val) {
    if (!val) return '';
    const m = String(val).match(/(\d{4,18})/);
    return m ? m[1] : '';
  }

  function lz4Decompress(src, outLen) {
    const dst = new Uint8Array(outLen);
    let si = 0, di = 0;
    while (si < src.length) {
      const token = src[si++];
      let lit = token >> 4;
      if (lit === 15) { let b; do { b = src[si++]; lit += b; } while (b === 255); }
      for (let i = 0; i < lit; i++) dst[di++] = src[si++];
      if (si >= src.length || di >= outLen) break;
      const off = src[si] | (src[si + 1] << 8); si += 2;
      let ml = token & 15;
      if (ml === 15) { let b; do { b = src[si++]; ml += b; } while (b === 255); }
      ml += 4;
      let from = di - off;
      if (off === 0 || from < 0) throw new Error('Corrupt LZ4 chunk');
      for (let i = 0; i < ml && di < outLen; i++) dst[di++] = dst[from++];
    }
    return dst;
  }

  class Reader {
    constructor(u8) { this.b = u8; this.p = 0; this.dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); }
    u8() { return this.b[this.p++]; }
    u32() { const v = this.dv.getUint32(this.p, true); this.p += 4; return v; }
    f32() { const v = this.dv.getFloat32(this.p, true); this.p += 4; return v; }
    str() { const n = this.u32(); const s = new TextDecoder().decode(this.b.subarray(this.p, this.p + n)); this.p += n; return s; }
    planes(n) {
      const out = new Uint32Array(n);
      const base = this.p;
      for (let k = 0; k < 4; k++) for (let i = 0; i < n; i++) out[i] |= this.b[base + k * n + i] << (24 - 8 * k);
      this.p = base + 4 * n;
      return out;
    }
    ints(n) { const u = this.planes(n); const o = new Int32Array(n); for (let i = 0; i < n; i++) o[i] = (u[i] >>> 1) ^ -(u[i] & 1); return o; }
    refs(n) { const o = this.ints(n); for (let i = 1; i < n; i++) o[i] += o[i - 1]; return o; }
    floats(n) {
      const u = this.planes(n); const o = new Float32Array(n);
      for (let i = 0; i < n; i++) { tmpDv.setUint32(0, ((u[i] >>> 1) | (u[i] << 31)) >>> 0); o[i] = tmpDv.getFloat32(0); }
      return o;
    }
  }

  function orient(oid) {
    if (oid < 0 || oid > 35) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const x = NORMALS[(oid / 6) | 0], y = NORMALS[oid % 6];
    if (!x || !y) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
  }

  function readProp(r, type, n, sharedStrings) {
    const out = new Array(n);
    switch (type) {
      case 1: for (let i = 0; i < n; i++) out[i] = r.str(); return out;
      case 2: for (let i = 0; i < n; i++) out[i] = r.u8() !== 0; return out;
      case 3: { const a = r.ints(n); for (let i = 0; i < n; i++) out[i] = a[i]; return out; }
      case 4: { const a = r.floats(n); for (let i = 0; i < n; i++) out[i] = a[i]; return out; }
      case 5: for (let i = 0; i < n; i++) { out[i] = r.dv.getFloat64(r.p, true); r.p += 8; } return out;
      case 6: { const S = r.floats(n), O = r.ints(n); for (let i = 0; i < n; i++) out[i] = { s: S[i], o: O[i] }; return out; }
      case 7: { const XS = r.floats(n), YS = r.floats(n), XO = r.ints(n), YO = r.ints(n); for (let i = 0; i < n; i++) out[i] = { xs: XS[i], xo: XO[i], ys: YS[i], yo: YO[i] }; return out; }
      case 11: case 18: { const a = r.planes(n); for (let i = 0; i < n; i++) out[i] = a[i] >>> 0; return out; }
      case 12: { const R = r.floats(n), G = r.floats(n), B = r.floats(n); for (let i = 0; i < n; i++) out[i] = [R[i] * 255, G[i] * 255, B[i] * 255]; return out; }
      case 13: { const X = r.floats(n), Y = r.floats(n); for (let i = 0; i < n; i++) out[i] = [X[i], Y[i]]; return out; }
      case 14: { const X = r.floats(n), Y = r.floats(n), Z = r.floats(n); for (let i = 0; i < n; i++) out[i] = [X[i], Y[i], Z[i]]; return out; }
      case 16: {
        const rots = [];
        for (let i = 0; i < n; i++) {
          const id = r.u8();
          if (id === 0) { const m = []; for (let k = 0; k < 9; k++) m.push(r.f32()); rots.push(m); } else rots.push(orient(id - 1));
        }
        const X = r.floats(n), Y = r.floats(n), Z = r.floats(n);
        for (let i = 0; i < n; i++) out[i] = { pos: [X[i], Y[i], Z[i]], rot: rots[i] };
        return out;
      }
      case 19: { const refs = r.refs(n); for (let i = 0; i < n; i++) out[i] = refs[i]; return out; }
      case 26: {
        const R = r.b.subarray(r.p, r.p + n), G = r.b.subarray(r.p + n, r.p + 2 * n), B = r.b.subarray(r.p + 2 * n, r.p + 3 * n);
        r.p += 3 * n;
        for (let i = 0; i < n; i++) out[i] = [R[i], G[i], B[i]];
        return out;
      }
      case 29: { const idx = r.planes(n); for (let i = 0; i < n; i++) out[i] = sharedStrings[idx[i] >>> 0] ?? ''; return out; }
      case 30: {
        const subTypeCFrame = r.u8();
        if (subTypeCFrame !== 16) return null;
        const rots = [];
        for (let i = 0; i < n; i++) {
          const id = r.u8();
          if (id === 0) { const m = []; for (let k = 0; k < 9; k++) m.push(r.f32()); rots.push(m); } else rots.push(orient(id - 1));
        }
        const X = r.floats(n), Y = r.floats(n), Z = r.floats(n);
        const subTypeBool = r.u8();
        for (let i = 0; i < n; i++) {
          const present = subTypeBool === 2 ? (r.u8() !== 0) : true;
          out[i] = present ? { pos: [X[i], Y[i], Z[i]], rot: rots[i] } : null;
        }
        return out;
      }
      default: return null;
    }
  }

  function scanChunks(u8) {
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const list = [];
    let p = 32;
    while (p + 16 <= u8.length) {
      const name = ascii(u8.subarray(p, p + 4));
      const cl = dv.getUint32(p + 4, true), ul = dv.getUint32(p + 8, true);
      p += 16;
      const len = cl === 0 ? ul : cl;
      list.push({ name, cl, ul, start: p, len });
      p += len;
      if (name === 'END\0') break;
    }
    return list;
  }

  function parseBinary(u8) {
    const instances = [];
    const classes = new Map();
    const byRef = new Map();
    const sharedStrings = [];

    for (const ch of scanChunks(u8)) {
      let data;
      if (ch.cl === 0) data = u8.subarray(ch.start, ch.start + ch.ul);
      else {
        const comp = u8.subarray(ch.start, ch.start + ch.cl);
        data = isZstd(comp) ? ZSTD.decompress(comp, new Uint8Array(ch.ul)) : lz4Decompress(comp, ch.ul);
      }
      const r = new Reader(data);
      if (ch.name === 'SSTR') {
        r.u32();
        const count = r.u32();
        for (let i = 0; i < count; i++) { r.p += 16; sharedStrings.push(r.str()); }
      } else if (ch.name === 'INST') {
        const id = r.u32(), cls = r.str(), isService = r.u8() !== 0, n = r.u32(), refs = r.refs(n), list = [];
        for (let i = 0; i < n; i++) {
          const inst = { ref: refs[i], cls, isService, props: {}, parent: -1, parentInst: null, children: [] };
          list.push(inst); instances.push(inst); byRef.set(refs[i], inst);
        }
        classes.set(id, { cls, list });
      } else if (ch.name === 'PROP') {
        const c = classes.get(r.u32());
        if (!c) continue;
        const name = r.str(), type = r.u8();
        let vals = null;
        try { vals = readProp(r, type, c.list.length, sharedStrings); } catch (_) { vals = null; }
        if (vals) for (let i = 0; i < c.list.length; i++) c.list[i].props[name] = vals[i];
      } else if (ch.name === 'PRNT') {
        r.u8();
        const n = r.u32(), child = r.refs(n), parent = r.refs(n);
        for (let i = 0; i < n; i++) {
          const inst = byRef.get(child[i]);
          if (inst) {
            inst.parent = parent[i];
            const par = byRef.get(parent[i]);
            if (par) { inst.parentInst = par; par.children.push(inst); }
          }
        }
      }
    }
    return instances;
  }

  function xmlChildVal(el, tagLower) {
    for (const c of el.children) if (c.tagName.toLowerCase() === tagLower) return parseFloat(c.textContent) || 0;
    return 0;
  }

  function readXmlProp(pe, sharedMap) {
    const t = pe.tagName, txt = (pe.textContent || '').trim();
    switch (t) {
      case 'string': case 'ProtectedString': case 'Content': return pe.textContent || '';
      case 'SharedString': return sharedMap.get(txt) ?? txt;
      case 'bool': return txt === 'true';
      case 'float': case 'double': return parseFloat(txt) || 0;
      case 'int': case 'int64': case 'token': case 'BrickColor': return parseInt(txt, 10) || 0;
      case 'Color3': {
        if (pe.children.length >= 3) {
          let rv = xmlChildVal(pe, 'r'), gv = xmlChildVal(pe, 'g'), bv = xmlChildVal(pe, 'b');
          if (rv <= 1 && gv <= 1 && bv <= 1) { rv *= 255; gv *= 255; bv *= 255; }
          return [rv, gv, bv];
        }
        const v = parseInt(txt, 10) >>> 0;
        return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
      }
      case 'Color3uint8': { const v = parseInt(txt, 10) >>> 0; return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; }
      case 'Vector2': return [xmlChildVal(pe, 'x'), xmlChildVal(pe, 'y')];
      case 'Vector3': return [xmlChildVal(pe, 'x'), xmlChildVal(pe, 'y'), xmlChildVal(pe, 'z')];
      case 'UDim': return { s: xmlChildVal(pe, 's'), o: Math.round(xmlChildVal(pe, 'o')) };
      case 'UDim2': return { xs: xmlChildVal(pe, 'xs'), xo: Math.round(xmlChildVal(pe, 'xo')), ys: xmlChildVal(pe, 'ys'), yo: Math.round(xmlChildVal(pe, 'yo')) };
      case 'CoordinateFrame': case 'OptionalCoordinateFrame': {
        const cfEl = t === 'OptionalCoordinateFrame' ? (Array.from(pe.children).find(c => c.tagName === 'CFrame') || pe) : pe;
        return {
          pos: [xmlChildVal(cfEl, 'x'), xmlChildVal(cfEl, 'y'), xmlChildVal(cfEl, 'z')],
          rot: [
            xmlChildVal(cfEl, 'r00') || 1, xmlChildVal(cfEl, 'r01'), xmlChildVal(cfEl, 'r02'),
            xmlChildVal(cfEl, 'r10'), xmlChildVal(cfEl, 'r11') || 1, xmlChildVal(cfEl, 'r12'),
            xmlChildVal(cfEl, 'r20'), xmlChildVal(cfEl, 'r21'), xmlChildVal(cfEl, 'r22') || 1
          ]
        };
      }
      default: return undefined;
    }
  }

  function parseXml(text) {
    const doc = new DOMParser().parseFromString(text, 'text/xml');
    if (doc.getElementsByTagName('parsererror').length) throw new Error('Geçersiz XML Roblox dosyası');
    const sharedMap = new Map();
    for (const ss of doc.getElementsByTagName('SharedString')) {
      const md5 = ss.getAttribute('md5');
      if (md5) { try { sharedMap.set(md5, atob((ss.textContent || '').trim())); } catch (_) { sharedMap.set(md5, ss.textContent || ''); } }
    }
    const instances = [];
    (function walk(el, parentInst) {
      for (const child of el.children) {
        if (child.tagName !== 'Item') continue;
        const inst = { cls: child.getAttribute('class'), props: {}, parent: 0, parentInst, children: [] };
        if (parentInst) parentInst.children.push(inst);
        for (const c of child.children) {
          if (c.tagName !== 'Properties') continue;
          for (const pe of c.children) { const v = readXmlProp(pe, sharedMap); if (v !== undefined) inst.props[pe.getAttribute('name')] = v; }
        }
        instances.push(inst);
        walk(child, inst);
      }
    })(doc.documentElement, null);
    return instances;
  }

  const hex2 = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  const rgbToHex = (arr) => '#' + hex2(arr[0]) + hex2(arr[1]) + hex2(arr[2]);
  const r2 = (v) => Math.round((Number(v) || 0) * 1000) / 1000;

  function getRootAncestorService(inst) {
    let cur = inst;
    while (cur && cur.parentInst) cur = cur.parentInst;
    return cur ? (cur.props.Name || cur.cls) : 'Workspace';
  }

  // Strict 1:1 Roblox ScreenGui chain validation:
  // Returns { valid: boolean, visible: boolean } — rejects any GuiObject inside a Script/ModuleScript/Tool/SurfaceGui/BillboardGui or disabled ScreenGui!
  function checkScreenGuiChain(inst) {
    let cur = inst;
    let visible = inst.props?.Visible !== false;
    let foundEnabledScreenGui = false;
    while (cur) {
      const cls = cur.cls;
      const P = cur.props || {};
      if (SCRIPT_CLASSES.has(cls) || cls === 'Tool' || cls === 'SurfaceGui' || cls === 'BillboardGui' || cls === 'ServerStorage' || cls === 'ReplicatedStorage') {
        return { valid: false, visible: false };
      }
      if (GUI_CLASSES.has(cls) && P.Visible === false) {
        visible = false;
      }
      if (cls === 'ScreenGui') {
        if (P.Enabled === false) return { valid: false, visible: false };
        foundEnabledScreenGui = true;
      }
      cur = cur.parentInst;
    }
    return { valid: foundEnabledScreenGui, visible };
  }

  function extractFullDataModel(instances) {
    const parts = [];
    const containers = []; // Workspace Models & Folders for Explorer Hierarchy!
    const starterGui = [];
    const scripts = [];
    const remotes = [];
    const sounds = [];
    const customTools = [];
    const starterTools = [];
    const lighting = { sky: 'day', brightness: 1.35, clockTime: 14 };
    const report = { parts: 0, spawns: 0, guis: 0, scripts: 0, sounds: 0, tools: 0, meshes: 0, terrain: false, skipped: 0 };

    const m = new THREE.Matrix4(), q = new THREE.Matrix4().makeRotationZ(-Math.PI / 2), eul = new THREE.Euler();
    const instToPartId = new Map();
    const instToGuiId = new Map();
    const instToContainerId = new Map();

    // Pass 0: Extract top-level Workspace Models & Folders so Explorer shows structured hierarchy!
    for (const inst of instances) {
      if ((inst.cls === 'Model' || inst.cls === 'Folder') && getRootAncestorService(inst) === 'Workspace') {
        if (inst.parentInst && (inst.parentInst.cls === 'Workspace' || instToContainerId.has(inst.parentInst))) {
          const cid = 'grp_' + Date.now() + '_' + containers.length;
          instToContainerId.set(inst, cid);
          containers.push({
            id: cid,
            name: String(inst.props?.Name || inst.cls).slice(0, 44),
            className: inst.cls,
            parentId: inst.parentInst && instToContainerId.has(inst.parentInst) ? instToContainerId.get(inst.parentInst) : null
          });
        }
      }
    }

    // Pass 1: Extract Parts, SpawnLocations, Decals/Textures, Sounds, Tools, RemoteEvents, and valid ScreenGuis
    for (const inst of instances) {
      const cls = inst.cls;
      const P = inst.props || {};
      const rootSvc = getRootAncestorService(inst);

      if (cls === 'Terrain') { report.terrain = true; continue; }

      if (cls === 'Lighting') {
        const ct = P.ClockTime !== undefined ? Number(P.ClockTime) : 14;
        lighting.clockTime = ct;
        lighting.sky = (ct < 6 || ct >= 19.5) ? 'night' : (ct >= 17 && ct < 19.5) ? 'sunset' : 'day';
        if (P.Brightness !== undefined) lighting.brightness = Math.max(0.2, Math.min(3.0, Number(P.Brightness) || 1.35));
        continue;
      }

      if (cls === 'Sound' && (rootSvc === 'Workspace' || rootSvc === 'SoundService')) {
        const assetId = extractAssetId(P.SoundId);
        if (assetId) {
          sounds.push({
            id: 'snd_' + sounds.length,
            name: String(P.Name || 'Sound').slice(0, 40),
            assetId,
            volume: P.Volume !== undefined ? Number(P.Volume) : 0.5,
            looped: !!P.Looped,
            playing: !!P.Playing
          });
          report.sounds++;
        }
        continue;
      }

      if (cls === 'RemoteEvent' || cls === 'BindableEvent') {
        remotes.push({
          id: 'rem_' + Date.now() + '_' + remotes.length,
          name: String(P.Name || cls).slice(0, 48),
          className: cls,
          parentService: rootSvc === 'ReplicatedStorage' ? 'ReplicatedStorage' : 'Workspace'
        });
        continue;
      }

      if (cls === 'Tool' && rootSvc === 'StarterPack') {
        const tName = String(P.Name || 'Tool').slice(0, 32);
        const handleInst = (inst.children || []).find(ch => PART_CLASSES.has(ch.cls) && /^handle$/i.test(ch.props?.Name || ''));
        const hCol = handleInst?.props?.Color3uint8 || handleInst?.props?.Color || BRICK_COLORS[handleInst?.props?.BrickColor] || [148, 163, 184];
        const toolScripts = (inst.children || []).filter(ch => SCRIPT_CLASSES.has(ch.cls) && !ch.props?.Disabled);
        const customId = 'rbxtool_' + customTools.length + '_' + tName.replace(/\W+/g, '_').toLowerCase();
        customTools.push({
          id: customId,
          name: tName,
          iconAssetId: extractAssetId(P.TextureId),
          handleColor: rgbToHex(hCol),
          handleSize: handleInst?.props?.size || handleInst?.props?.Size || [0.6, 2.6, 0.6],
          localScript: toolScripts.find(s => s.cls === 'LocalScript')?.props?.Source || '',
          serverScript: toolScripts.find(s => s.cls === 'Script')?.props?.Source || ''
        });
        starterTools.push(customId);
        report.tools++;
        continue;
      }

      if (GUI_CLASSES.has(cls)) {
        const chain = checkScreenGuiChain(inst);
        if (!chain.valid) continue;

        const gid = 'gui_rbx_' + starterGui.length + '_' + Math.floor(Math.random() * 9999);
        instToGuiId.set(inst, gid);

        const posU = P.Position || { xs: 0, xo: 0, ys: 0, yo: 0 };
        const sizeU = P.Size || { xs: 0, xo: 100, ys: 0, yo: 100 };
        const anchor = P.AnchorPoint || [0, 0];
        const bgCol = P.BackgroundColor3 || P.BackgroundColor3uint8 || BRICK_COLORS[P.BackgroundColor] || [30, 41, 59];
        const bgTrans = P.BackgroundTransparency !== undefined ? Number(P.BackgroundTransparency) : 0;
        const txtCol = P.TextColor3 || P.TextColor3uint8 || [255, 255, 255];
        const borderCol = P.BorderColor3 || [59, 130, 246];
        const borderSize = P.BorderSizePixel !== undefined ? Number(P.BorderSizePixel) : 0;
        const cornerChild = (inst.children || []).find(ch => ch.cls === 'UICorner');
        const strokeChild = (inst.children || []).find(ch => ch.cls === 'UIStroke');
        const radiusPx = cornerChild?.props?.CornerRadius ? (cornerChild.props.CornerRadius.o || 8) : 0;

        const parentGuiId = inst.parentInst && instToGuiId.has(inst.parentInst) ? instToGuiId.get(inst.parentInst) : null;
        const mappedType = (cls === 'TextButton' || cls === 'ImageButton') ? 'TextButton'
          : (cls === 'TextLabel' || cls === 'TextBox') ? 'TextLabel' : 'Frame';
        const hasTextProp = cls === 'TextLabel' || cls === 'TextButton' || cls === 'TextBox';
        const imageAssetId = (cls === 'ImageLabel' || cls === 'ImageButton') ? extractAssetId(P.Image) : '';

        starterGui.push({
          id: gid,
          parentId: parentGuiId,
          type: mappedType,
          rbxClass: cls,
          name: String(P.Name || cls).slice(0, 40),
          udimPos: { xs: r2(posU.xs), xo: Math.round(posU.xo || 0), ys: r2(posU.ys), yo: Math.round(posU.yo || 0) },
          udimSize: { xs: r2(sizeU.xs), xo: Math.round(sizeU.xo || 0), ys: r2(sizeU.ys), yo: Math.round(sizeU.yo || 0) },
          anchorPoint: [r2(anchor[0] || 0), r2(anchor[1] || 0)],
          x: r2((posU.xs || 0) * 100),
          y: r2((posU.ys || 0) * 100),
          w: Math.max(8, Math.round((sizeU.xs || 0) * 1280 + (sizeU.xo || 100))),
          h: Math.max(8, Math.round((sizeU.ys || 0) * 720 + (sizeU.yo || 36))),
          bg: bgTrans >= 0.98 ? 'transparent' : `rgba(${Math.round(bgCol[0])}, ${Math.round(bgCol[1])}, ${Math.round(bgCol[2])}, ${r2(Math.max(0, 1 - bgTrans))})`,
          bgTrans,
          color: rgbToHex(txtCol),
          borderColor: strokeChild?.props?.Color ? rgbToHex(strokeChild.props.Color) : rgbToHex(borderCol),
          borderWidth: strokeChild ? Math.max(1, Math.round(strokeChild.props?.Thickness || 1)) : Math.max(0, Math.min(4, borderSize)),
          borderRadius: radiusPx,
          clips: !!P.ClipsDescendants,
          richText: !!P.RichText,
          imageAssetId,
          fontSize: Math.max(9, Math.min(38, Number(P.TextSize || 14))),
          text: hasTextProp && P.Text !== undefined ? String(P.Text) : '',
          visible: chain.visible,
          selfVisible: P.Visible !== false,
          action: 'none',
          actionParam: '',
          localScript: ''
        });
        if (chain.visible) report.guis++;
        continue;
      }

      if (!PART_CLASSES.has(cls)) continue;
      if (['ServerStorage', 'StarterGui', 'StarterPlayer', 'StarterPack', 'ReplicatedStorage'].includes(rootSvc)) continue;

      const cf = P.CFrame || P.cframe || { pos: P.Position || [0, 2, 0], rot: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
      const size = P.size || P.Size || P.InitialSize || [4, 1.2, 2];
      if (parts.length >= MAX_PARTS) { report.skipped++; continue; }
      if (cls === 'MeshPart' || cls === 'UnionOperation' || cls === 'PartOperation') report.meshes++;

      const partName = String(P.Name || cls).slice(0, 48);
      let shape = 'Block';
      const sh = P.shape !== undefined ? P.shape : P.Shape;
      if (cls === 'WedgePart' || cls === 'CornerWedgePart') shape = 'Wedge';
      else if (cls === 'MeshPart') {
        if (/cone|spike|pyramid/i.test(partName)) shape = 'Cone';
        else if (/sphere|ball|orb/i.test(partName)) shape = 'Sphere';
        else if (/cyl|tube|pipe|wheel|pillar/i.test(partName)) shape = 'Cylinder';
        else if (/wedge|ramp|slope/i.test(partName)) shape = 'Wedge';
      } else if (cls === 'Part') {
        if (sh === 0) shape = 'Sphere';
        else if (sh === 2) shape = 'Cylinder';
        else if (sh === 3 || sh === 4) shape = 'Wedge';
      }

      let meshScale = [1, 1, 1];
      let hasPointLight = false;
      let textureAssetId = extractAssetId(P.TextureID || P.TextureId);
      let decalFace = -1;

      if (inst.children && inst.children.length) {
        const sm = inst.children.find(ch => ch.cls === 'SpecialMesh' || ch.cls === 'CylinderMesh' || ch.cls === 'BlockMesh');
        if (sm) {
          if (sm.props.Scale) meshScale = sm.props.Scale;
          if (!textureAssetId) textureAssetId = extractAssetId(sm.props.TextureId);
          if (sm.cls === 'CylinderMesh') shape = 'Cylinder';
          else if (sm.cls === 'SpecialMesh') {
            const mt = sm.props.MeshType;
            if (mt === 3 || mt === 0) shape = 'Sphere';
            else if (mt === 4) shape = 'Cylinder';
            else if (mt === 2) shape = 'Wedge';
          }
        }
        const dec = inst.children.find(ch => ch.cls === 'Decal' || ch.cls === 'Texture');
        if (dec && !textureAssetId) {
          textureAssetId = extractAssetId(dec.props?.Texture || dec.props?.ColorMap);
          decalFace = dec.props?.Face !== undefined ? Number(dec.props.Face) : 5;
        }
        if (inst.children.some(ch => ch.cls === 'PointLight' || ch.cls === 'SpotLight' || ch.cls === 'SurfaceLight')) {
          hasPointLight = true;
        }
      }

      const R = cf.rot || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      m.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1);
      let sz = [
        Math.max(0.05, size[0] * (meshScale[0] || 1)),
        Math.max(0.05, size[1] * (meshScale[1] || 1)),
        Math.max(0.05, size[2] * (meshScale[2] || 1))
      ];
      if (shape === 'Cylinder' && cls === 'Part') { m.multiply(q); sz = [sz[1], sz[0], sz[2]]; }
      eul.setFromRotationMatrix(m, 'XYZ');

      const col = P.Color3uint8 || P.Color || BRICK_COLORS[P.BrickColor] || [163, 162, 165];
      const isSpawn = cls === 'SpawnLocation' || /^spawnlocation$/i.test(partName);
      if (isSpawn) report.spawns++;
      const beh = isSpawn ? 'SpawnLocation'
        : cls === 'VehicleSeat' ? 'Vehicle'
        : cls === 'TrussPart' ? 'Truss'
        : 'Normal';

      // Find nearest ancestor Model/Folder container in Workspace
      let parentContainerId = null;
      let pWalk = inst.parentInst;
      while (pWalk) {
        if (instToContainerId.has(pWalk)) { parentContainerId = instToContainerId.get(pWalk); break; }
        pWalk = pWalk.parentInst;
      }

      const pid = 'rbx_' + Date.now() + '_' + parts.length;
      instToPartId.set(inst, pid);

      parts.push({
        id: pid,
        parentId: parentContainerId,
        name: partName,
        rbxClass: cls,
        shape,
        position: [r2(cf.pos[0]), r2(cf.pos[1]), r2(cf.pos[2])],
        size: sz.map(r2),
        rotation: [r2(THREE.MathUtils.radToDeg(eul.x)), r2(THREE.MathUtils.radToDeg(eul.y)), r2(THREE.MathUtils.radToDeg(eul.z))],
        color: rgbToHex(col),
        material: MATERIAL_MAP[P.Material] || 'Plastic',
        transparency: Math.min(1, Math.max(0, Number(P.Transparency || 0))),
        anchored: P.Anchored !== false,
        canCollide: P.CanCollide !== false,
        pointLight: hasPointLight,
        textureAssetId,
        decalFace,
        behavior: beh,
        params: beh === 'Vehicle' ? { maxSpeed: Number(P.MaxSpeed) || 56, turnSpeed: Number(P.TurnSpeed) || 2.3 } : {},
        script: '',
        scriptClass: 'Script'
      });
    }

    // Pass 2: Extract Scripts, LocalScripts, and ModuleScripts
    const partById = new Map(parts.map(p => [p.id, p]));
    const guiById = new Map(starterGui.map(g => [g.id, g]));

    for (const inst of instances) {
      if (!SCRIPT_CLASSES.has(inst.cls)) continue;
      const P = inst.props || {};
      const src = String(P.Source ?? P.ScriptSource ?? '');
      const disabled = P.Disabled === true || P.Enabled === false;
      const sName = String(P.Name || inst.cls).slice(0, 48);
      report.scripts++;

      if (inst.parentInst && instToPartId.has(inst.parentInst)) {
        const targetPart = partById.get(instToPartId.get(inst.parentInst));
        if (targetPart && !disabled) {
          targetPart.script = targetPart.script ? (targetPart.script + '\n\n' + src) : src;
          targetPart.scriptClass = inst.cls;
          targetPart.scriptName = sName;
        }
      }

      let parentGuiId = null;
      if (inst.parentInst && instToGuiId.has(inst.parentInst)) {
        parentGuiId = instToGuiId.get(inst.parentInst);
        const gItem = guiById.get(parentGuiId);
        if (gItem && !disabled) gItem.localScript = src;
      }

      const rootSvc = getRootAncestorService(inst);
      if (rootSvc === 'ServerStorage') continue;

      let mappedService = 'Workspace';
      if (inst.cls === 'ModuleScript') {
        mappedService = rootSvc === 'ServerScriptService' ? 'ServerScriptService' : 'ReplicatedStorage';
      } else if (inst.cls === 'LocalScript') {
        mappedService = parentGuiId || rootSvc === 'StarterGui' ? 'StarterGui'
          : rootSvc === 'StarterPack' ? 'StarterPack'
          : 'StarterPlayerScripts';
      } else {
        mappedService = rootSvc === 'ServerScriptService' ? 'ServerScriptService' : 'Workspace';
      }

      scripts.push({
        id: 'scr_' + Date.now() + '_' + scripts.length,
        name: sName,
        className: inst.cls,
        parentService: mappedService,
        parentPartId: (inst.parentInst && instToPartId.get(inst.parentInst)) || null,
        parentGuiId,
        disabled,
        source: src
      });
    }

    report.parts = parts.length;
    return { parts, containers, starterGui, scripts, remotes, sounds, customTools, starterTools, lighting, report };
  }

  function toWorld(instances, fileName, isPlace) {
    const data = extractFullDataModel(instances);
    const { parts, containers, starterGui, scripts, remotes, sounds, customTools, starterTools, lighting, report } = data;

    if (parts.length === 0 && starterGui.length === 0 && scripts.length === 0) {
      throw new Error('Bu dosyada geçerli bir 3D Parça, GUI veya Script bulunamadı.');
    }

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, minZ = Infinity, maxZ = -Infinity;
    for (const p of parts) {
      const ext = Math.max(p.size[0], p.size[1], p.size[2]) * 0.5;
      minX = Math.min(minX, p.position[0] - ext); maxX = Math.max(maxX, p.position[0] + ext);
      minY = Math.min(minY, p.position[1] - ext); maxY = Math.max(maxY, p.position[1] + ext);
      minZ = Math.min(minZ, p.position[2] - ext); maxZ = Math.max(maxZ, p.position[2] + ext);
    }
    if (!isFinite(minX)) { minX = -20; maxX = 20; minY = 0; maxY = 4; minZ = -20; maxZ = 20; }
    const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;

    if (!isPlace && parts.length > 0) {
      const dy = 1 - minY;
      for (const p of parts) p.position = [r2(p.position[0] - cx), r2(p.position[1] + dy), r2(p.position[2] - cz)];
      if (!parts.some(p => p.behavior === 'SpawnLocation')) {
        const front = (maxZ - minZ) / 2 + 14;
        parts.unshift({
          id: 'rbx_base', name: 'Baseplate', shape: 'Block', position: [0, 0, 0],
          size: [Math.max(256, (maxX - minX) * 2), 2, Math.max(256, (maxZ - minZ) * 2)],
          rotation: [0, 0, 0], color: '#334155', material: 'Concrete', transparency: 0,
          anchored: true, canCollide: true, locked: true, behavior: 'Normal', params: {}, script: ''
        });
        parts.push({
          id: 'rbx_spawn', name: 'SpawnLocation', shape: 'Block', position: [0, 1.3, front],
          size: [12, 1, 12], rotation: [0, 0, 0], color: '#64748b', material: 'Plastic', transparency: 0,
          anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: ''
        });
      }
    } else if (!parts.some(p => p.behavior === 'SpawnLocation')) {
      parts.push({
        id: 'rbx_spawn', name: 'SpawnLocation', shape: 'Block', position: [r2(cx), r2(maxY + 3), r2(cz)],
        size: [12, 1, 12], rotation: [0, 0, 0], color: '#64748b', material: 'Plastic', transparency: 0,
        anchored: true, canCollide: true, behavior: 'SpawnLocation', params: {}, script: ''
      });
    }

    report.parts = parts.length;
    const title = String(fileName || 'RobloxPlace').replace(/\.[^.]+$/, '').slice(0, 48) || 'RobloxPlace';
    return {
      meta: {
        id: 'world_rbx_' + Date.now(),
        title,
        author: 'LahmacunStudio',
        category: 'adventure',
        description: `${fileName} (${parts.length} Parça, ${report.guis} Aktif GUI, ${scripts.length} Script).`,
        sky: lighting.sky,
        brightness: lighting.brightness,
        clockTime: lighting.clockTime,
        gravity: 115,
        walkSpeed: 21,
        jumpPower: 52,
        starterTools,
        customTools,
        sounds,
        starterGui,
        quests: []
      },
      containers,
      parts,
      scripts,
      remotes,
      importReport: report
    };
  }

  async function parseAnyInstances(u8) {
    if (ascii(u8.subarray(0, 8)) === '<roblox!') return parseBinary(u8);
    const text = new TextDecoder().decode(u8);
    if (!/<roblox/i.test(text.slice(0, 800))) {
      throw new Error('Geçerli bir Roblox (.rbxl / .rbxm / .rbxlx / .rbxmx) dosyası değil.');
    }
    return parseXml(text);
  }

  async function importBytes(fileName, buf) {
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    if ((ext === 'gma' || ext === 'bsp') && window.GmaImport) {
      return window.GmaImport.importBytes(fileName, buf);
    }
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const isPlace = ext === 'rbxl' || ext === 'rbxlx';
    const instances = await parseAnyInstances(u8);
    return toWorld(instances, fileName, isPlace);
  }

  async function importModelParts(fileName, buf, targetPos = [0, 1, 0]) {
    const ext = String(fileName || '').split('.').pop().toLowerCase();
    if ((ext === 'gma' || ext === 'bsp') && window.GmaImport) {
      const w = await window.GmaImport.importBytes(fileName, buf);
      return { parts: w.parts || [], starterGui: [], scripts: w.scripts || [], remotes: [], report: w.importReport };
    }
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    const instances = await parseAnyInstances(u8);
    const data = extractFullDataModel(instances);
    const { parts, containers, starterGui, scripts, remotes, customTools, sounds, report } = data;
    if (parts.length === 0 && starterGui.length === 0 && scripts.length === 0) {
      throw new Error('Model dosyasında parça, GUI veya script bulunamadı.');
    }
    if (parts.length > 0) {
      let minX = Infinity, maxX = -Infinity, minY = Infinity, minZ = Infinity, maxZ = -Infinity;
      for (const p of parts) {
        const ext2 = Math.max(p.size[0], p.size[1], p.size[2]) * 0.5;
        minX = Math.min(minX, p.position[0] - ext2); maxX = Math.max(maxX, p.position[0] + ext2);
        minY = Math.min(minY, p.position[1] - p.size[1] * 0.5);
        minZ = Math.min(minZ, p.position[2] - ext2); maxZ = Math.max(maxZ, p.position[2] + ext2);
      }
      const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
      const tx = targetPos[0] || 0, ty = targetPos[1] ?? 1, tz = targetPos[2] || 0;
      for (const p of parts) {
        p.position = [r2(p.position[0] - cx + tx), r2(p.position[1] - minY + ty), r2(p.position[2] - cz + tz)];
      }
    }
    report.parts = parts.length;
    return { parts, containers, starterGui, scripts, remotes, customTools, sounds, report };
  }

  function escXml(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function hexToRgb01(hex) {
    const clean = String(hex || '#94a3b8').replace('#', '');
    const v = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16) || 0x94a3b8;
    return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
  }

  function partToXmlItem(p, idx) {
    const cls = p.behavior === 'SpawnLocation' ? 'SpawnLocation'
      : p.behavior === 'Vehicle' ? 'VehicleSeat'
      : p.shape === 'Wedge' ? 'WedgePart' : 'Part';
    const shapeToken = p.shape === 'Sphere' ? 0 : p.shape === 'Cylinder' ? 2 : 1;
    const eul = new THREE.Euler(THREE.MathUtils.degToRad(p.rotation?.[0] || 0), THREE.MathUtils.degToRad(p.rotation?.[1] || 0), THREE.MathUtils.degToRad(p.rotation?.[2] || 0), 'XYZ');
    const el = new THREE.Matrix4().makeRotationFromEuler(eul).elements;
    const [cr, cg, cb] = hexToRgb01(p.color);
    const matEnum = REVERSE_MATERIAL_MAP[p.material] || 256;
    const childScriptXml = p.script && p.script.trim()
      ? `<Item class="${escXml(p.scriptClass || 'Script')}" referent="RBXSCR_${idx}"><Properties><string name="Name">${escXml(p.scriptName || 'Script')}</string><ProtectedString name="Source"><![CDATA[${String(p.script).replace(/]]>/g, ']]]]><![CDATA[>')}]]></ProtectedString></Properties></Item>`
      : '';
    return `<Item class="${cls}" referent="RBXPART_${idx}">
      <Properties>
        <string name="Name">${escXml(p.name || 'Part')}</string>
        <bool name="Anchored">${p.anchored !== false ? 'true' : 'false'}</bool>
        <bool name="CanCollide">${p.canCollide !== false ? 'true' : 'false'}</bool>
        <float name="Transparency">${Number(p.transparency || 0)}</float>
        <token name="Material">${matEnum}</token>
        ${cls === 'Part' ? `<token name="shape">${shapeToken}</token>` : ''}
        <Color3 name="Color"><R>${r2(cr)}</R><G>${r2(cg)}</G><B>${r2(cb)}</B></Color3>
        <Vector3 name="size"><X>${r2(p.size?.[0] || 4)}</X><Y>${r2(p.size?.[1] || 1)}</Y><Z>${r2(p.size?.[2] || 4)}</Z></Vector3>
        <CoordinateFrame name="CFrame">
          <X>${r2(p.position?.[0] || 0)}</X><Y>${r2(p.position?.[1] || 0)}</Y><Z>${r2(p.position?.[2] || 0)}</Z>
          <R00>${r2(el[0])}</R00><R01>${r2(el[4])}</R01><R02>${r2(el[8])}</R02>
          <R10>${r2(el[1])}</R10><R11>${r2(el[5])}</R11><R12>${r2(el[9])}</R12>
          <R20>${r2(el[2])}</R20><R21>${r2(el[6])}</R21><R22>${r2(el[10])}</R22>
        </CoordinateFrame>
      </Properties>
      ${childScriptXml}
    </Item>`;
  }

  function exportRbxlx(worldData) {
    const parts = worldData?.parts || [];
    const guis = worldData?.meta?.starterGui || [];
    const scripts = (worldData?.scripts || []).filter(s => !s.parentPartId && !s.parentGuiId);
    const remotes = worldData?.remotes || [];
    const wsScripts = scripts.filter(s => s.parentService === 'Workspace');
    const sssScripts = scripts.filter(s => s.parentService === 'ServerScriptService');
    const rsScripts = scripts.filter(s => s.parentService === 'ReplicatedStorage');
    const spsScripts = scripts.filter(s => s.parentService === 'StarterPlayerScripts' || s.parentService === 'StarterCharacterScripts');

    const renderScriptItems = (arr, prefix) => arr.map((s, i) => `
      <Item class="${escXml(s.className || 'Script')}" referent="${prefix}_${i}">
        <Properties>
          <string name="Name">${escXml(s.name || s.className || 'Script')}</string>
          <bool name="Disabled">${s.disabled ? 'true' : 'false'}</bool>
          <ProtectedString name="Source"><![CDATA[${String(s.source || '').replace(/]]>/g, ']]]]><![CDATA[>')}]]></ProtectedString>
        </Properties>
      </Item>`).join('\n');

    const guiXml = guis.map((g, i) => {
      const cls = g.type === 'TextButton' ? 'TextButton' : g.type === 'TextLabel' ? 'TextLabel' : 'Frame';
      const up = g.udimPos || { xs: (g.x || 5) / 100, xo: 0, ys: (g.y || 15) / 100, yo: 0 };
      const us = g.udimSize || { xs: 0, xo: g.w || 180, ys: 0, yo: g.h || 42 };
      const [tr, tg, tb] = hexToRgb01(g.color || '#ffffff');
      const lsXml = g.localScript && g.localScript.trim()
        ? `<Item class="LocalScript" referent="RBXGUISCR_${i}"><Properties><string name="Name">LocalScript</string><ProtectedString name="Source"><![CDATA[${String(g.localScript).replace(/]]>/g, ']]]]><![CDATA[>')}]]></ProtectedString></Properties></Item>`
        : '';
      return `<Item class="${cls}" referent="RBXGUI_${i}">
        <Properties>
          <string name="Name">${escXml(g.name || cls)}</string>
          <bool name="Visible">${g.visible !== false ? 'true' : 'false'}</bool>
          <UDim2 name="Position"><XS>${r2(up.xs)}</XS><XO>${Math.round(up.xo || 0)}</XO><YS>${r2(up.ys)}</YS><YO>${Math.round(up.yo || 0)}</YO></UDim2>
          <UDim2 name="Size"><XS>${r2(us.xs)}</XS><XO>${Math.round(us.xo || 180)}</XO><YS>${r2(us.ys)}</YS><YO>${Math.round(us.yo || 42)}</YO></UDim2>
          <Color3 name="TextColor3"><R>${r2(tr)}</R><G>${r2(tg)}</G><B>${r2(tb)}</B></Color3>
          <string name="Text">${escXml(g.text || '')}</string>
          <float name="TextSize">${Number(g.fontSize || 14)}</float>
        </Properties>
        ${lsXml}
      </Item>`;
    }).join('\n');

    const clockTime = worldData?.meta?.sky === 'night' ? 0 : worldData?.meta?.sky === 'sunset' ? 18 : 14;
    return `<?xml version="1.0" encoding="utf-8"?>
<roblox xmlns:xmime="http://www.w3.org/2005/05/xmlmime" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://www.roblox.com/roblox.xsd" version="4">
  <External>null</External><External>nil</External>
  <Item class="Workspace" referent="RBXWORKSPACE">
    <Properties><string name="Name">Workspace</string><float name="Gravity">${Number(worldData?.meta?.gravity || 196.2)}</float></Properties>
    ${parts.map((p, i) => partToXmlItem(p, i)).join('\n')}
    ${renderScriptItems(wsScripts, 'RBXWSSCR')}
  </Item>
  <Item class="Lighting" referent="RBXLIGHTING">
    <Properties><string name="Name">Lighting</string><float name="Brightness">${Number(worldData?.meta?.brightness || 1.35)}</float><float name="ClockTime">${clockTime}</float></Properties>
  </Item>
  <Item class="ReplicatedStorage" referent="RBXREPSTORAGE">
    <Properties><string name="Name">ReplicatedStorage</string></Properties>
    ${remotes.map((rm, i) => `<Item class="${escXml(rm.className || 'RemoteEvent')}" referent="RBXREM_${i}"><Properties><string name="Name">${escXml(rm.name)}</string></Properties></Item>`).join('\n')}
    ${renderScriptItems(rsScripts, 'RBXRSSCR')}
  </Item>
  <Item class="ServerScriptService" referent="RBXSSS">
    <Properties><string name="Name">ServerScriptService</string></Properties>
    ${renderScriptItems(sssScripts, 'RBXSSSSCR')}
  </Item>
  <Item class="StarterGui" referent="RBXSTARTERGUI">
    <Properties><string name="Name">StarterGui</string></Properties>
    <Item class="ScreenGui" referent="RBXSCREENGUI_MAIN">
      <Properties><string name="Name">MainScreenGui</string></Properties>
      ${guiXml}
    </Item>
  </Item>
  <Item class="StarterPlayer" referent="RBXSTARTERPLAYER">
    <Properties><string name="Name">StarterPlayer</string></Properties>
    <Item class="StarterPlayerScripts" referent="RBXSPS"><Properties><string name="Name">StarterPlayerScripts</string></Properties>${renderScriptItems(spsScripts, 'RBXSPSSCR')}</Item>
  </Item>
</roblox>`;
  }

  window.RbxImport = { importBytes, importModelParts, exportRbxlx };
})();
