/* Color de club: se acepta cualquiera y se ajusta solo lo necesario para que se lea. */
const rgb=(h:string)=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=(c:number[])=>'#'+c.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('').toUpperCase();
export const luz=(h:string)=>{const[r,g,b]=rgb(h).map(v=>v/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*r!+.7152*g!+.0722*b!};
export const contraste=(a:string,b:string)=>{const[x,y]=[luz(a),luz(b)].sort((m,n)=>n-m);return(x!+.05)/(y!+.05)};
export const valido=(h:string)=>/^#[0-9a-f]{6}$/i.test(h);
export const mezcla=(a:string,b:string,t:number)=>{const A=rgb(a),B=rgb(b);return hex(A.map((v,i)=>v+(B[i]!-v)*t))};
/** Aclara el color hasta llegar a 4,5:1 sobre el fondo. */
export function legible(h:string,fondo:string){let c=valido(h)?h:'#FF572E';for(let i=0;i<20&&contraste(c,fondo)<4.5;i++)c=mezcla(c,'#FFFFFF',.1);return c}
export const tinta=(h:string)=>contraste(h,'#080A0D')>=contraste(h,'#F6F7FA')?'#080A0D':'#F6F7FA';
