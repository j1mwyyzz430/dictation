const extra=(title,hint,limit,sub)=>({title,hint,limit,sub,count:8,load:()=>import('./festival.js?v=101')})
export const modes={
 hunt:{title:'飛行郵差',hint:'跟箭頭取字，集齊後回紅色郵局',limit:120,sub:'依次取字 · 送信',count:4,load:()=>import('./hunt.js?v=10')},
 race:{title:'彩虹氣象局',hint:'跳過欄架，穿過正字門',limit:210,sub:'七區競速 · 闖正字門',count:7,load:()=>import('./race.js?v=10')},
 memory:{title:'月夜蓮池',hint:'記住詞語，再聽音站到正確的蓮台',limit:88,sub:'聽音記憶 · 蓮台求生',count:8,load:()=>import('./memory.js')},
 rain:extra('棉花糖雨','左右移動，接住正字糖果',56,'左右移動 · 接正字'),
 goal:extra('海獅盃','搶同一個球，射入正字門。飛撲可截球',88,'控球射門 · 辨正字'),
 paint:extra('煙花印工房','每行踩一個正字，點亮三朵煙花',80,'自由走位 · 蓋印'),
 beat:extra('節拍快車','列車到線時，正字站穩，錯字才跳',48,'看準跳躍 · 判錯字'),
 river:extra('端午渡頭','避開龍舟，到對岸補回缺字',88,'穿越船陣 · 補缺字')
,
 cliff:{title:'熔岩王座',hint:'站上正字台，飛撲撞開對手，別掉進熔岩',sub:'搶位 · 守正字台',count:8,limit:66,load:()=>import('./cliff.js?v=10')},
 ring:{title:'追星冰場',hint:'先踩正字圈充能，再滑近星星搶分',sub:'冰上追逐 · 奪星',count:8,limit:66,load:()=>import('./ring.js?v=10')}
}
