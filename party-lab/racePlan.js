export const zones=[
 ['晨光跑道','跳過彩虹欄架',0x35c5ee,0x356adb],
 ['雷鳴谷','看準空隙避開擺錘',0xbca1fc,0x744cbf],
 ['送風站','順着綠帶加速',0x50d7b1,0x1298ae],
 ['雙虹橋','左橋穩健，右橋加速',0xf9aa53,0xe65b60],
 ['浮雲碼頭','站上移動雲台過河',0x60bdff,0x4456b8],
 ['冰雹坡','側移閃避滾球',0xb4e9ff,0x16a6cc],
 ['日出塔','踩黃色彈床飛越斷橋',0xff87b3,0xb44191]
]
const {sin,cos,PI,min,max}=Math
export const finish=784
export const gates=zones.map((_,i)=>i*112+92)
export const index=z=>max(0,min(6,Math.floor(z/112)))
export function center(z){
 if(z<0||z>=784)return 0
 let k=index(z),a=z-k*112
 return [10,-13,14,0,0,-11,8][k]*(1-cos(PI*2*a/112))
}
export const level=z=>{
 let k=index(z),a=max(0,min(112,z-k*112))
 return [0,0,8,0,0,0,-7][k]+[0,8,-8,0,0,-7,7][k]*min(1,a/72)
}
export const hurdles=[17,36,54,70,252,291,383,410,702]
export const swings=[126,140,154,168,182,739]
export const bridges=[468,488,508]
export const trampolines=[684,716,750]
export const shuttle=(z,t)=>5*sin(t*1.35+z)
export const angle=(z,t)=>1.1*sin(t*1.8+z)
export const orb=(i,t)=>{
 let z=626-((t*10+i*15)%58)
 return {z,x:center(z)+5.6*sin(i*2.2+t*.75)}
}
