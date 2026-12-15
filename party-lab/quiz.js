// 第一欄為正字。小六依據六年級上學期中文第五次默書範圍（一）全部十二詞。
// 兩級正字及干擾字取自賽車 race.html terms/wrong、vocab6，手選干擾字。
const banks={
6:[
['綽綽有餘','卓卓有餘','綽掉有餘'],
['接待','接侍','按待'],
['趾高氣揚','指高氣揚','趾高氣楊'],
['神色自若','神色自苦','伸色自若'],
['傲慢','傲漫','傲幔'],
['嚴肅','嚴蕭','嚴嘯'],
['假裝','暇裝','假壯'],
['若無其事','若無期事','若無其是'],
['洋洋得意','洋洋得義','洋洋德意'],
['自討沒趣','自討沒取','自付沒趣'],
['故意','固意','故義'],
['面不改色','面不改邑','面不收色']],
4:[
['限制','很制','限製'],
['溝通','購通','溝痛'],
['規劃','觀劃','規劍'],
['瀏覽','流覽','瀏監'],
['專題','轉題','專提'],
['視野','示野','視墅'],
['資料','姿料','資科'],
['障礙','章礙','障疑'],
['研究','形究','研窮'],
['擴闊','礦闊','擴活']]
}
function shuffle(items){
 for(let i=items.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[items[i],items[j]]=[items[j],items[i]]
 }
 return items
}
// Generate once on the host and distribute the same deck to all players.
export function getQuestions(grade){
 const bank=banks[grade]
 if(!Array.isArray(bank)) throw new RangeError('請選擇四或六年級')
 return shuffle(bank.map(row=>{
   const options=shuffle([...row])
   return {options,answer:options.indexOf(row[0])}
 }))
}
