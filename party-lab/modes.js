export const modes={
 race:{title:'彩虹氣象局',hint:'穿正字門，越過七個氣象區',limit:210,load:()=>import('./race.js')},
 memory:{title:'月夜蓮池',hint:'記住詞語，再聽音站到正確的蓮台',limit:88,load:()=>import('./memory.js')},
 hunt:{title:'飛行郵差',hint:'跟箭頭找字，依序集齊，回郵局交件',limit:120,load:()=>import('./hunt.js')}
}
