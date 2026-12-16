const steps={
 hunt:['跟箭頭，按次序碰字牌','看頂部的 ✓，集齊字送回紅郵局'],
 race:['跳過欄架，找正字門','飛撲過空隙，小心對手撞過來'],
 memory:['記住三個詞語的位置','聽讀音，跑到對應的蓮台'],
 goal:['繞到球後，推進正字門','擋住來球，飛撲搶最後一腳'],
 rain:['讀糖果上的詞語','左右移動，搶到正字下方'],
 beat:['看列車上的詞語','正字站穩，錯字到線時跳起'],
 river:['避開橫過的龍舟','跑到對岸，選字填空'],
 paint:['每行踩一個正字','點亮三朵煙花，搶先完成'],
 cliff:['跑上正字台，守到揭曉','飛撲撞開對手，小心熔岩'],
 ring:['踩正字圈充能','滑近星星，搶佔最近位置']
}
export function tutorial(mode,title){
 const panel=document.getElementById('lesson')
 panel.innerHTML='<small>星嶼派對　/　玩法示範</small><h2>'+title+'</h2>'+steps[mode].map((s,i)=>'<p><b>'+(i+1)+'</b>'+s+'</p>').join('')+'<strong>左手移動　右手跳躍 / 飛撲</strong><i></i>'
}
