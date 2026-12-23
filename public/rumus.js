// Rumus 8 distribusi probabilitas
const LG=x=>{if(x<.5)return Math.log(Math.PI/Math.sin(Math.PI*x))-LG(1-x);x-=1;const c=[.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];let a=c[0];for(let i=1;i<9;i++)a+=c[i]/(x+i);const t=x+7.5;return .5*Math.log(2*Math.PI)+(x+.5)*Math.log(t)-t+Math.log(a)};
const lnC=(n,k)=>LG(n+1)-LG(k+1)-LG(n-k+1);
// gamma reguler P(a,x): deret untuk x kecil, pecahan lanjut untuk x besar
function gammaP(a,x){if(x<=0)return 0;const f=Math.exp(-x+a*Math.log(x)-LG(a));
if(x<a+1){let t=1/a,s=t;for(let n=1;n<2000;n++){t*=x/(a+n);s+=t;if(t<s*1e-15)break}return s*f}
let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<2000;i++){const an=-i*(i-a);b+=2;d=an*d+b;d=1/(Math.abs(d)<1e-300?1e-300:d);c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;const m=d*c;h*=m;if(Math.abs(m-1)<1e-15)break}return 1-f*h}
function betaI(x,a,b){if(x<=0)return 0;if(x>=1)return 1;if(x>(a+1)/(a+b+2))return 1-betaI(1-x,b,a);
const z=v=>Math.abs(v)<1e-300?1e-300:v;let c=1,d=1/z(1-(a+b)*x/(a+1)),h=d;
for(let m=1;m<500;m++){let old=h;for(const an of[m*(b-m)*x/((a+2*m-1)*(a+2*m)),-(a+m)*(a+b+m)*x/((a+2*m)*(a+2*m+1))]){d=1/z(1+an*d);c=z(1+an/c);h*=d*c}if(Math.abs(h-old)<1e-15*Math.abs(h))break}
return h*Math.exp(LG(a+b)-LG(a)-LG(b)+a*Math.log(x)+b*Math.log(1-x))/a}
const R=Math.random;
const rN=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());
function rG(a){if(a<1)return rG(a+1)*Math.pow(R(),1/a);const d=a-1/3,c=1/Math.sqrt(9*d);for(;;){const x=rN(),v=Math.pow(1+c*x,3);if(v>0&&Math.log(R())<x*x/2+d-d*v+d*Math.log(v))return d*v}}
const f=v=>v!==0&&Math.abs(v)<1e-4?v.toExponential(3):String(+v.toFixed(4));
const isInt=Number.isInteger;
const D={
binomial:{n:"Binomial",d:1,i:"Jumlah sukses dari n percobaan independen.",p:[["n","Jumlah percobaan n",6],["p","Peluang sukses p",.25]],k:2,
ok:o=>isInt(o.n)&&o.n>=1&&o.n<=1000&&o.p>0&&o.p<1||"n bilangan bulat 1–1000, p di antara 0 dan 1.",
lo:o=>0,hi:o=>o.n,pm:(k,o)=>Math.exp(lnC(o.n,k)+k*Math.log(o.p)+(o.n-k)*Math.log(1-o.p)),m:o=>o.n*o.p,v:o=>o.n*o.p*(1-o.p),
F:"P(X=k) = C(n,k) · pᵏ · (1−p)ⁿ⁻ᵏ",S:(k,o)=>`C(${o.n},${k}) · ${o.p}^${k} · (1−${o.p})^${o.n-k} = ${f(Math.exp(lnC(o.n,k)))} · ${f(o.p**k)} · ${f((1-o.p)**(o.n-k))}`,
M:"μ = n·p ; σ² = n·p·(1−p)",r:o=>{let s=0;for(let i=0;i<o.n;i++)s+=R()<o.p;return s}},
hipergeometrik:{n:"Hipergeometrik",d:1,i:"Jumlah sukses saat sampel diambil tanpa pengembalian.",p:[["N","Ukuran populasi N",20],["K","Sukses dalam populasi S",8],["n","Ukuran sampel n",5]],k:3,
ok:o=>[o.N,o.K,o.n].every(isInt)&&o.N>=2&&o.N<=10000&&o.K>=0&&o.K<=o.N&&o.n>=1&&o.n<=o.N||"Semua bilangan bulat: 2 ≤ N ≤ 10000, 0 ≤ S ≤ N, 1 ≤ n ≤ N.",
lo:o=>Math.max(0,o.n-(o.N-o.K)),hi:o=>Math.min(o.n,o.K),pm:(k,o)=>Math.exp(lnC(o.K,k)+lnC(o.N-o.K,o.n-k)-lnC(o.N,o.n)),m:o=>o.n*o.K/o.N,v:o=>o.n*o.K/o.N*(1-o.K/o.N)*(o.N-o.n)/(o.N-1),
F:"P(X=k) = C(S,k) · C(N−S, n−k) / C(N,n)",S:(k,o)=>`C(${o.K},${k}) · C(${o.N-o.K},${o.n-k}) / C(${o.N},${o.n}) = ${f(Math.exp(lnC(o.K,k)))} · ${f(Math.exp(lnC(o.N-o.K,o.n-k)))} / ${f(Math.exp(lnC(o.N,o.n)))}`,
M:"μ = n·S/N ; σ² = n·(S/N)·(1−S/N)·(N−n)/(N−1)",r:o=>{let K=o.K,N=o.N,s=0;for(let i=0;i<o.n;i++,N--)if(R()*N<K){s++;K--}return s}},
geometrik:{n:"Geometrik",d:1,i:"Nomor percobaan saat sukses pertama terjadi (k mulai dari 1).",p:[["p","Peluang sukses p",.2]],k:3,
ok:o=>o.p>=.01&&o.p<1||"p harus 0,01 sampai kurang dari 1.",
lo:o=>1,hi:o=>Infinity,pm:(k,o)=>o.p*(1-o.p)**(k-1),m:o=>1/o.p,v:o=>(1-o.p)/o.p**2,
F:"P(X=k) = (1−p)ᵏ⁻¹ · p",S:(k,o)=>`(1−${o.p})^${k-1} · ${o.p}`,M:"μ = 1/p ; σ² = (1−p)/p²",r:o=>Math.floor(Math.log(1-R())/Math.log(1-o.p))+1},
poisson:{n:"Poisson",d:1,i:"Jumlah kejadian dalam satu interval waktu atau ruang.",p:[["l","Rata-rata per interval λ",5]],k:2,
ok:o=>o.l>0&&o.l<=200||"λ harus lebih dari 0 dan paling besar 200.",
lo:o=>0,hi:o=>Infinity,pm:(k,o)=>Math.exp(k*Math.log(o.l)-o.l-LG(k+1)),m:o=>o.l,v:o=>o.l,
F:"P(X=k) = λᵏ · e^(−λ) / k!",S:(k,o)=>`${o.l}^${k} · e^(−${o.l}) / ${k}!`,M:"μ = λ ; σ² = λ",r:o=>{const L=Math.exp(-o.l);let k=0,q=R();while(q>L){k++;q*=R()}return k}},
uniform:{n:"Uniform",i:"Semua nilai antara a dan b sama mungkin.",p:[["a","Batas bawah a",70],["b","Batas atas b",90]],x:[75,85],
ok:o=>o.b>o.a||"b harus lebih besar dari a.",
pdf:(x,o)=>x>=o.a&&x<=o.b?1/(o.b-o.a):0,cdf:(x,o)=>Math.min(1,Math.max(0,(x-o.a)/(o.b-o.a))),range:o=>[o.a-(o.b-o.a)*.2,o.b+(o.b-o.a)*.2],m:o=>(o.a+o.b)/2,v:o=>(o.b-o.a)**2/12,
F:"f(x) = 1/(b−a) ; F(x) = (x−a)/(b−a), untuk a ≤ x ≤ b",S:(x,o)=>x<=o.a?"x ≤ a, jadi F(x) = 0":x>=o.b?"x ≥ b, jadi F(x) = 1":`(${x} − ${o.a}) / (${o.b} − ${o.a})`,M:"μ = (a+b)/2 ; σ² = (b−a)²/12",r:o=>o.a+R()*(o.b-o.a)},
normal:{n:"Normal",i:"Kurva lonceng simetris di sekitar rata-rata.",p:[["mu","Rata-rata μ",4200],["sd","Standar deviasi σ",225]],x:[3900,4600],
ok:o=>o.sd>0||"σ harus lebih dari 0.",
pdf:(x,o)=>Math.exp(-(((x-o.mu)/o.sd)**2)/2)/(o.sd*Math.sqrt(2*Math.PI)),cdf:(x,o)=>{const z=(x-o.mu)/o.sd;return .5+Math.sign(z)*.5*gammaP(.5,z*z/2)},range:o=>[o.mu-4*o.sd,o.mu+4*o.sd],m:o=>o.mu,v:o=>o.sd**2,
F:"f(x) = 1/(σ√2π) · e^(−(x−μ)²/2σ²) ; Z = (x−μ)/σ",S:(x,o)=>`Z = (${x} − ${o.mu}) / ${o.sd} = ${f((x-o.mu)/o.sd)}, lalu baca Φ(Z)`,M:"μ dan σ² = σ·σ",r:o=>o.mu+o.sd*rN()},
gamma:{n:"Gamma",i:"Waktu tunggu sampai kejadian ke-α (β = parameter skala).",p:[["a","Bentuk α",3],["b","Skala β",2]],x:[2,8],
ok:o=>o.a>0&&o.a<=200&&o.b>0||"0 < α ≤ 200 dan β > 0.",
pdf:(x,o)=>x>0?Math.exp((o.a-1)*Math.log(x)-x/o.b-LG(o.a)-o.a*Math.log(o.b)):0,cdf:(x,o)=>gammaP(o.a,x/o.b),range:o=>[0,o.a*o.b+5*Math.sqrt(o.a)*o.b],m:o=>o.a*o.b,v:o=>o.a*o.b**2,
F:"f(x) = x^(α−1) · e^(−x/β) / (Γ(α)·β^α), x > 0",S:(x,o)=>x<=0?"x ≤ 0, jadi F(x) = 0":`γ(α, x/β)/Γ(α) = P(${o.a}, ${f(x/o.b)}) (fungsi gamma tak lengkap, dihitung numerik)`,M:"μ = α·β ; σ² = α·β²",r:o=>rG(o.a)*o.b},
beta:{n:"Beta",i:"Nilai proporsi antara 0 dan 1.",p:[["a","Parameter α",2],["b","Parameter β",5]],x:[.2,.5],
ok:o=>o.a>0&&o.b>0&&o.a<=200&&o.b<=200||"α dan β di atas 0, paling besar 200.",
pdf:(x,o)=>x>0&&x<1?Math.exp(LG(o.a+o.b)-LG(o.a)-LG(o.b)+(o.a-1)*Math.log(x)+(o.b-1)*Math.log(1-x)):0,cdf:(x,o)=>betaI(x,o.a,o.b),range:o=>[0,1],m:o=>o.a/(o.a+o.b),v:o=>o.a*o.b/((o.a+o.b)**2*(o.a+o.b+1)),
F:"f(x) = x^(α−1)·(1−x)^(β−1) / B(α,β), 0 < x < 1",S:(x,o)=>x<=0?"x ≤ 0, jadi F(x) = 0":x>=1?"x ≥ 1, jadi F(x) = 1":`I_${x}(${o.a}, ${o.b}) (fungsi beta tak lengkap, dihitung numerik)`,M:"μ = α/(α+β) ; σ² = αβ/((α+β)²(α+β+1))",r:o=>{const x=rG(o.a),y=rG(o.b);return x+y?x/(x+y):+(R()<o.a/(o.a+o.b))}}
};
// jumlah pmf dari batas bawah sampai k
function cum(d,o,k){k=Math.min(Math.floor(k),d.hi(o));let s=0;for(let i=d.lo(o);i<=k;i++)s+=d.pm(i,o);return Math.min(1,s)}
function solve(d,o,q,a,b){
 if(d.d){const P=k=>k<d.lo(o)||k>d.hi(o)?0:d.pm(k,o);
  return q=="lt"?cum(d,o,a-1):q=="eq"?P(a):q=="le"?cum(d,o,a):q=="ge"?Math.max(0,1-cum(d,o,a-1)):Math.max(0,cum(d,o,b)-cum(d,o,a-1))}
 return q=="le"?d.cdf(a,o):q=="ge"?1-d.cdf(a,o):d.cdf(b,o)-d.cdf(a,o)}
