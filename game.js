// ゲーム本体。60分の1秒を1フレームとして進める
'use strict';
const $=i=>document.getElementById(i);
let bindCv=null; // 描く先を取り替えたとき、なぞる操作をつけ直す
const ICON={
 goutyoku:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M54 69 46 81 43 94 H36 M59 69 71 80 77 94 H84"/><path stroke-width="6.75" d="M53 50 44 59 50 65 M62 50 H85"/><path stroke-width="2.4" d="M82 40 H96"/></g><g fill="currentColor"><path d="M53 46 Q59 44 65 48 L64 68 Q63 74 57 74 L51 72 Q48 70 49 65 L49 52 Q49 48 53 46Z"/><circle cx="57" cy="35" r="7"/><path transform="translate(85 50)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 juwa:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M55 70 43 81 39 95 H32 M61 71 73 82 79 95 H86"/><path stroke-width="6.75" d="M47 52 Q39 56 32 64 L28 65 M54 51 Q63 64 69 62 L76 56"/><path stroke-width="2.4" d="M75 35 Q94 37 97 51 Q100 62 89 70"/></g><g fill="currentColor"><path d="M47 48 Q52 45 57 49 L64 65 Q67 73 60 75 L55 76 Q50 76 48 70 L43 56 Q41 51 47 48Z"/><circle cx="49" cy="37" r="7"/><path transform="translate(76 56) rotate(-42)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 kyobo:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M45 74 39 86 28 90 M51 75 72 78 79 94 H88"/><path stroke-width="6.75" d="M60 56 48 49 48 39 M65 58 75 66 88 62"/><path stroke-width="2.4" d="M32 51 37 53 M28 60 36 62"/></g><g fill="currentColor"><path d="M61 52 Q68 52 72 58 L66 65 54 77 Q49 82 42 78 L40 75 Q38 72 42 67 L55 55 Q57 53 61 52Z"/><circle cx="69" cy="43" r="7"/><path transform="translate(48 39) rotate(-104)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 mushin:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M58 71 52 82 47 95 H41 M64 71 71 82 72 95 H79"/><path stroke-width="6.75" d="M60 49 53 60 49 73 M69 50 76 59 72 67"/></g><g fill="currentColor"><path d="M61 45 Q66 44 71 48 Q73 51 72 55 L68 72 Q67 76 61 76 L57 75 Q53 74 54 69 L56 51 Q57 46 61 45Z"/><circle cx="65" cy="34" r="7"/><path transform="translate(72 67) rotate(70)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 jo:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M58 70 47 81 42 96 H36 M66 70 77 81 83 96 H90"/><path stroke-width="6.75" d="M57 50 46 60 37 56 M69 50 78 58 87 52"/><path stroke-width="2.4" d="M30 69 Q36 75 43 75 M83 41 H94"/></g><g fill="currentColor"><path d="M59 45 Q64 43 69 46 Q73 48 72 53 L70 69 Q69 75 63 75 H59 Q54 74 54 69 L54 52 Q54 47 59 45Z"/><circle cx="63" cy="34" r="7"/><path transform="translate(87 52) rotate(-30)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 kai:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M54 70 46 83 43 96 H36 M60 70 73 80 76 96 H85"/><path stroke-width="6.75" d="M54 51 47 61 61 64 M66 51 78 58 84 47"/><path stroke-width="2.4" d="M89 38 H96 V62"/></g><g fill="currentColor"><path d="M55 46 Q60 44 67 46 Q71 47 71 53 L66 70 Q64 76 58 75 L53 74 Q49 73 50 68 L50 53 Q50 48 55 46Z"/><circle cx="59" cy="35" r="7"/><path transform="translate(61 64) rotate(7)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 shin:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M59 70 49 81 44 95 H37 M66 70 77 81 82 95 H89"/><path stroke-width="6.75" d="M58 51 Q48 55 44 54 L36 48 M69 51 Q76 61 81 63 H84"/><path stroke-width="2.4" d="M28 67 Q22 58 26 49 Q29 41 39 37 M89 42 Q105 48 108 59 Q111 69 101 77"/></g><g fill="currentColor"><path d="M59 46 Q64 44 70 47 Q73 49 72 54 L69 70 Q68 75 63 75 H59 Q54 74 55 69 L55 51 Q55 48 59 46Z"/><circle cx="64" cy="34" r="7"/><path transform="translate(84 63) rotate(9)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 kaien:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M42 77 36 87 34 96 H29 M47 77 68 81 70 96 H79"/><path stroke-width="6.75" d="M53 61 66 70 76 61 M58 62 72 60 74 52"/><path stroke-width="2.4" d="M93 35 C107 45 110 67 87 80 M96 49 C101 58 98 67 91 71"/></g><g fill="currentColor"><path d="M54 58 Q61 57 65 62 L61 71 52 80 Q48 84 42 81 L38 78 Q35 75 39 70 L49 61 Q51 59 54 58Z"/><circle cx="58" cy="48" r="7"/><path transform="translate(76 61) rotate(95)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/><circle cx="81" cy="35" r="7.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="81" cy="35" r="2.5"/></g>`,
 galibar:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M57 74 53 88 56 103 H63 M60 72 78 62 97 49 101 43"/><path stroke-width="6.75" d="M50 52 37 60 28 52 M52 51 62 62 73 55"/></g><g fill="currentColor"><path d="M44 47Q51 44 57 49L64 68 60 77Q55 81 50 77L43 56Z"/><circle cx="49" cy="36" r="7"/><path transform="translate(27 51) rotate(-118)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/><rect x="76" y="80" width="11" height="11" rx="1.5" transform="rotate(14 81 85)"/><rect x="91" y="86" width="9" height="9" rx="1.5" transform="rotate(-20 95 90)"/></g>`,
 koto:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M47 51 41 63 45 74 M56 51 66 58 78 53"/><path stroke-width="3" d="M43 38 Q30 50 34 66 Q37 76 30 84 M47 41 Q38 52 40 60"/></g><g fill="currentColor"><path d="M47 46Q52 43 57 47L58 63 70 96Q53 103 32 96L46 64Z"/><circle cx="52" cy="35" r="7"/><path transform="translate(45 75) rotate(82)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/><path transform="translate(86 47) rotate(-14)" d="M-1 -2H7.5Q11 -2 16 0L10 2H-1Z"/><path transform="translate(92 57)" d="M-1 -2H7.5Q11 -2 16 0L10 2H-1Z"/><path transform="translate(87 67) rotate(14)" d="M-1 -2H7.5Q11 -2 16 0L10 2H-1Z"/></g>`,
 satera:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M58 73 45 80 32 90 H26 M62 74 78 79 83 94 H91"/><path stroke-width="6.75" d="M66 53 80 57 92 51 M61 54 49 60 40 54"/><path stroke-width="3.4" d="M66 36 Q54 30 48 38 Q44 45 35 43"/><path stroke-width="2.4" d="M16 58 H34 M20 67 H40 M17 76 H31"/></g><g fill="currentColor"><path d="M62 49Q69 48 71 54L67 71Q64 78 57 76L53 73Q51 70 53 66L58 53Q59 50 62 49Z"/><circle cx="72" cy="39" r="7"/><path transform="translate(92 51) rotate(-10)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 mio:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M54 73 44 84 40 98 H33 M61 74 74 82 78 98 H85"/><path stroke-width="6.75" d="M62 52 78 51 91 49 M52 54 44 64 57 68"/></g><g fill="currentColor"><path d="M53 48Q58 46 64 49Q67 51 66 57L64 74Q62 79 56 78L51 76Q48 75 49 70L48 54Q49 50 53 48Z"/><path d="M50 32H69V36Q69 45 59.500 45Q51 45 50 36Z"/><path d="M45 24Q59 17 72 25L70 31H79L69 34H49Z"/><path d="M88 41H109V47H97L95 56H89Z"/><path transform="translate(56 68) rotate(20)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/></g>`,
 celia:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M58 52 45 45 35 34 M66 52 79 58 91 52"/><path stroke-width="2.4" d="M22 57 Q27 61 25 67 M99 70 Q95 76 99 82"/></g><g fill="currentColor"><path d="M57 47Q62 44 68 48L68 65 86 97Q62 108 36 97L56 65Z"/><path d="M52 33Q53 23 63 23Q74 24 74 35L73 44 67 41H58L52 44Z"/><path transform="translate(35 34) rotate(-128)" d="M-1 -2.5H7.5Q11 -2.5 16 0L10 2.5H-1Z"/><circle cx="26" cy="44" r="3"/><circle cx="95" cy="40" r="3.6"/><circle cx="103" cy="52" r="2.4"/><circle cx="88" cy="30" r="2.4"/><circle cx="21" cy="77" r="2.6"/></g>`,
 saya:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M56 52 47 63 57 70 M66 52 77 61 70 69"/><path stroke-width="3.4" d="M56 38 Q46 46 48 56"/><path stroke-width="4.6" d="M70 70 30 92"/><path stroke-width="3" d="M75 67 84 62"/></g><g fill="currentColor"><path d="M56 47Q61 44 67 47L68 64 84 101Q62 108 41 101L55 64Z"/><circle cx="61" cy="35" r="7.5"/><path d="M71 62 77 73 74 75 68 64Z"/></g>`,
 tsukuyo:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M57 51 45 58 52 66 M67 52 78 58 82 46"/><path stroke-width="3.4" d="M55 37 Q43 40 38 50 M68 40 Q76 46 73 54"/><path stroke-width="4.2" d="M83 44 48 22"/></g><g fill="currentColor"><path d="M57 47Q62 44 68 47L68 64 88 99Q64 108 42 101L56 64Z"/><circle cx="62" cy="35" r="7.5"/><path d="M79 38 86 49 83 51 76 40Z"/></g>`,
 kakuya:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M57 51 48 62 55 72 M67 51 77 60 80 70"/><path stroke-width="4" d="M55 34 Q48 52 47 82 M59 30 Q50 40 50 60"/><path stroke-width="3.6" d="M81 72 103 97"/></g><g fill="currentColor"><path d="M56 46Q62 43 68 46L72 66 82 102Q62 107 44 102L53 66Z"/><circle cx="62" cy="34" r="7.5"/><path d="M75 74 85 67 87 70 77 77Z"/><path d="M92 34 98 26 104 34 98 46Z"/></g>`,
 fumi:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M57 88 50 101 M69 88 77 100"/><path stroke-width="6.75" d="M57 50 67 42 80 41 M66 51 77 50 82 42"/><path stroke-width="3.4" d="M56 38 Q47 47 50 58"/><path stroke-width="3.8" d="M80 41 98 72"/></g><g fill="currentColor"><path d="M55 48Q61 44 68 48L69 64 72 90Q62 93 52 90L55 64Z"/><circle cx="61" cy="35" r="7.5"/></g>`,
 satsuki:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M56 52 58 65 70 70 M66 53 74 62 71 70"/><path stroke-width="4" d="M54 37 Q40 50 42 76"/><path stroke-width="3.8" d="M72 70 92 98"/></g><g fill="currentColor"><path d="M55 48Q61 45 67 48L69 66 80 101Q61 107 45 101L54 66Z"/><circle cx="61" cy="35" r="7.5"/><path d="M52 52 40 72 52 74Z"/></g>`,
 anki:`<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="6.75" d="M66 51 80 50 90 47 M56 52 50 64"/><path stroke-width="3.8" d="M90 47 112 43"/><path stroke-width="4" d="M55 92 Q28 96 27 66 Q27 50 36 40 M66 94 Q98 100 99 78"/></g><g fill="currentColor"><path d="M55 47Q61 44 68 47L68 65 79 101Q62 107 45 101L55 65Z"/><path d="M30 44 40 28 43 46 36 42Z"/><path d="M93 82 101 64 106 82 99 78Z"/><path fill-rule="evenodd" d="M61 26a9 9 0 1 0 .1 0ZM56 31h3.400v2.600H56ZM63 31h3.400v2.600H63ZM56 36.500h3.400v2.600H56ZM63 36.500h3.400v2.600H63Z"/></g>`};
ICON.mob='<circle cx="64" cy="64" r="55" fill="none" stroke="currentColor" stroke-width="2"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="8.75" d="M58 72 50 84 48 98 M69 72 78 84 80 98"/><path stroke-width="6.75" d="M55 50 42 62 48 70 M72 50 85 62 79 70"/></g><g fill="currentColor"><path d="M54 45Q63.500 42 73 45L71 74H56Z"/><ellipse cx="63.500" cy="33" rx="8" ry="9.500"/></g>';

/* ===== 構え =====
   visual を差し替えると見た目が変わる。
   face: 体力バー横の顔（正方形）、stand: 選択・結果画面の立ち絵（縦長）。画像のパスか data: URI。null の間はアイコンで代用。
   mesh: model.js 内のモデル名。 */
const CHARS={
 parajei:{knife:'mob',name:'剛直',full:'剛直の構え',stance:'剛直の構え',icon:'goutyoku',field:'#dcb877',trail:'#e88f35',voice:'v_a',wp:'L',special:'突',spName:'踏み込み突き',sp:'tsuki',guard:'守',gdName:'押し続ける',idle:'stand1',near:'near1',win:'win1',L:'L1',ex:'',
  visual:{face:null,stand:null,mesh:'parajei',col:{top:'#33403a',tr:'#262c29',sash:'#c8742c',boot:'#1c1f1c',skin:'#b98a68',hair:'#191a18',blade:'#d98a3a',hilt:'#252924',cl:'#33403a',tail:'#c8742c'}},
  pow:1.216,brk:1.35,whiff:5,walk:.0215,tip:'「突」は長押しで溜め、離すと一気に踏み込む。守りごと崩せるが、空振りは隙だらけ。'},
 kinabei:{knife:'mob',name:'柔和',full:'柔和の構え',stance:'柔和の構え',icon:'juwa',field:'#93b7b0',trail:'#f7f3e8',voice:'v_b',wp:'R',special:'流',spName:'いなし',sp:'nagashi',guard:'守',gdName:'押し続ける',idle:'stand2',near:'near2',win:'win2',L:'L1',ex:'',
  visual:{face:null,stand:null,mesh:'kinabei',col:{top:'#e9e4d6',tr:'#39474a',sash:'#2f4f58',boot:'#1c1f1c',skin:'#b98a68',hair:'#4a4a46',blade:'#efece2',hilt:'#252924',cl:'#e9e4d6',tail:'#2f4f58'}},
  pow:0.976,whiff:0,walk:.024,tip:'「流」は攻撃が当たる直前に。いなすと背後へ流し、次の一撃が重くなる。自分から攻める力は弱い。'},
 akau:{knife:'mob',name:'狂暴',full:'狂暴の構え',stance:'狂暴の構え',icon:'kyobo',field:'#cb6a4e',trail:'#fff3dc',voice:'v_c',wp:'R',special:'暴',spName:'飛び込み斬り',sp:'abare',guard:'捨',gdName:'ひるまない',idle:'stand3',near:'near3',win:'win3',L:null,ex:'激情',pony:1,
  visual:{face:null,stand:null,mesh:'akau',col:{top:'#34302b',tr:'#2a2724',sash:'#e9e2d0',boot:'#1c1f1c',skin:'#c0906e',hair:'#191a18',blade:'#efece2',hilt:'#252924',cl:'#34302b',tail:'#e9e2d0'}},
  pow:0.957,brk:1.15,whiff:-2,walk:.0265,tip:'「弱」は何が出るか自分でも知らない。当てるほど激情が溜まって速くなり、「暴」で一気に放つ。同じ手を続けると読まれて激情が消える。'},
 rai:{knife:'mob',name:'無心',full:'無心の構え',stance:'無心の構え',icon:'mushin',field:'#8596a4',trail:'#e4ecef',voice:'v_d',wp:'R',special:'無',spName:'通して刃を置く',sp:'mushin',guard:'守',gdName:'押し続ける',idle:'stand4',near:'near4',win:'win4',L:'R1',ex:'静寂',
  visual:{face:null,stand:null,mesh:'kinabei',col:{top:'#c4c2b2',tr:'#56605f',sash:'#7f8d8b',boot:'#1c1f1c',skin:'#b98a68',hair:'#191a18',blade:'#efece2',hilt:'#252924',cl:'#c4c2b2',tail:'#7f8d8b'}},
  pow:1.263,whiff:-2,walk:.021,tip:'相手が斬る前の心の動きを、水の輪で感じ取る。「無」で攻撃を通し、刃を置く。背後からでも効く。動かずにいるほど静寂が深まり、強くなる。'},
 jo:{knife:'mob',name:'中庸 序',full:'中庸の構え・序',stance:'中庸の構え・序',icon:'jo',field:'#b3b98c',trail:'#f6efc9',voice:'v_e',wp:'R',special:'転',spName:'踏み込んで流れる',sp:'tenka',guard:'守',gdName:'押し続ける',idle:'stand5',near:'near2',win:'win2',L:'L1',ex:'',
  visual:{face:null,stand:null,mesh:'kinabei',col:{top:'#d8d2ae',tr:'#54573f',sash:'#8b7a3a',boot:'#1c1f1c',skin:'#b98a68',hair:'#191a18',blade:'#efece2',hilt:'#252924',cl:'#d8d2ae',tail:'#8b7a3a'}},
  pow:1.185,whiff:4,walk:.0228,tip:'剛と柔を両立させる基本の型。「転」は力強く踏み込み、途中で不意に脇へ流れて斬る。守りも、いなしも意味を失う。出始めを打たれると弱い。'},
 kai:{knife:'mob',name:'中庸 改',full:'中庸の構え・改',stance:'中庸の構え・改',icon:'kai',field:'#b9c4ca',trail:'#ffffff',voice:'v_f',wp:'R',special:'制',spName:'武装を解く',sp:'sei',guard:'守',gdName:'押し続ける',idle:'stand6',near:'near6',win:'win4',L:'K1',ex:'',
  visual:{face:null,stand:null,mesh:'sai',cloth:'none',col:{top:'#2d3d55',tr:'#232c3b',sash:'#15181d',boot:'#1c1f1c',skin:'#bd8e6b',hair:'#191a18',blade:'#e9ebee',hilt:'#252924',cl:'#2d3d55',tail:'#15181d'}},
  pow:0.982,whiff:0,walk:.0232,tip:'斬り倒すより、止めるための剣。打撃は軽いが体勢を大きく崩す。「制」で攻撃をいなして関節を打ち、相手のナイフを弾き飛ばす。拾うまで相手は弱い。'},
 shin:{knife:'mob',name:'真の中庸',full:'真の中庸の構え',stance:'真の中庸の構え',icon:'shin',field:'#ab93b0',trail:'#d9b8ee',voice:'v_g',wp:'R',special:'溶',spName:'激情と静寂を溶かす',sp:'shin',guard:'守',gdName:'押し続ける',idle:'stand7',near:'near2',win:'win4',L:'L1',ex:'激情',ex2:'静寂',
  visual:{face:null,stand:null,mesh:'ria',col:{top:'#3b3142',tr:'#29242e',sash:'#d9d2c2',boot:'#1c1f1c',skin:'#b98a68',hair:'#6d6a66',blade:'#8f6bb0',hilt:'#252924',cl:'#3b3142',tail:'#d9d2c2'}},
  pow:1.178,whiff:3,walk:.0228,tip:'当てると激情、止まる・かわすと静寂が溜まる。両方を3つ以上にして「溶」を押すと、しばらく攻撃が速く変幻自在になり、相手の攻撃は勝手に通り抜ける。溜まる前は並の強さ。'},
 kaien:{knife:'mob',name:'廻焔',full:'廻焔の構え',stance:'廻焔の構え',icon:'kaien',field:'#a9a396',trail:'#d8402f',voice:'v_h',wp:'R',special:'陽',spName:'覚えた分だけ解放',sp:'kaien',guard:'守',gdName:'耐えて覚える',idle:'stand8',near:'stand8',win:'win4',L:'E1',ex:'覚',
  visual:{face:null,stand:null,mesh:'sarei',cloth:'hem',col:{top:'#33363f',tr:'#2a2d35',sash:'#121316',boot:'#141414',skin:'#c2946f',hair:'#2a211c',blade:'#c22a22',hilt:'#252924',cl:'#33363f',tail:'#121316',shirt:'#f1eee6',tie:'#8f1f1c'}},
  pow:0.854,whiff:2,walk:.0205,tip:'陰は重く耐え、相手の太刀筋を覚える。「陽」で、覚えた長さだけ速く動ける。残り時間がちょうど0になる瞬間にもう一度押すと、奥義・天剋地冲。早ければ自分が傷つき、遅ければ不発。'},
 ganari:{extra:1,knife:'ganari',name:'ガナリ',full:'ガナリ　ガリバル剣術',stance:'ガナリ　ガリバル剣術',icon:'galibar',field:'#7f9f74',trail:'#efe6cf',voice:'v_i',wp:'R',special:'賽',spName:'賽を振る',sp:'gali',guard:'守',gdName:'背後も捌く',hName:'回し蹴り。避のあとは飛び膝',lName:'突き・斬り・前蹴り',idle:'stand9',near:'near9',win:'win5',L:'G1',ex:'息',
  visual:{face:null,stand:null,mesh:'ganari',cloth:'hem',col:{top:'#3b363a',tr:'#353135',sash:'#171517',boot:'#121112',skin:'#d0a688',hair:'#1c1b1e',blade:'#66686a',hilt:'#3a3734',cl:'#3b363a',tail:'#efae48',shirt:'#efece6',tie:'#2a272a'}},
  pow:1.249,brk:1.15,grd:0.65,whiff:3,walk:.0245,tip:'決闘のための異国の剣。相手の出始めや隙をナイフで突くと「急所」。蹴りは「流」ではいなせず、守りも大きく崩す。「賽」は賭け。攻め続けると息が切れ、技が鈍る。'},
 koto:{extra:1,knife:'koto',name:'コト',full:'コト　自動反撃',stance:'コト　自動反撃',icon:'koto',field:'#91a8d8',trail:'#e6eefc',voice:'v_j',wp:'R',special:'切',spName:'自動⇄手動',sp:'koto',guard:'守',gdName:'手動は直前で反撃',hName:'投げナイフ、三度まで',lName:'2連、手動は4連',idle:'stand10',near:'near10',win:'win6',L:'N1',ex:'自動',ex2:'刃',
  visual:{face:null,stand:null,mesh:'koto',cloth:'dress',col:{top:'#22366f',tr:'#2a272c',sash:'#1a2a5c',boot:'#1b1a1d',skin:'#e6c0a6',hair:'#19244c',blade:'#e9edf3',hilt:'#1c4a9c',cl:'#f1ede8',tail:'#d9a43c',shirt:'#f4f0ea',tie:'#4a4850'}},
  pow:0.612,whiff:5,walk:.0228,tip:'自動のあいだは、立つか歩くだけで、殺気に身体が勝手に返す。返すたび目盛りが減る。手動では速い連撃と、直前の「守」で反撃。目盛りも早く戻る。無心の刃は自動では返せない。'},
 satera:{extra:1,knife:'mob',name:'サテラ',full:'サテラ　高速斬撃',stance:'サテラ　高速斬撃',icon:'satera',field:'#dc97a2',trail:'#fff4d2',voice:'v_k',wp:'R',special:'消',spName:'消えて一太刀',sp:'satera',guard:'守',gdName:'押し続ける',hName:'峰で受け、体当たり→峰打ち',lName:'押し続けて連撃',idle:'stand12',near:'near12',win:'win7',L:'S1',ex:'速',ex2:'傷',
  visual:{face:null,stand:null,mesh:'satera',cloth:'pony',col:{top:'#2c3054',tr:'#2a2d4e',sash:'#232747',boot:'#17161a',skin:'#edc7ab',hair:'#e2b255',blade:'#eceae4',hilt:'#252924',cl:'#2c3054',tail:'#d6a645',shirt:'#f5f1ea',tie:'#2c3054'}},
  pow:0.66,whiff:3,walk:.0268,tip:'速く、浅い。斬るほど「速」が減って鈍るが、休むと戻る。相手の攻撃後の隙を突くと速さを取り戻す。傷を5つ重ねると相手は膝をつく。重い技は止められないので、消えるか、峰で受ける。'},
 mio:{extra:1,knife:'t02',name:'ミオ',full:'ミオ　近接銃術',stance:'ミオ　近接銃術',icon:'mio',field:'#b5b87a',trail:'#d9d6f2',voice:'v_l',wp:'L',special:'撃',spName:'牽制。弾切れで装填',sp:'mio',guard:'守',gdName:'受けて「撃」で返す',hName:'囮から柄打ち。避後は膝裏蹴り',lName:'刃・銃身・肘',idle:'stand13',near:'near13',win:'win8',L:'Q1',ex:'弾',
  visual:{face:null,stand:null,mesh:'mio',cloth:'skirtlet',col:{top:'#48543c',tr:'#414d38',sash:'#5b2f28',boot:'#58352a',skin:'#edcbb2',hair:'#2b2125',blade:'#33305a',hilt:'#252924',cl:'#525f45',tail:'#cda043',shirt:'#f3efe9',tie:'#a49a2c'}},
  pow:1.327,brk:1.1,whiff:4,walk:.0246,tip:'刃と銃を織り交ぜる近接銃術。「撃」は威力が低い牽制で、足を止める。当てた技や「守」のあとに押すと素早く撃って突き放す。隙や崩れた相手を撃つとナイフを弾き飛ばす。'},
 celia:{extra:1,knife:'t03',name:'セリア',full:'セリア　メソッド演技',stance:'セリア　メソッド演技',icon:'celia',field:'#a48fcb',trail:'#ff6a58',voice:'v_m',wp:'R',special:'散',spName:'赤い粉塵を撒く',sp:'celia',guard:'血',gdName:'斬らせて毒の血を返す',hName:'地面に叩きつけて引火。避後は突き',lName:'大振り3連',idle:'stand14',near:'near14',win:'win9',L:'Z1',ex:'粉',ex2:'毒',
  visual:{face:null,stand:null,mesh:'celia',cloth:'gown',col:{top:'#2b2730',tr:'#3b333b',sash:'#1c1a20',boot:'#151418',skin:'#efd0bd',hair:'#b4bd62',blade:'#8e1d2c',hilt:'#252924',cl:'#302b36',tail:'#8a34ab',shirt:'#a7a1ac',tie:'#49424e'}},
  pow:0.717,whiff:6,walk:.0222,tip:'痛みを感じず、軽い攻撃では止まらない。代わりに守れない。刃を振るたび赤い粉塵が舞い、吸った相手は目が回って膝をつく。火花で粉塵は爆発する。ナイフを落とすと支配が解ける。'},
 saya:{extra:1,knife:'sakura',saya:'saya1',name:'サヤ',full:'サヤ　桜月',stance:'サヤ　桜月',icon:'saya',field:'#cfa19f',trail:'#ffc3d2',voice:'v_n',wp:'R',special:'替',spName:'ツキヨモズと入れ替わる',sp:'saya',guard:'守',gdName:'受けるほど静が溜まる',hName:'居合。静が多いほど重い',lName:'抜刀から3連、最後に納める',idle:'stand15',near:'near15',win:'win10',L:'Y1',ex:'静',ex2:'荒',
  visual:{face:null,stand:null,mesh:'saya',cloth:'saya',col:{top:'#a2999d',tr:'#2a272b',sash:'#262226',boot:'#2b2022',skin:'#efd2c0',hair:'#222025',blade:'#d9dce2',hilt:'#252924',cl:'#7a2a33',tail:'#8c2c38',shirt:'#f1ebe4',tie:'#867d83'}},
  pow:.905,brk:1,grd:.8,whiff:4,walk:.0218,tip:'刀は長く届くが、出が遅い。サヤは刀を鞘に納めて待つ。止まるか、守りで受けると「静」が溜まる。「替」でツキヨモズに入れ替わると、静はそのまま「読」になる。静が3つあれば、守っている最中や斬られた直後でも「替」で割り込める。',
  alt:{name:'ツキヨモズ',full:'ツキヨモズ　桜月',icon:'tsukuyo',field:'#bd5a60',trail:'#ff7f8e',spName:'サヤに戻る',guard:'読',gdName:'攻撃を先に読んでかわす',hName:'叩き割り',lName:'斬り・蹴り・斬り上げ・叩きつけ',idle:'stand16',near:'near16',gp:'guardX',L:'X1',ex:'読',pow:.905,brk:1.1,grd:1.15,whiff:1,walk:.0262,rim:'#d8283a',tip:'荒く、速く、攻めが途切れない。「読」は一つ使うごとに攻撃を一つかわし、すぐ斬り返せる。囮には引っかかる。暴れるほど「荒」が溜まり、いっぱいになるとサヤに止められて隙ができる。その前に自分から「替」で戻る。'}},
 kakuya:{extra:1,of:'saya',knife:'sakura2',saya:'saya2',name:'カクヤ',full:'カクヤ　桜月',stance:'カクヤ　桜月',icon:'kakuya',field:'#cdc3da',trail:'#a98cf0',voice:'v_p',wp:'R',special:'納',spName:'納めて待ち、離すと抜く',sp:'kakuya',guard:'守',gdName:'押し続ける',hName:'大きく薙ぐ',lName:'2連から突き',idle:'stand17',near:'near17',win:'win10',L:'KK1',ex:'糸',
  visual:{face:null,stand:null,mesh:'kakuya',cloth:'kakuya',col:{top:'#7d6b93',tr:'#e6dccd',sash:'#5a2029',boot:'#2a2529',skin:'#f1d9cb',hair:'#1f1c22',blade:'#d9dce2',hilt:'#252924',cl:'#e3d8c8',tail:'#a02a38',shirt:'#f6f2ec',tie:'#d3c6c4'}},
  pow:.98,brk:1,whiff:2,walk:.0226,tip:'相手の動きが糸のように見える。「納」を押すあいだ刀を鞘に納めて待ち、離すと遠くまで届く一閃。受け流すものがないので、守りも返し技も通じない。ただし待ちすぎると迷い、動きが止まる。避は一瞬、別の場所へ移る。'},
 fumi:{extra:1,knife:'choseki',saya:'saya3',name:'フミ',full:'フミ　潮汐',stance:'フミ　潮汐',icon:'fumi',field:'#8fb0bd',trail:'#eaf8ff',voice:'v_q',wp:'R',special:'返',spName:'流しながら斬り込む',sp:'fumi',guard:'守',gdName:'受け流す。続けて「弱」で返す',hName:'潮を乗せた払い',lName:'流れるように4連',idle:'stand18',near:'near18',win:'win10',gp:'guardF',bp:'blockF',L:'F1',ex:'潮',
  visual:{face:null,stand:null,mesh:'fumi',cloth:'fumi',col:{top:'#3a3d56',tr:'#5b4c4a',sash:'#1f1f26',boot:'#1b1b20',skin:'#f0d6c6',hair:'#2a2c3e',blade:'#d9dce2',hilt:'#252924',cl:'#33364e',tail:'#5f7ea8',shirt:'#f1eae2',tie:'#b9bcc4'}},
  pow:0.748,brk:1,grd:.75,whiff:3,walk:.0242,tip:'一太刀は軽いが、速く、途切れない。「返」は攻撃を流しながら踏み込み、そのまま斬る。相手の攻撃に合わせると、よろけた相手に届く。「潮」を一つ使う。潮は斬るか、守りで受け流すと満ちる。流せないのは、蹴りと、守りを破る技。'},
 satsuki:{extra:1,of:'fumi',knife:'choseki',saya:'saya3',name:'サツキ',full:'サツキ　潮汐',stance:'サツキ　潮汐',icon:'satsuki',field:'#e3c4c0',trail:'#5aa9dc',voice:'v_s',wp:'R',special:'開',spName:'四つの眼を開く',sp:'satsuki',guard:'守',gdName:'受けると眼が溜まる',hName:'刀の重さで振り下ろす',lName:'2連',idle:'stand19',near:'near19',win:'win10',L:'U1',ex:'息',ex2:'眼',
  visual:{face:null,stand:null,mesh:'satsuki',cloth:'satsuki',col:{top:'#c08590',tr:'#e9dfd6',sash:'#5e222c',boot:'#3a2628',skin:'#f3dacb',hair:'#33242d',blade:'#ff2d2d',hilt:'#41303f',cl:'#e6dbd2',tail:'#9a2e3a',shirt:'#f6f1ea',tie:'#efdcd5'}},
  pow:0.882,brk:1,whiff:5,walk:.0212,tip:'体が弱く、すぐ息が切れる。刀に引っぱられるように振るので、強は重いが隙も大きい。「眼」は時間がたつか、攻撃を受けると溜まる。「開」で四つの眼と二本の尾が開き、アンキューバルになる。',
  alt:{name:'アンキューバル',full:'サツキ　アンキューバル',icon:'anki',field:'#a87d98',trail:'#ff5a66',special:'閉',spName:'眼を閉じて、サツキに戻る',guard:'流',gdName:'先に読んで流し、斬り返す',hName:'尾で引き寄せる。当てて「強」で斬る',lName:'斬り・尾・尾・突き',idle:'stand20',near:'near20',gp:'guardQ',L:'V1',ex:'',pow:0.882,brk:1.05,grd:1,whiff:1,walk:.0250,tip:'息は切れず、尾が刀より遠くまで届く。「流」は眼を一つ使い、来る攻撃を先に読んで斬り返す。「強」は潮のように、離れた相手を引き寄せる。眼は減り続け、使い切ると体が持たずに膝をつく。その前に「閉」で戻る。'}}};

for(const k in CHARS){const c=CHARS[k];if(c.alt)c.alt=Object.assign(Object.create(c),c.alt);if(c.of)CHARS[c.of].var=k}

/* 10人組み手の相手。選ぶ画面には出さない。hp 体力、H 強、thr 投げる、kz 笠、cr 前立て */
{const pal=(a,b,c,d='#f0ebdf',e='#33302f')=>({top:a,tr:a,boot:a,skin:b,hair:a,sash:c,blade:'#c9ccd0',hilt:'#252924',cl:a,tail:'#d3a53a',shirt:d,tie:'#c9ad74',num:e});
 const Z=pal('#8f8b84','#aaa59c','#6d6962'),S=pal('#54505a','#6a6570','#b23f30'),K=pal('#3f4c63','#5d6b84','#c07c34'),O=pal('#2b2830','#3d3944','#b8902f','#d9c48a','#2b2830');
 const base={mob:1,knife:'mob',full:'',stance:'',icon:'mob',trail:'#efe9dc',voice:'v_a',wp:'R',special:'',spName:'',sp:'mob',guard:'守',gdName:'',win:'win4',ex:'',whiff:4,tip:''},v=(col,cloth='none')=>({face:null,stand:null,mesh:'mob',cloth,col});
 const weak={name:'門弟',field:'#c2bbae',visual:v(Z),pow:.8,brk:.8,grd:1.3,walk:.0195},hard={name:'高弟',field:'#a69aa3',visual:v(S),pow:.92,brk:1,walk:.0232};
 const L=[{...weak,idle:'stand5',near:'near2',L:'W1',H:'W1',hp:24},{...weak,idle:'stand2',near:'near2',L:'W2',H:'W2',hp:25},{...weak,idle:'stand9',near:'near9',L:'W4',H:'W1',hp:26},{...weak,idle:'stand5',near:'near2',L:'W1',H:'W3',hp:28},
  {name:'師範代',field:'#7f93b5',visual:v(K,'robe'),kz:1,trail:'#ffc27a',sp:'tsuki',pow:.86,brk:1.1,whiff:4,walk:.0220,idle:'stand5',near:'near2',L:'L1',H:'H',hp:62},
  {...hard,idle:'stand5',near:'near2',L:'W5',H:'H',hp:40},{...hard,idle:'stand6',near:'near6',L:'W5',H:'TH1',thr:1,hp:38},{...hard,idle:'stand9',near:'near9',L:'G1',H:'KH',pow:.74,hp:38},{...hard,idle:'stand12',near:'near12',L:'L1',H:'H',grd:.7,walk:.0260,pow:.82,hp:40},
  {name:'師範',field:'#8d84a0',visual:v(O,'robe'),cr:1,trail:'#ffe08a',sp:'nagashi',pow:.92,brk:1.1,whiff:1,walk:.0240,idle:'stand2',near:'near2',L:'L1',H:'H',hp:88,alt:{sp:'abare',gp:'sute',bp:'block',idle:'stand3',near:'near3',L:null,ex:'激情',field:'#b06a5c',trail:'#ff9a6a',whiff:-1,walk:.0262}}];
 Object.defineProperty(CHARS,'guest',{value:{...base,name:'相手',field:'#bdb7ab',visual:v(Z),idle:'stand4',near:'near4',L:'W1',H:'W1'},enumerable:false}); // オンラインで、まだ相手がいないとき
 L.forEach((c,i)=>{const o={...base,...c,no:i+1};if(o.alt)o.alt=Object.assign(Object.create(o),o.alt);Object.defineProperty(CHARS,'k'+(i+1),{value:o,enumerable:false})})}

// ===== ポーズ（動画の振付から移植。右利きで書き、左利きは自動で反転） =====
const STP={fR:[.50,.08,0],fL:[-.44,-.12,-48]},STPL={fL:[.50,-.08,0],fR:[-.44,.12,48]},NEU={fR:[.24,.12,6],fL:[-.28,-.12,-30]};
const P1=mirror({h:.80,pel:[38,2,0],ch:[52,4,0],hd:[0,2,0],hR:[-.12,.98,.30],hL:[.74,1.34,-.02],bL:[1,.04,0],bR:[1,0,0],eR:[-.8,-.1,.6],eL:[0,-1,-.2],fL:[.44,-.06,0],fR:[-.36,.10,60]});
const POSE={
 stand18:{h:.86,pel:[-14,1,0],ch:[-20,1,0],hd:[0,2,3],hR:[.33,1.36,.17],two:1,bR:[.60,-.79,.08],eR:[-.1,-.7,.9],eL:[-.2,-.9,-.6],fR:[.20,.06,0],fL:[-.19,-.08,-38]},
 near18:{h:.84,pel:[-16,2,0],ch:[-24,3,0],hd:[0,2,2],hR:[.36,1.30,.16],two:1,bR:[.80,-.58,.04],eR:[-.1,-.8,.8],eL:[-.2,-.9,-.6],fR:[.25,.06,0],fL:[-.23,-.08,-40]},
 guardF:{h:.80,pel:[-10,3,0],ch:[-14,4,0],hd:[0,4,2],hR:[.36,1.44,.18],two:1,bR:[.42,-.86,-.28],eR:[-.1,-.6,.9],eL:[-.2,-.9,-.6],...STP},
 blockF:{h:.77,pel:[4,0,0],ch:[10,-2,4],hd:[-4,6,0],hR:[.28,1.46,.24],two:1,bR:[.40,-.80,.42],eR:[-.1,-.5,1],eL:[-.2,-.9,-.6],...STP},
 wF1:{h:.84,pel:[10,0,0],ch:[22,-2,0],hd:[-4,2,2],hR:[.06,1.42,.42],two:1,bR:[-.50,.62,.60],eR:[-.6,-.3,.9],eL:[-.2,-.8,-.6],fR:[.30,.08,4],fL:[-.30,-.10,-40]},
 sF1:{h:.79,pel:[-20,4,0],ch:[-36,8,0],hd:[-2,2,2],hR:[.54,1.10,-.14],two:1,bR:[.74,-.18,-.65],eR:[-.1,-.9,.6],eL:[-.4,-.8,-.7],fR:[.46,.07,0],fL:[-.38,-.10,-48]},
 sF2:{h:.83,pel:[10,-1,0],ch:[24,-4,0],hd:[-4,2,2],hR:[.52,1.38,.32],two:1,bR:[.70,.44,.56],eR:[-.2,-.8,.7],eL:[-.3,-.8,-.6],fR:[.44,.08,4],fL:[-.36,-.10,-42]},
 sF3:{h:.77,pel:[-24,5,0],ch:[-44,9,0],hd:[-2,2,2],hR:[.52,1.22,-.26],two:1,bR:[.60,.02,-.80],eR:[.1,-.9,.5],eL:[-.5,-.7,-.7],fR:[.48,.07,0],fL:[-.40,-.10,-50]},
 wFG:{h:.76,pel:[14,4,4],ch:[28,4,6],hd:[-8,4,0],hR:[.30,1.46,.24],two:1,bR:[.60,-.72,.34],eR:[-.1,-.5,1],eL:[-.2,-.9,-.6],fR:[.36,.09,6],fL:[-.36,-.10,-36]},
 sFG:{h:.70,pel:[-28,8,0],ch:[-50,12,0],hd:[-4,2,0],hR:[.58,1.22,-.22],two:1,bR:[.66,.12,-.74],eR:[.1,-.9,.5],eL:[-.5,-.7,-.7],fR:[.56,.07,0],fL:[-.48,-.10,-52,0,16]},
 wFH:{h:.72,pel:[26,6,0],ch:[48,8,0],hd:[-12,2,0],hR:[-.16,.98,.46],two:1,bR:[-.78,-.32,.53],eR:[-.8,-.3,.7],eL:[-.1,-.8,-.7],fR:[.32,.09,8],fL:[-.40,-.11,-36]},
 sFH:{h:.70,pel:[-22,8,0],ch:[-42,13,0],hd:[-4,2,0],hR:[.58,1.32,-.18],two:1,bR:[.70,.36,-.62],eR:[.1,-.9,.5],eL:[-.4,-.7,-.7],fR:[.54,.07,0],fL:[-.46,-.11,-50,0,14]},
 stand19:{h:.90,pel:[-8,3,0],ch:[-10,8,3],hd:[0,-3,9],hR:[.28,.91,.08],two:1,bR:[.64,-.76,.05],eR:[-.3,-.7,.7],eL:[-.3,-.7,-.7],fR:[.15,.07,4],fL:[-.14,-.08,-22]},
 near19:{h:.87,pel:[-10,4,0],ch:[-14,8,2],hd:[0,-2,6],hR:[.36,1.03,.09],two:1,bR:[.93,-.36,.02],eR:[-.2,-.9,.7],eL:[-.2,-.9,-.7],fR:[.22,.07,4],fL:[-.20,-.08,-28]},
 wU1:{h:.89,pel:[6,-4,0],ch:[12,-9,0],hd:[0,2,4],hR:[.12,1.58,.14],two:1,bR:[-.40,.90,.12],eR:[-.2,-.3,1],eL:[-.2,-.5,-1],fR:[.22,.07,4],fL:[-.22,-.08,-28]},
 sU1:{h:.79,pel:[-10,12,0],ch:[-14,26,0],hd:[0,-4,4],hR:[.58,.94,.04],two:1,bR:[.92,-.38,0],eR:[-.1,-.9,.7],eL:[-.2,-.8,-.7],fR:[.42,.07,0],fL:[-.34,-.09,-42]},
 sU2:{h:.79,pel:[-24,7,4],ch:[-48,15,8],hd:[-2,-2,6],hR:[.44,1.12,-.32],two:1,bR:[.44,-.10,-.89],eR:[.1,-.9,.5],eL:[-.5,-.7,-.7],fR:[.44,.07,0],fL:[-.36,-.09,-46]},
 wUH:{h:.90,pel:[16,-6,-2],ch:[32,-13,-6],hd:[-6,0,6],hR:[-.08,1.64,.34],two:1,bR:[-.76,.28,.58],eR:[-.5,-.1,1],eL:[-.1,-.4,-1],fR:[.24,.10,8],fL:[-.30,-.10,-30]},
 sUH:{h:.62,pel:[-18,24,0],ch:[-36,46,6],hd:[0,-6,4],hR:[.62,.68,-.08],two:1,bR:[.88,-.42,-.20],eR:[-.1,-.8,.7],eL:[-.2,-.8,-.7],fR:[.54,.08,0],fL:[-.44,-.10,-46,0,28]},
 lean:{h:.80,pel:[-4,16,0],ch:[-6,36,4],hd:[0,16,8],hR:[.42,.90,.10],hL:[.34,.98,-.06],bR:[.35,-.94,0],eR:[-.2,-.8,.8],eL:[-.2,-.8,-.8],fR:[.30,.10,4],fL:[-.24,-.10,-28]},
 stand20:{h:.93,pel:[-16,-2,0],ch:[-24,-4,0],hd:[0,3,0],hR:[.50,1.28,.10],hL:[-.06,.94,-.25],bR:[.99,-.08,-.04],bL:[0,-1,0],eR:[-.1,-1,.5],eL:[-.7,-.4,-.7],fR:[.16,.05,0],fL:[-.15,-.06,-36]},
 near20:{h:.92,pel:[-16,-1,0],ch:[-26,-3,0],hd:[0,2,0],hR:[.42,1.24,.12],hL:[-.06,.96,-.27],bR:[.90,.42,-.05],bL:[0,-1,0],eR:[-.1,-1,.5],eL:[-.7,-.4,-.7],fR:[.20,.05,0],fL:[-.18,-.07,-38]},
 guardQ:{h:.92,pel:[-12,-2,0],ch:[-18,-4,0],hd:[0,2,0],hR:[.40,1.18,.16],hL:[-.04,.96,-.25],bR:[.26,.96,-.10],bL:[0,-1,0],eR:[-.1,-1,.5],eL:[-.7,-.4,-.7],fR:[.18,.06,0],fL:[-.17,-.07,-36]},
 wV1:{h:.89,pel:[-26,0,0],ch:[-52,0,0],hd:[-2,2,0],hR:[.22,1.38,-.26],hL:[-.12,1.0,-.32],bR:[-.10,.36,-.93],eR:[.4,-.8,.3],eL:[-.7,-.4,-.8],fR:[.28,.06,0],fL:[-.26,-.07,-46]},
 sV1:{h:.87,pel:[6,0,0],ch:[18,-1,0],hd:[-4,2,0],hR:[.58,1.32,.30],hL:[-.10,.98,-.32],bR:[.86,.08,.50],eR:[-.2,-1,.5],eL:[-.7,-.4,-.8],fR:[.36,.06,2],fL:[-.30,-.08,-38]},
 sV2:{h:.90,pel:[-24,3,0],ch:[-40,6,0],hd:[0,2,0],hR:[.32,1.18,.20],hL:[.06,1.06,-.32],bR:[.72,.66,.05],eR:[-.1,-1,.5],eL:[-.6,-.5,-.8],fR:[.28,.06,0],fL:[-.26,-.08,-44]},
 sV3:{h:.90,pel:[4,3,0],ch:[12,5,0],hd:[-2,2,0],hR:[.20,1.16,.36],hL:[.10,1.06,-.32],bR:[.62,.72,.25],eR:[-.3,-.9,.6],eL:[-.6,-.5,-.8],fR:[.28,.06,2],fL:[-.26,-.08,-36]},
 sV4:{h:.82,pel:[-26,6,0],ch:[-48,10,0],hd:[-2,2,0],hR:[.82,1.32,-.02],hL:[-.32,1.10,-.34],bR:[1,0,0],eR:[0,-1,.4],eL:[-.6,-.3,-.9],fR:[.52,.06,0],fL:[-.42,-.10,-50]},
 wVH:{h:.90,pel:[-10,-5,0],ch:[-14,-12,0],hd:[0,8,0],hR:[.24,1.16,.34],hL:[.10,1.04,-.36],bR:[.40,.86,.30],bL:[0,1,0],eR:[-.3,-.9,.6],eL:[-.5,-.7,-.8],fR:[.18,.08,2],fL:[-.24,-.09,-34]},
 sVH:{h:.86,pel:[-12,8,0],ch:[-16,16,0],hd:[0,4,0],hR:[.30,1.06,.38],hL:[.20,1.02,-.40],bR:[.56,-.50,.66],bL:[1,0,0],eR:[-.4,-.7,.8],eL:[-.4,-.7,-.8],fR:[.34,.08,2],fL:[-.30,-.09,-38]},
 open0:{h:.92,pel:[-6,-3,0],ch:[-8,-14,0],hd:[0,12,0],hR:[.30,.98,.40],hL:[.16,.98,-.44],bR:[.66,-.68,.32],bL:[0,-1,0],eR:[-.5,-.6,.8],eL:[-.5,-.6,-.8],fR:[.14,.08,4],fL:[-.14,-.09,-24]},
 stand15:{h:.875,pel:[-16,3,0],ch:[-22,5,0],hd:[-2,3,2],saya:1,bL:[.8,.5,.1],eR:[-.35,-.5,.9],eL:[-.8,-.1,-.7],fR:[.26,.07,0],fL:[-.26,-.10,-42]},
 near15:{h:.845,pel:[-18,5,0],ch:[-26,9,0],hd:[-2,2,2],saya:1,bL:[.8,.5,.1],eR:[-.35,-.5,.9],eL:[-.8,-.1,-.7],fR:[.32,.07,0],fL:[-.30,-.10,-44]},
 stand16:{h:.895,pel:[-10,-1,0],ch:[-18,-5,-3],hd:[2,-5,9],hR:[.22,1.32,.24],hL:[.03,.95,-.245],bR:[-.58,.80,.12],bL:[.2,-1,.1],eR:[.1,-1,.45],eL:[-.9,-.1,-.6],fR:[.22,.09,4],fL:[-.24,-.12,-38]},
 near16:{h:.85,pel:[-14,3,0],ch:[-24,4,0],hd:[0,0,6],hR:[.38,1.15,.20],hL:[-.06,1.02,-.32],bR:[.50,.86,.06],bL:[0,.8,-.4],eR:[-.1,-1,.5],eL:[-.9,-.2,-.7],fR:[.32,.09,2],fL:[-.32,-.11,-42]},
 stand17:{h:.92,pel:[-14,-1,0],ch:[-18,-3,0],hd:[0,5,2],hR:[.30,.97,.10],two:1,bR:[.74,-.66,.10],eR:[-.3,-.7,.6],eL:[-.3,-.7,-.6],fR:[.17,.06,2],fL:[-.17,-.07,-30]},
 near17:{h:.90,pel:[-14,0,0],ch:[-20,0,0],hd:[0,4,2],hR:[.36,1.06,.08],two:1,bR:[.92,.38,.02],eR:[-.2,-.9,.6],eL:[-.2,-.9,-.6],fR:[.24,.06,2],fL:[-.22,-.08,-36]},
 osame:{h:.86,pel:[-20,4,0],ch:[-30,7,0],hd:[-2,9,0],saya:1,bL:[.8,.5,.1],eR:[-.35,-.5,.9],eL:[-.8,-.1,-.7],fR:[.24,.06,0],fL:[-.24,-.09,-44]},
 win10:{h:.93,pel:[-6,0,0],ch:[-8,-2,0],hd:[2,7,3],saya:1,bL:[.8,.5,.1],eR:[-.35,-.5,.9],eL:[-.8,-.1,-.7],fR:[.09,.08,4],fL:[-.09,-.08,-14]},
 swap0:{h:.88,pel:[-6,2,0],ch:[-8,8,4],hd:[-4,16,10],hR:[.28,1.12,.02],hL:[.10,1.58,-.05],bR:[-.3,.9,.2],bL:[0,1,0],eR:[-.3,-.7,.8],eL:[.1,-1,-.5],fR:[.18,.09,4],fL:[-.18,-.10,-30]},
 dame:{h:.84,pel:[8,6,0],ch:[16,16,-4],hd:[0,20,-6],hR:[.30,1.02,.24],hL:[.33,1.08,.13],bR:[.50,-.84,.15],bL:[0,1,0],eR:[-.4,-.6,.9],eL:[-.2,-.9,-.5],fR:[.20,.14,12],fL:[-.24,-.12,-24]},
 guardS:{h:.80,pel:[-14,3,0],ch:[-18,6,0],hd:[0,4,0],hR:[.40,1.12,.13],two:1,bR:[.12,.94,-.32],eR:[-.1,-1,.6],eL:[-.1,-1,-.6],...STP},
 blockS:{h:.77,pel:[-10,-2,0],ch:[-12,-4,0],hd:[0,8,0],hR:[.32,1.16,.13],two:1,bR:[.04,.92,-.38],eR:[-.1,-1,.6],eL:[-.1,-1,-.6],...STP},
 guardX:{h:.86,pel:[-4,-2,0],ch:[-8,-6,5],hd:[4,-3,12],hR:[.20,1.30,.30],hL:[.18,1.16,-.34],bR:[-.62,.76,.16],bL:[0,.9,-.3],eR:[.1,-1,.5],eL:[-.5,-.8,-.7],fR:[.24,.13,8],fL:[-.26,-.13,-32]},
 sDG:{h:.76,pel:[14,2,12],ch:[32,-2,22],hd:[-16,4,-8],hR:[.10,1.16,.46],hL:[.14,1.06,-.38],bR:[-.35,.80,.45],bL:[0,.8,-.5],eR:[-.4,-.7,.8],eL:[-.6,-.5,-.8],fR:[.24,.24,18],fL:[-.24,-.12,-26]},
 sY1:{h:.80,pel:[8,5,0],ch:[20,8,0],hd:[-6,4,0],hR:[.58,1.28,.30],hL:[-.06,1.02,-.26],bR:[.90,.08,.42],eR:[-.2,-.9,.6],eL:[-.8,-.2,-.8],fR:[.48,.08,4],fL:[-.38,-.11,-46]},
 wY2:{h:.86,pel:[10,-1,0],ch:[20,-5,0],hd:[-4,3,0],hR:[.12,1.62,.22],two:1,bR:[-.42,.86,.28],eR:[-.3,-.3,1],eL:[-.2,-.8,-.6],fR:[.34,.09,4],fL:[-.34,-.11,-42]},
 sY2:{h:.76,pel:[-18,8,0],ch:[-32,15,0],hd:[-2,2,0],hR:[.52,1.00,-.04],two:1,bR:[.82,-.34,-.46],eR:[-.1,-.9,.6],eL:[-.4,-.7,-.7],fR:[.48,.07,0],fL:[-.42,-.11,-50]},
 wY3:{h:.72,pel:[-30,8,0],ch:[-50,14,0],hd:[-2,2,0],hR:[.26,.88,-.28],two:1,bR:[-.25,-.55,-.80],eR:[.3,-.7,.4],eL:[-.5,-.6,-.7],fR:[.46,.07,0],fL:[-.42,-.11,-52]},
 sY3:{h:.84,pel:[8,-2,0],ch:[18,-6,0],hd:[-6,2,0],hR:[.54,1.48,.22],two:1,bR:[.66,.66,.36],eR:[-.2,-.9,.6],eL:[-.3,-.8,-.6],fR:[.46,.08,4],fL:[-.38,-.11,-46]},
 wYH:{h:.68,pel:[-30,14,0],ch:[-46,24,0],hd:[-2,-2,0],saya:1,bL:[.8,.5,.1],eR:[-.3,-.4,.9],eL:[-.8,-.1,-.7],fR:[.48,.07,0],fL:[-.42,-.11,-52]},
 sYH:{h:.64,pel:[16,10,0],ch:[32,18,0],hd:[-10,2,0],hR:[.64,1.08,.36],hL:[-.16,.94,-.30],bR:[.90,.06,.43],eR:[-.2,-.9,.6],eL:[-.8,-.2,-.8],fR:[.62,.08,2],fL:[-.54,-.11,-50,0,24]},
 wX1:{h:.82,pel:[22,1,0],ch:[42,2,0],hd:[-10,2,4],hR:[-.10,1.44,.54],hL:[.32,1.16,-.22],bR:[-.62,.42,.66],eR:[-.8,-.1,.7],eL:[-.3,-.8,-.6],fR:[.28,.09,8],fL:[-.32,-.11,-34]},
 sX1:{h:.76,pel:[-26,8,0],ch:[-46,14,0],hd:[-4,2,4],hR:[.54,1.14,-.26],hL:[-.28,1.06,-.38],bR:[.60,-.10,-.79],eR:[.1,-1,.4],eL:[-.6,-.3,-.9],fR:[.50,.07,0],fL:[-.42,-.11,-52]},
 wX3:{h:.74,pel:[-30,8,0],ch:[-52,14,0],hd:[-2,2,4],hR:[.24,.90,-.34],hL:[-.26,1.10,-.40],bR:[-.30,-.50,-.81],eR:[.4,-.6,.3],eL:[-.6,-.3,-.9],fR:[.44,.07,0],fL:[-.40,-.11,-52]},
 sX3:{h:.88,pel:[14,-5,0],ch:[32,-11,0],hd:[-8,-2,4],hR:[.44,1.62,.36],hL:[-.10,1.04,-.42],bR:[.42,.82,.40],eR:[-.3,-.7,.8],eL:[-.7,-.3,-.8],fR:[.44,.09,6],fL:[-.36,-.11,-42]},
 wX4:{h:.92,pel:[10,-8,0],ch:[18,-16,0],hd:[-2,4,0],hR:[.04,1.80,.12],two:1,bR:[-.70,.70,.05],eR:[-.3,0,1],eL:[-.2,-.2,-1],fR:[.30,.09,4],fL:[-.34,-.11,-40]},
 sX4:{h:.60,pel:[-10,18,0],ch:[-16,44,0],hd:[0,-6,0],hR:[.62,.74,.05],two:1,bR:[.93,-.36,0],eR:[-.1,-.8,.7],eL:[-.2,-.8,-.7],fR:[.56,.08,0],fL:[-.46,-.11,-48,0,28]},
 wXK:{h:.80,pel:[-4,-2,0],ch:[-10,-8,0],hd:[0,2,0],hR:[-.02,1.50,.40],hL:[.24,1.12,-.30],bR:[-.6,.75,.2],eR:[-.6,-.3,.9],eL:[-.5,-.7,-.6],fR:[.05,.06,10,0,0],fL:[.18,-.06,0,.44,20],free:2},
 sXK:{h:.88,pel:[22,-20,0],ch:[8,-26,0],hd:[0,12,0],hR:[-.12,1.24,.48],hL:[.06,1.16,-.42],bR:[-.6,.6,.4],eR:[-.7,-.3,.8],eL:[-.6,-.5,-.8],fR:[-.02,.05,15,0,0],fL:[.82,-.01,0,.72,-50],free:2},
 wKT:{h:.80,pel:[-20,4,0],ch:[-30,7,0],hR:[.12,1.16,.22],two:1,bR:[1,.02,-.05],eR:[-.7,-.5,.6],eL:[-.6,-.6,-.6],fR:[.34,.07,2],fL:[-.36,-.10,-46]},
 sKT:{h:.75,pel:[-26,9,0],ch:[-40,16,0],hd:[-2,2,0],hR:[.74,1.24,.02],two:1,bR:[1,.02,0],eR:[-.1,-1,.4],eL:[-.2,-1,-.4],fR:[.56,.06,0],fL:[-.48,-.10,-50,0,18]},
 wKH2:{h:.80,pel:[28,0,0],ch:[52,-2,0],hd:[-14,4,0],hR:[-.02,1.24,.46],two:1,bR:[-.72,.16,.67],eR:[-.7,-.4,.7],eL:[-.1,-.9,-.5],fR:[.30,.09,10],fL:[-.34,-.11,-32]},
 sKH2:{h:.72,pel:[-30,8,0],ch:[-56,14,0],hd:[-6,2,0],hR:[.48,1.08,-.32],two:1,bR:[.46,-.06,-.88],eR:[.1,-1,.4],eL:[-.6,-.6,-.7],fR:[.54,.07,0],fL:[-.46,-.11,-54,0,16]},
 stand1:P1,
 stand2:{h:.82,pel:[-20,-4,0],ch:[-26,-11,0],hd:[-4,-4,0],hR:[.46,1.16,.12],hL:[-.56,1.04,-.34],bR:[.74,.67,0],bL:[-1,0,0],eR:[-.1,-1,.4],eL:[0,-.6,-1],fR:[.44,.06,0],fL:[-.42,-.12,-55]},
 near1:{h:.80,pel:[-26,0,0],ch:[-30,0,0],hL:[-.06,.98,-.34],hR:[.44,1.22,.10],bR:[.42,.88,.12],bL:[1,0,0],eR:[-.1,-1,.4],eL:[-.6,-.3,-.8],fR:[.40,.06,0],fL:[-.38,-.10,-56]},
 near2:{h:.81,pel:[-18,-3,0],ch:[-24,-9,0],hd:[-2,-4,0],hR:[.34,1.18,.16],hL:[-.40,1.12,-.40],bR:[.30,.93,.05],bL:[-1,0,0],eR:[-.1,-1,.4],eL:[0,-.6,-1],fR:[.40,.06,0],fL:[-.40,-.12,-55]},
 stand3:{h:.70,pel:[18,24,0],ch:[28,40,0],hd:[0,16,0],hR:[-.02,1.62,.30],hL:[.88,1.02,-.16],bR:[-.24,.97,0],bL:[1,0,0],eR:[-.7,.1,.7],eL:[0,-.8,-.6],fL:[.60,-.08,0],fR:[-.62,.12,30,0,45]},
 near3:{h:.72,pel:[16,18,0],ch:[26,30,0],hd:[0,12,0],hR:[-.06,1.62,.32],hL:[.40,1.16,-.34],bR:[-.24,.97,0],bL:[.6,.7,0],eR:[-.7,.1,.7],eL:[0,-.8,-.6],fL:[.46,-.08,0],fR:[-.50,.12,30,0,30]},
 stand4:{h:.90,pel:[12,0,0],ch:[12,-1,0],hd:[0,6,0],hR:[.24,.90,.27],hL:[-.06,.84,-.30],bR:[.36,-.93,0],bL:[0,-1,0],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],fR:[.26,.10,4],fL:[-.28,-.10,-28]},
 near4:{h:.88,pel:[12,0,0],ch:[12,-2,0],hd:[0,6,0],hR:[.26,.96,.27],hL:[-.06,.88,-.30],bR:[.62,-.78,0],bL:[0,-1,0],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],fR:[.26,.10,4],fL:[-.28,-.10,-28]},
 stand5:{h:.80,pel:[-18,0,0],ch:[-22,-2,0],hd:[0,0,0],hR:[.60,1.24,.14],hL:[-.52,1.12,-.38],bR:[.87,.5,0],bL:[1,0,0],eR:[0,-1,.4],eL:[-.2,-.7,-1],fR:[.52,.08,0],fL:[-.50,-.12,-58]},
 stand6:{h:.80,pel:[24,2,0],ch:[28,4,0],hd:[0,4,0],hR:[.14,1.02,.20],hL:[.52,1.38,-.12],bR:[1,-.12,0],bL:[0,1,0],eR:[-.8,-.6,.5],eL:[0,-1,-.4],fL:[.44,-.08,0],fR:[-.40,.12,50]},
 near6:{h:.80,pel:[22,2,0],ch:[26,4,0],hd:[0,4,0],hR:[.06,1.02,.24],hL:[.38,1.34,-.16],bR:[.9,.3,0],bL:[0,1,0],eR:[-.8,-.6,.5],eL:[0,-1,-.4],fL:[.42,-.08,0],fR:[-.38,.12,50]},
 stand7:{h:.80,pel:[-12,0,0],ch:[-16,1,0],hd:[0,2,0],hR:[.54,1.04,.22],hL:[-.48,1.30,-.40],bR:[.98,-.17,0],bL:[-1,.3,0],eR:[-.1,-1,.4],eL:[-.1,-.8,-.9],fR:[.50,.10,0],fL:[-.50,-.12,-55]},
 sei0:{h:.78,pel:[20,0,0],ch:[26,-4,0],hd:[0,6,0],hR:[.06,1.12,.26],hL:[.50,1.34,-.02],bR:[.5,.85,0],bL:[0,1,.2],eR:[-.8,-.5,.5],eL:[0,-1,-.5],...STPL},
 sei1:{h:.76,pel:[-20,4,0],ch:[-40,8,0],hd:[-6,8,0],hR:[.56,1.20,-.04],hL:[.36,1.18,-.30],bR:[.25,.25,-.93],bL:[.6,.4,.6],eR:[-.1,-.6,.8],eL:[-.2,-.9,-.4],...STP},
 sJT:{h:.72,pel:[-18,8,0],ch:[-34,18,0],hR:[.58,.86,.02],bR:[.3,.2,-.93],hL:[.10,1.24,-.38],eR:[-.1,-.6,.8],...STP},
 merge:{h:.88,pel:[0,0,0],ch:[0,-14,0],hd:[0,-6,0],hR:[.10,1.46,.62],hL:[.10,1.46,-.62],bR:[.1,.98,.1],bL:[0,1,0],eR:[-.3,-.9,.3],eL:[-.3,-.9,-.3],fR:[.16,.16,10],fL:[-.18,-.16,-20]},
 stand8:{h:.60,pel:[14,16,0],ch:[16,30,0],hd:[0,10,0],hR:[.42,.98,.10],hL:[.46,1.08,-.08],bR:[.08,-.98,-.12],bL:[0,1,0],eR:[.1,-.6,.8],eL:[.1,-.6,-.8],fR:[.56,.12,0],fL:[-.42,-.14,-35]},
 kame:{h:.55,pel:[10,18,0],ch:[12,34,0],hd:[0,16,0],hR:[.38,1.02,.06],hL:[.40,1.12,-.10],bR:[.10,-.95,-.28],bL:[0,1,0],eR:[.1,-.6,.8],eL:[.1,-.6,-.8],fR:[.54,.14,0],fL:[-.42,-.16,-35]},
 kameb:{h:.52,pel:[4,14,0],ch:[0,28,6],hd:[0,20,0],hR:[.32,1.04,.04],hL:[.32,1.12,-.10],bR:[.10,-.95,-.28],bL:[0,1,0],eR:[.1,-.6,.8],eL:[.1,-.6,-.8],fR:[.54,.14,0],fL:[-.46,-.16,-35]},
 wE:{h:.60,pel:[24,14,0],ch:[36,26,0],hd:[0,10,0],hR:[.18,1.08,.36],hL:[.40,1.14,-.10],bR:[.1,-.9,.3],eR:[-.4,-.5,.9],eL:[.1,-.6,-.8],fR:[.56,.12,0],fL:[-.42,-.14,-35]},
 sE:{h:.61,pel:[-8,14,0],ch:[-24,26,0],hd:[0,8,0],hR:[.64,1.16,-.08],hL:[.24,1.12,-.28],bR:[.25,-.75,-.6],eR:[.1,-.6,.8],eL:[.1,-.6,-.8],fR:[.60,.12,0],fL:[-.42,-.14,-35]},
 wEH:{h:.72,pel:[12,0,0],ch:[22,-4,0],hR:[.10,1.66,.24],hL:[.44,1.20,-.14],bR:[.45,-.85,0],eR:[-.2,-.2,1],eL:[.1,-.6,-.8],...STP},
 sEH:{h:.58,pel:[-10,18,0],ch:[-14,42,0],hd:[0,10,0],hR:[.60,.92,.04],hL:[.20,1.02,-.26],bR:[.3,-.93,0],eR:[-.1,-.6,.8],eL:[.1,-.6,-.8],...STP},
 stand9:{h:.89,pel:[-20,0,0],ch:[-30,-2,0],hd:[0,0,0],hR:[.50,1.16,.12],hL:[-.12,.93,-.20],bR:[.90,.42,0],bL:[0,-1,0],eR:[-.1,-1,.5],eL:[-.9,-.3,-.7],fR:[.25,.08,0],fL:[-.25,-.10,-45]},
 near9:{h:.87,pel:[-20,0,0],ch:[-30,0,0],hd:[0,2,0],hR:[.36,1.16,.20],hL:[.02,1.08,-.28],bR:[.80,.60,0],bL:[0,1,0],eR:[-.1,-1,.5],eL:[-.6,-.7,-.7],fR:[.24,.08,0],fL:[-.26,-.10,-45]},
 wG1:{h:.80,pel:[10,2,0],ch:[20,4,0],hd:[0,4,0],hR:[.06,1.20,.34],hL:[.26,1.12,-.24],bR:[1,.05,0],eR:[-.8,-.5,.5],eL:[-.3,-.9,-.4],fR:[.26,.08,0],fL:[-.28,-.10,-45]},
 sG1:{h:.75,pel:[-26,8,0],ch:[-48,14,0],hd:[-4,4,0],hR:[.80,1.32,-.03],hL:[-.34,1.10,-.34],bR:[1,.02,0],eR:[0,-1,.4],eL:[-.6,-.3,-.9],fR:[.52,.06,0],fL:[-.44,-.12,-50]},
 wK1:{h:.90,pel:[14,-6,0],ch:[8,-10,0],hR:[.16,1.14,.36],hL:[.20,1.18,-.28],bR:[.7,.6,.2],eL:[-.4,-.8,-.5],fR:[-.02,.05,10,0,0],fL:[.20,-.05,0,.50,10],free:2},
 sK1:{h:.91,pel:[26,-18,0],ch:[12,-22,0],hd:[0,10,0],hR:[-.06,1.10,.44],hL:[.02,1.12,-.42],bR:[.5,.7,.3],eL:[-.6,-.5,-.8],fR:[-.02,.05,15,0,0],fL:[.74,-.01,0,.80,-55],free:2},
 wKH:{h:.86,pel:[-34,2,0],ch:[-48,6,0],hd:[0,2,0],hR:[.34,1.10,.24],hL:[.10,1.10,-.38],bR:[.7,.6,0],eL:[-.5,-.6,-.7],fR:[.10,.05,10,0,0],fL:[-.40,-.22,-50,.18,40],free:2},
 mKH:{h:.92,pel:[34,-8,8],ch:[4,-10,6],hd:[0,4,0],hR:[-.06,1.12,.46],hL:[.20,1.20,-.40],bR:[.3,.8,.4],eL:[-.5,-.5,-.8],fR:[.02,.04,45,0,15],fL:[.40,-.52,40,.92,25],free:2},
 sKH:{h:.93,pel:[84,-10,10],ch:[34,-16,12],hd:[-10,6,0],hR:[-.26,1.06,.44],hL:[.28,1.16,-.34],bR:[-.1,.7,.7],eL:[-.4,-.6,-.7],fR:[.02,.04,85,0,20],fL:[.76,.14,95,1.12,20],free:2},
 wKN:{h:.72,pel:[-6,18,0],ch:[-10,28,0],hR:[.10,1.06,.40],hL:[.24,1.12,-.24],bR:[.6,.6,.3],eL:[-.4,-.8,-.5],fR:[-.20,.10,0],fL:[.24,-.10,0]},
 sKN:{h:1.10,pel:[8,-20,0],ch:[2,-24,0],hd:[0,16,0],hR:[-.20,1.26,.44],hL:[-.10,1.30,-.44],bR:[.2,.9,.3],eR:[-.7,-.4,.8],eL:[-.7,-.4,-.8],fR:[.13,.06,0,.80,60],fL:[-.36,-.10,0,.22,65],free:2},
 wDI:{h:.88,pel:[-8,0,0],ch:[-14,0,0],hd:[0,-2,0],hR:[.30,1.02,.30],hL:[.02,1.02,-.30],bR:[.7,.4,.3],bL:[0,1,0],eR:[-.5,-.8,.5],eL:[-.6,-.7,-.6],fR:[.25,.08,0],fL:[-.25,-.10,-45]},
 sDI:{h:.87,pel:[10,0,0],ch:[26,-2,0],hd:[0,-6,0],hR:[.10,1.00,.36],hL:[.54,1.30,-.14],bR:[.6,.4,.5],bL:[0,1,0],eR:[-.5,-.8,.5],eL:[-.2,-1,-.4],fR:[.25,.08,0],fL:[-.25,-.10,-45]},
 win5:{h:.92,pel:[0,-6,0],ch:[0,-14,0],hd:[0,-16,0],hR:[.06,1.58,.62],hL:[.06,1.56,-.62],bR:[.2,1,.4],bL:[0,.6,-.8],eR:[-.2,-1,.4],eL:[-.2,-1,-.4],fR:[.10,.18,12],fL:[-.12,-.18,-16]},
 stand10:{h:.93,pel:[-8,0,0],ch:[-10,-2,0],hd:[2,4,7],hR:[.23,.98,.075],hL:[.25,1.03,-.055],bR:[.40,-.90,-.10],bL:[.2,.9,.3],eR:[-.35,-.5,.8],eL:[-.35,-.5,-.8],fR:[.11,.055,3],fL:[-.09,-.055,-16]},
 near10:{h:.92,pel:[-10,0,0],ch:[-14,-2,0],hd:[2,4,5],hR:[.24,1.02,.11],hL:[.27,1.12,-.09],bR:[.62,-.78,-.05],bL:[.2,.9,.3],eR:[-.35,-.6,.8],eL:[-.35,-.6,-.8],fR:[.14,.06,3],fL:[-.12,-.06,-20]},
 stand11:{h:.88,pel:[-26,0,0],ch:[-36,-1,0],hd:[-2,5,3],hR:[.50,1.14,.08],hL:[-.16,1.16,-.38],bR:[.97,.22,0],bL:[-.2,.9,-.3],eR:[-.1,-1,.45],eL:[-.4,-.7,-.8],fR:[.28,.05,0],fL:[-.26,-.08,-52]},
 near11:{h:.87,pel:[-24,0,0],ch:[-34,0,0],hd:[-2,5,3],hR:[.40,1.18,.12],hL:[-.10,1.18,-.38],bR:[.88,.46,0],bL:[-.2,.9,-.3],eR:[-.1,-1,.45],eL:[-.4,-.7,-.8],fR:[.27,.05,0],fL:[-.26,-.08,-52]},
 auto1:{h:.91,pel:[14,0,0],ch:[34,3,0],hd:[-4,6,6],hR:[-.02,1.04,.28],hL:[.62,1.24,.02],bR:[.3,-.8,.4],bL:[.75,.35,.5],eR:[-.6,-.5,.7],eL:[0,-1,-.4],fR:[.13,.06,6],fL:[-.09,-.06,-12]},
 auto2:{h:.91,pel:[-16,0,0],ch:[-36,4,0],hd:[2,6,6],hR:[.62,1.26,-.02],hL:[.06,1.10,-.26],bR:[.72,.36,-.55],bL:[.2,.9,.2],eR:[0,-1,.4],eL:[-.5,-.6,-.7],fR:[.13,.06,3],fL:[-.10,-.06,-20]},
 wT1:{h:.92,pel:[-4,0,0],ch:[2,-3,0],hd:[-2,2,5],hR:[.06,.98,.22],hL:[.24,1.30,-.14],bR:[.4,-.9,.1],bL:[-.55,.8,.1],eR:[-.5,-.5,.7],eL:[0,-1,-.45],fR:[.13,.055,3],fL:[-.10,-.055,-16]},
 sT1:{h:.92,pel:[0,0,0],ch:[10,-1,0],hd:[-2,3,5],hR:[.04,.98,.23],hL:[.46,1.30,-.10],bR:[.4,-.9,.1],bL:[.95,.15,.05],eR:[-.5,-.5,.7],eL:[0,-1,-.45],fR:[.13,.055,3],fL:[-.10,-.055,-16]},
 wT3:{h:.90,pel:[18,0,0],ch:[44,-2,0],hd:[-8,3,5],hR:[-.10,1.00,.24],hL:[.24,1.22,.24],bR:[.3,-.9,.2],bL:[-.3,.5,.8],eR:[-.6,-.5,.7],eL:[.1,-1,-.2],fR:[.16,.07,8],fL:[-.14,-.07,-12]},
 sT3:{h:.88,pel:[-10,4,0],ch:[-24,6,0],hd:[4,4,6],hR:[.02,1.00,.28],hL:[.44,1.30,-.44],bR:[.3,-.9,.2],bL:[.75,.10,-.6],eR:[-.5,-.5,.7],eL:[.1,-1,-.3],fR:[.20,.07,2],fL:[-.18,-.07,-26]},
 sM1:{h:.84,pel:[-30,5,0],ch:[-50,8,0],hd:[-4,5,3],hR:[.80,1.47,-.04],hL:[-.26,1.18,-.36],bR:[.96,.26,0],eR:[0,-1,.4],eL:[-.5,-.4,-.9],fR:[.42,.05,0],fL:[-.32,-.08,-54]},
 wM2:{h:.82,pel:[-6,4,0],ch:[-14,8,0],hd:[-4,6,3],hR:[.26,1.16,-.30],hL:[-.12,1.12,-.38],bR:[.1,.3,-.95],eR:[.4,-.8,.4],eL:[-.5,-.5,-.8],fR:[.36,.06,4],fL:[-.30,-.08,-46]},
 sM2:{h:.81,pel:[8,3,0],ch:[20,6,0],hd:[-6,6,3],hR:[.62,1.20,.30],hL:[.02,1.08,-.38],bR:[.80,.10,.6],eR:[-.2,-1,.5],eL:[-.5,-.5,-.8],fR:[.38,.07,8],fL:[-.30,-.08,-38]},
 wM3:{h:.78,pel:[8,8,0],ch:[16,16,0],hd:[-6,2,3],hR:[.20,.80,.30],hL:[.04,1.06,-.36],bR:[.55,-.6,.4],eR:[-.6,-.4,.7],eL:[-.5,-.5,-.8],fR:[.36,.07,6],fL:[-.30,-.08,-40]},
 sM3:{h:.88,pel:[-20,-2,0],ch:[-34,-6,0],hd:[-2,0,3],hR:[.58,1.56,.04],hL:[-.22,1.04,-.38],bR:[.50,.86,0],eR:[-.1,-.9,.6],eL:[-.5,-.4,-.9],fR:[.38,.05,0],fL:[-.32,-.08,-50]},
 wM4:{h:.74,pel:[26,8,0],ch:[46,14,0],hd:[-10,4,3],hR:[-.04,.94,.48],hL:[.24,1.06,-.24],bR:[-.3,-.3,.9],eR:[-.7,-.2,.7],eL:[-.3,-.7,-.7],fR:[.34,.10,14],fL:[-.36,-.09,-26]},
 sM4:{h:.60,pel:[-20,12,0],ch:[-34,28,0],hd:[-2,-2,3],hR:[.66,.68,-.16],hL:[-.30,1.02,-.40],bR:[.72,-.14,-.68],eR:[.1,-.8,.6],eL:[-.6,-.2,-.9],fR:[.52,.07,0],fL:[-.42,-.10,-52,0,24]},
 win6:{h:.93,pel:[-6,0,0],ch:[-8,-3,0],hd:[4,-2,12],hR:[.22,.98,.075],hL:[.24,1.03,-.055],bR:[.10,-.98,-.10],bL:[.2,.9,.3],eR:[-.35,-.5,.8],eL:[-.35,-.5,-.8],fR:[.08,.055,3],fL:[-.07,-.055,-16]},
 stand12:{h:.90,pel:[-16,0,-2],ch:[-24,-2,2],hd:[-2,2,6],hR:[.44,1.08,.14],hL:[-.10,.98,-.26],bR:[.82,.56,.05],bL:[0,1,0],eR:[-.1,-1,.45],eL:[-.9,-.1,-.7],fR:[.27,.07,2],fL:[-.22,-.09,-40]},
 near12:{h:.87,pel:[-18,1,0],ch:[-28,1,0],hd:[-2,3,4],hR:[.38,1.16,.18],hL:[-.02,1.08,-.32],bR:[.74,.66,.05],bL:[0,1,0],eR:[-.1,-1,.45],eL:[-.6,-.5,-.7],fR:[.28,.07,2],fL:[-.26,-.09,-44]},
 sS1:{h:.83,pel:[-28,5,0],ch:[-50,9,0],hd:[-4,3,3],hR:[.74,1.42,-.12],hL:[-.24,1.12,-.36],bR:[.82,.25,-.50],eR:[0,-1,.4],eL:[-.6,-.4,-.8],fR:[.42,.06,0],fL:[-.32,-.09,-48]},
 sS2:{h:.80,pel:[4,4,0],ch:[14,9,0],hd:[-6,4,3],hR:[.66,1.04,.24],hL:[-.02,1.10,-.38],bR:[.82,.02,.57],eR:[-.2,-1,.5],eL:[-.6,-.4,-.8],fR:[.42,.07,4],fL:[-.32,-.09,-40]},
 sS3:{h:.84,pel:[-18,3,0],ch:[-32,4,0],hd:[-2,2,3],hR:[.70,1.34,.12],hL:[-.16,1.10,-.38],bR:[.52,.84,.10],eR:[-.1,-1,.5],eL:[-.6,-.4,-.8],fR:[.40,.06,0],fL:[-.32,-.09,-46]},
 sS4:{h:.70,pel:[-14,10,0],ch:[-26,24,0],hd:[-2,0,3],hR:[.70,.76,-.10],hL:[-.22,1.02,-.40],bR:[.84,-.30,-.45],eR:[.1,-.9,.5],eL:[-.6,-.3,-.9],fR:[.48,.07,0],fL:[-.38,-.10,-50]},
 wF:{h:.66,pel:[12,16,0],ch:[24,30,0],hd:[-4,2,0],hR:[-.12,.98,.44],hL:[.36,1.06,-.20],bR:[-.45,-.1,.88],eR:[-.7,-.2,.7],eL:[-.2,-.8,-.6],fR:[.36,.08,0],fL:[-.46,-.10,-34,0,24]},
 sF:{h:.70,pel:[-26,10,0],ch:[-54,16,0],hd:[-4,2,0],hR:[.66,1.32,-.28],hL:[-.30,1.12,-.40],bR:[.48,.10,-.87],eR:[.1,-1,.4],eL:[-.6,-.2,-.9],fR:[.54,.07,0],fL:[-.46,-.10,-50,0,24]},
 wBT:{h:.76,pel:[-8,4,0],ch:[-12,8,0],hd:[0,6,0],hR:[.38,1.32,.09],hL:[.36,1.30,-.13],bR:[.08,.80,-.60],eR:[-.1,-1,.5],eL:[-.1,-1,-.5],fR:[.36,.08,0],fL:[-.38,-.10,-46]},
 sBT:{h:.68,pel:[-44,18,0],ch:[-70,26,0],hd:[-8,4,0],hR:[.34,1.20,-.06],hL:[.02,1.02,-.32],bR:[.06,.90,-.42],eR:[.5,-.6,.5],eL:[-.6,-.4,-.7],fR:[.52,.06,-6],fL:[-.54,-.10,-52,0,28]},
 wMN:{h:.84,pel:[14,-2,0],ch:[28,-6,0],hd:[-6,2,0],hR:[-.04,1.70,.26],hL:[.32,1.28,-.20],bR:[-.40,.90,.1],eR:[-.4,0,1],eL:[-.2,-.9,-.4],fR:[.32,.08,4],fL:[-.36,-.10,-40]},
 sMN:{h:.76,pel:[-20,8,0],ch:[-36,14,0],hd:[-4,2,0],hR:[.66,1.38,.0],hL:[-.22,1.04,-.36],bR:[.40,.62,-.68],eR:[-.1,-.9,.6],eL:[-.6,-.3,-.9],fR:[.48,.07,0],fL:[-.42,-.10,-50]},
 win7:{h:.92,pel:[-10,-2,-3],ch:[-14,-5,4],hd:[4,-2,9],hR:[.10,.88,.30],hL:[-.15,1.62,-.10],bR:[.35,-.93,.05],bL:[-.3,.4,.9],eR:[-.6,-.5,.7],eL:[.10,.45,-1],fR:[.14,.12,10],fL:[-.10,-.12,-20]},
 stand13:{h:.86,pel:[4,0,0],ch:[8,2,0],hd:[0,1,0],hR:[.32,1.23,.09],hL:[.45,1.35,-.07],bR:[.34,.40,-.85],bL:[.04,1,.02],eR:[-.3,-1,.6],eL:[-.2,-1,-.5],fL:[.24,-.10,-4],fR:[-.24,.12,34]},
 near13:{h:.83,pel:[-10,2,0],ch:[-14,4,0],hd:[0,2,0],hR:[.42,1.24,.13],hL:[.17,1.20,-.20],bR:[.46,.80,-.38],bL:[.05,1,0],eR:[-.1,-1,.5],eL:[-.6,-.9,-.3],fR:[.32,.08,0],fL:[-.30,-.11,-46]},
 aim:{h:.87,pel:[8,0,0],ch:[14,1,0],hd:[0,3,0],hR:[.36,1.28,.06],hL:[.56,1.41,-.05],bR:[.30,.36,-.88],bL:[0,1,0],eR:[-.3,-1,.6],eL:[-.1,-1,-.5],fL:[.26,-.10,-4],fR:[-.26,.12,34]},
 recoil:{h:.87,pel:[8,-1,0],ch:[15,-2,0],hd:[0,3,0],hR:[.32,1.32,.07],hL:[.49,1.46,-.06],bR:[.28,.40,-.87],bL:[-.24,.97,0],eR:[-.3,-1,.6],eL:[-.2,-1,-.5],fL:[.26,-.10,-4],fR:[-.26,.12,34]},
 hip:{h:.82,pel:[10,3,0],ch:[20,5,0],hd:[-4,3,0],hR:[.30,1.40,.20],hL:[.36,1.16,-.12],bR:[.25,.70,-.66],bL:[0,1,0],eR:[-.2,-.9,.7],eL:[-.6,-.8,-.3],fL:[.28,-.10,0],fR:[-.30,.12,36]},
 hipR:{h:.82,pel:[9,1,0],ch:[20,1,0],hd:[-4,3,0],hR:[.26,1.42,.22],hL:[.27,1.20,-.14],bR:[.2,.75,-.63],bL:[-.25,.97,0],eR:[-.2,-.9,.7],eL:[-.6,-.8,-.3],fL:[.28,-.10,0],fR:[-.30,.12,36]},
 rl1:{h:.86,pel:[4,0,0],ch:[6,3,0],hd:[0,10,0],hR:[.24,1.02,.02],hL:[.28,1.24,-.08],bR:[.1,-.5,.85],bL:[.42,.86,-.28],eR:[-.5,-.7,.7],eL:[-.4,-1,-.4],fL:[.22,-.10,-4],fR:[-.24,.12,34]},
 rl2:{h:.86,pel:[4,0,0],ch:[6,3,0],hd:[0,9,0],hR:[.29,1.15,-.02],hL:[.30,1.28,-.08],bR:[.1,-.4,.9],bL:[.30,.92,-.24],eR:[-.4,-.8,.7],eL:[-.4,-1,-.4],fL:[.22,-.10,-4],fR:[-.24,.12,34]},
 wQ1:{h:.80,pel:[18,3,0],ch:[32,5,0],hR:[.06,1.36,.46],hL:[.24,1.20,-.18],bR:[-.35,.45,.82],bL:[.05,1,0],eR:[-.6,-.4,.7],eL:[-.5,-.9,-.3],fR:[.26,.09,6],fL:[-.28,-.11,-34]},
 sQ1:{h:.78,pel:[-24,6,0],ch:[-44,11,0],hd:[-3,2,0],hR:[.62,1.24,-.18],hL:[.04,1.20,-.34],bR:[.60,.05,-.80],bL:[.05,1,0],eR:[.1,-1,.4],eL:[-.7,-.8,-.4],fR:[.42,.07,0],fL:[-.36,-.11,-50]},
 wQ2:{h:.79,pel:[-22,4,0],ch:[-48,7,0],hd:[-4,2,0],hR:[.34,1.18,-.02],hL:[.08,1.36,-.50],bR:[.5,.4,-.75],bL:[.05,.95,-.3],eR:[.1,-1,.4],eL:[-.6,-.4,-.8],fR:[.38,.07,0],fL:[-.34,-.11,-46]},
 sQ2:{h:.78,pel:[14,6,0],ch:[30,10,0],hd:[-6,2,0],hR:[.08,1.16,.34],hL:[.60,1.38,.05],bR:[.3,.7,.5],bL:[.10,.92,.38],eR:[-.6,-.7,.5],eL:[-.1,-.9,-.6],fR:[.38,.08,4],fL:[-.34,-.11,-40]},
 wQ3:{h:.77,pel:[34,3,0],ch:[62,5,0],hd:[-16,2,0],hR:[-.10,1.30,.36],hL:[.36,1.24,.02],bR:[-.2,.9,.3],bL:[.05,1,.1],eR:[-.7,-.3,.6],eL:[-.2,-1,-.4],fR:[.24,.10,20],fL:[-.26,-.12,-14]},
 sQ3:{h:.75,pel:[-42,6,0],ch:[-78,9,0],hd:[-2,2,0],hR:[.13,1.37,-.12],hL:[-.10,1.18,-.40],bR:[-.35,.75,-.55],bL:[.05,1,0],eR:[1,-.05,.25],eL:[-.7,-.6,-.5],fR:[.44,.06,-6],fL:[-.38,-.11,-56]},
 wQH:{h:.76,pel:[18,8,0],ch:[36,12,0],hd:[-8,2,0],hR:[-.10,1.12,.34],hL:[.62,1.14,-.05],bR:[-.75,.5,.4],bL:[.02,1,.08],eR:[-.8,-.3,.5],eL:[-.1,-1,-.4],fL:[.40,-.08,0],fR:[-.36,.12,40]},
 sQH:{h:.72,pel:[-26,12,0],ch:[-50,18,0],hd:[-3,0,0],hR:[.60,1.15,-.03],hL:[.02,1.22,-.36],bR:[-.80,.55,-.20],bL:[.05,1,0],eR:[-.1,-1,.4],eL:[-.7,-.8,-.4],fR:[.50,.07,0],fL:[-.44,-.11,-52,0,22]},
 wQK:{h:.78,pel:[-20,4,0],ch:[-24,8,0],hR:[.34,1.18,.14],hL:[.20,1.16,-.26],bR:[.5,.7,-.4],bL:[.05,1,0],eL:[-.6,-.8,-.4],fR:[.12,.08,10,0,0],fL:[-.26,-.22,-40,.10,30],free:2},
 sQK:{h:.76,pel:[34,-6,6],ch:[16,-6,4],hd:[-4,6,0],hR:[.10,1.20,.40],hL:[.24,1.20,-.24],bR:[.4,.8,.1],bL:[.05,1,0],eL:[-.5,-.9,-.4],fR:[.04,.06,40,0,10],fL:[.70,.02,70,.30,0],free:2},
 win8:{h:.92,pel:[-4,0,0],ch:[-6,-3,0],hd:[2,0,0],hR:[.18,.90,.40],hL:[.20,.90,-.38],bR:[.80,-.55,.2],bL:[.92,.36,0],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],fR:[.16,.14,14],fL:[-.10,-.15,-22]},
 stand14:{h:.91,pel:[-10,0,3],ch:[-12,-3,-4],hd:[-6,2,12],hR:[.16,.90,.40],hL:[.17,1.39,-.02],bR:[.62,-.72,.30],bL:[.1,.8,.55],eR:[-.6,-.5,.7],eL:[-.2,-.8,-.7],fR:[.16,.05,4],fL:[-.12,.03,-22]},
 near14:{h:.86,pel:[-14,2,0],ch:[-20,2,-3],hd:[-6,3,10],hR:[.34,1.06,.30],hL:[.14,1.36,-.08],bR:[.84,.10,.35],bL:[.1,.8,.5],eR:[-.4,-.8,.7],eL:[-.2,-.8,-.7],fR:[.28,.07,2],fL:[-.24,-.09,-40]},
 chi:{h:.90,pel:[0,-8,0],ch:[0,-20,0],hd:[0,-22,14],hR:[-.02,1.16,.62],hL:[.02,1.20,-.60],bR:[.3,-.6,.7],bL:[0,.6,-.7],eR:[-.3,-1,.3],eL:[-.3,-1,-.3],fR:[.20,.12,10],fL:[-.20,-.12,-20]},
 chiH:{h:.87,pel:[8,-12,0],ch:[14,-28,8],hd:[-4,-28,18],hR:[-.06,1.20,.60],hL:[-.02,1.26,-.60],bR:[.2,-.5,.8],bL:[0,.6,-.7],eR:[-.3,-1,.3],eL:[-.3,-1,-.3],fR:[.20,.12,10],fL:[-.22,-.12,-20]},
 wZ1:{h:.82,pel:[30,0,0],ch:[58,-2,0],hd:[-16,2,8],hR:[-.22,1.38,.56],hL:[.36,1.30,-.18],bR:[-.6,.3,.75],eR:[-.8,-.1,.7],eL:[-.2,-.9,-.5],fR:[.26,.10,14],fL:[-.30,-.11,-26]},
 sZ1:{h:.76,pel:[-32,8,0],ch:[-58,16,0],hd:[-4,2,8],hR:[.48,1.12,-.40],hL:[-.34,1.24,-.44],bR:[.40,-.05,-.92],eR:[.2,-1,.4],eL:[-.6,-.2,-.9],fR:[.48,.07,0],fL:[-.42,-.11,-54]},
 wZ2:{h:.78,pel:[-34,4,0],ch:[-64,8,0],hd:[-6,2,8],hR:[.20,1.30,-.48],hL:[-.30,1.16,-.42],bR:[-.35,.4,-.85],eR:[.6,-.5,.3],eL:[-.6,-.2,-.9],fR:[.44,.07,0],fL:[-.40,-.11,-54]},
 sZ2:{h:.78,pel:[28,4,0],ch:[54,6,0],hd:[-14,2,10],hR:[.40,1.24,.56],hL:[.18,1.26,-.44],bR:[.45,.25,.86],eR:[-.3,-.8,.7],eL:[-.4,-.6,-.7],fL:[.40,-.08,0],fR:[-.38,.11,46]},
 wZS:{h:.84,pel:[18,-4,0],ch:[34,-10,0],hd:[-8,-4,10],hR:[-.10,1.54,.46],hL:[.40,1.26,-.18],bR:[-.4,.85,.3],eR:[-.7,-.1,.8],eL:[-.2,-.9,-.5],fR:[.22,.09,8],fL:[-.26,-.10,-30]},
 sZS:{h:.80,pel:[-20,4,0],ch:[-40,8,0],hd:[-2,0,8],hR:[.62,1.44,-.22],hL:[-.28,1.20,-.50],bR:[.55,.55,-.62],eR:[.1,-.8,.6],eL:[-.6,-.2,-.9],fR:[.42,.07,0],fL:[-.38,-.10,-48]},
 wZB:{h:.94,pel:[6,-10,0],ch:[8,-22,0],hd:[0,-6,6],hR:[-.04,1.96,.10],hL:[-.02,1.92,-.10],bR:[-.25,-.95,0],bL:[0,1,0],eR:[-.2,0,1],eL:[-.2,0,-1],fR:[.18,.10,6],fL:[-.20,-.10,-24]},
 sZB:{h:.50,pel:[-4,34,0],ch:[-6,62,0],hd:[0,14,0],hR:[.56,.42,.04],hL:[.50,.50,-.04],bR:[.10,-.99,0],bL:[0,1,0],eR:[-.3,-.2,.9],eL:[-.3,-.2,-.9],fR:[.44,.12,0],fL:[-.42,-.12,-38,0,40]},
 win9:{h:.82,pel:[0,10,0],ch:[0,24,0],hd:[0,26,0],hR:[.10,.96,.58],hL:[.20,1.22,-.02],bR:[.2,-.7,.7],bL:[.1,.8,.5],eR:[-.5,-.6,.7],eL:[-.2,-.8,-.7],fR:[.20,.08,4],fL:[-.24,.06,-20,0,34]},
 sute:{h:.66,pel:[4,26,0],ch:[6,44,0],hd:[0,24,0],hR:[-.30,1.12,.52],hL:[-.10,1.02,-.58],bR:[-.5,.2,.8],bL:[0,0,-1],eR:[-.6,.2,.8],eL:[-.6,.2,-.8],fL:[.40,-.14,-10],fR:[-.44,.14,30,0,25]},
 wUP:{h:.66,pel:[24,16,0],ch:[36,30,0],hR:[-.34,.72,.34],bR:[-.75,-.6,.2],hL:[.30,1.1,-.25],eR:[-.7,0,.7],...STPL},
 sUP:{h:.84,pel:[-16,-2,0],ch:[-26,-10,0],hd:[0,-6,0],hR:[.50,1.62,.08],bR:[.42,.90,0],hL:[-.30,1.0,-.34],eR:[-.1,-.8,.7],...STP},
 leap:{h:1.02,pel:[8,-10,0],ch:[18,-18,0],hd:[0,4,0],hR:[-.15,1.98,.2],bR:[-.6,.8,0],hL:[.35,1.55,-.25],eR:[-.4,0,1],fR:[.15,.12,0,.42,30],fL:[-.38,-.10,0,.55,60],free:1},
 sLP:{h:.60,pel:[-14,18,0],ch:[-20,48,0],hR:[.62,.74,.05],bR:[.80,-.6,0],hL:[-.25,1.0,-.40],eR:[-.1,-.8,.7],...STP},
 sPT:{h:.84,pel:[-16,2,0],ch:[-30,6,0],hd:[0,2,0],hR:[.74,1.26,.04],bR:[1,.04,0],hL:[-.12,.92,-.32],eR:[-.1,-1,.4],fR:[.42,.08,0],fL:[-.34,-.12,-40]},
 mu0:{h:.86,pel:[4,0,0],ch:[4,-2,0],hd:[0,10,0],hR:[.16,.86,.32],hL:[.02,.84,-.32],bR:[.2,-.98,0],bL:[0,-1,0],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],fR:[.12,.12,8],fL:[-.14,-.12,-12]},
 mu1:{h:.78,pel:[40,0,0],ch:[66,4,-6],hd:[-20,4,0],hR:[.14,1.04,.44],hL:[.18,.98,-.30],bR:[.5,-.3,.8],eR:[-.5,-.6,.7],fR:[.24,.18,30],fL:[-.28,-.12,-10]},
 guard:{h:.76,pel:[-10,4,0],ch:[-14,10,0],hd:[0,4,0],hR:[.40,1.30,.10],hL:[.34,1.26,-.18],bR:[.10,.72,-.68],bL:[0,1,0],eR:[-.1,-1,.5],eL:[-.1,-1,-.5],...STP},
 block:{h:.72,pel:[-6,-4,0],ch:[-8,-6,0],hd:[0,8,0],hR:[.30,1.32,.08],hL:[.24,1.26,-.18],bR:[.05,.72,-.68],eR:[-.1,-1,.5],eL:[-.1,-1,-.5],...STP},
 wOV:{h:.90,pel:[14,-6,0],ch:[26,-12,0],hR:[-.06,1.74,.24],bR:[-.55,.83,0],hL:[.30,1.35,-.20],eR:[-.4,0,1]},
 sOV:{h:.70,pel:[-14,14,0],ch:[-22,34,0],hR:[.66,.98,.06],bR:[.86,-.45,0],hL:[-.15,.95,-.34],eR:[-.1,-.8,.7],...STP},
 wTH:{h:.72,pel:[26,6,0],ch:[38,10,0],hR:[-.22,1.08,.32],bR:[1,.05,-.1],hL:[.38,1.06,-.14],eR:[-1,.1,.4],...STPL},
 sTH:{h:.70,pel:[-34,10,0],ch:[-48,17,0],hR:[.86,1.26,.02],bR:[1,.02,0],hL:[-.30,1.00,-.30],eR:[-.1,-1,.3],fR:[.60,.06,0],fL:[-.54,-.10,-50,0,26]},
 wRL:{h:.82,pel:[26,2,0],ch:[46,2,0],hR:[-.10,1.36,.56],bR:[-.55,.25,.8],hL:[.34,1.22,-.18],eR:[-.8,-.2,.7]},
 sRL:{h:.76,pel:[-24,8,0],ch:[-44,14,0],hR:[.52,1.16,-.24],bR:[.62,-.06,-.78],hL:[-.22,1.0,-.34],eR:[.1,-1,.4],...STP},
 wLR:{h:.80,pel:[-24,4,0],ch:[-46,8,0],hR:[.26,1.34,-.36],bR:[-.3,.3,-.9],hL:[-.2,1.05,-.34],eR:[.5,-.6,.3]},
 sLR:{h:.76,pel:[18,4,0],ch:[34,4,0],hR:[.48,1.20,.50],bR:[.60,0,.8],hL:[.1,1.1,-.40],eR:[-.3,-.8,.6],...STPL},
 flow0:{h:.78,pel:[-4,-2,0],ch:[-8,-6,-6],hR:[.48,1.24,.24],bR:[.45,.70,.55],hL:[-.40,1.20,-.45],eR:[-.1,-1,.4],eL:[0,-.6,-1],...NEU},
 flow1:{h:.76,pel:[34,0,0],ch:[52,0,-8],hR:[.34,1.12,.50],bR:[.55,.20,.80],hL:[.24,1.22,-.36],eR:[-.3,-.8,.6],fR:[.30,.14,20],fL:[-.34,-.10,-30]},
 hit1:{h:.80,pel:[6,-10,0],ch:[14,-26,4],hd:[0,14,0],hR:[.26,1.40,.48],hL:[.30,1.30,-.52],bR:[.2,.9,.3],eR:[-.2,-.5,1],eL:[-.2,-.5,-1]},
 hit2:{h:.78,pel:[-8,-6,0],ch:[-30,-16,-14],hd:[-12,8,0],hR:[.10,1.20,.52],hL:[.36,1.25,-.40],bR:[.3,.6,.6],eR:[-.4,-.4,1],eL:[-.2,-.5,-1]},
 gut:{h:.72,pel:[0,10,0],ch:[8,40,4],hd:[0,20,0],hR:[.34,.96,.22],hL:[.30,1.02,-.06],bR:[.6,-.8,0],eR:[-.3,-.7,.7],eL:[-.3,-.7,-.7]},
 daze:{h:.74,pel:[10,-4,6],ch:[20,8,14],hd:[10,24,16],hR:[.16,.78,.42],hL:[.12,.82,-.42],bR:[.5,-.8,.2],eR:[-.4,-.6,.8],eL:[-.4,-.6,-.8],fR:[.22,.18,14],fL:[-.26,-.18,-34]},
 pass:{h:.66,pel:[-20,24,0],ch:[-46,44,-6],hd:[0,10,0],hR:[.80,.86,.10],hL:[-.2,.9,-.4],bR:[1,-.3,0],eR:[-.1,-.8,.5],...STPL},
 air:{h:.62,pel:[0,-50,4],ch:[0,-58,4],hd:[0,-30,8],hR:[.30,1.00,.60],hL:[.40,1.00,-.55],bR:[.3,.8,.4],eR:[-.4,.2,1],eL:[-.4,.2,-1],fR:[.62,.18,20,.35,-10],fL:[.52,-.20,-20,.40,0],free:1},
 down:{h:.15,pel:[0,-84,6],ch:[0,-80,4],hd:[0,-66,14],hR:[-.42,.08,.62],hL:[-.30,.10,-.58],bR:[.2,.05,1],eR:[-.4,.4,1],eL:[-.4,.4,-1],fR:[.78,.18,30,0,-35],fL:[.62,-.20,-30,0,-20],free:1},
 knee:{h:.47,pel:[0,10,0],ch:[6,30,6],hd:[0,10,0],hR:[.30,.62,.20],hL:[.34,.74,.06],bR:[.7,-.6,.2],eR:[-.4,-.5,.8],eL:[-.4,-.5,-.8],fR:[.34,.14,0],fL:[-.36,-.12,0,0,62]},
 dashF:{h:.74,pel:[0,16,0],ch:[-6,24,0],hd:[0,-6,0],hR:[.30,1.06,.28],hL:[.20,1.10,-.30],bR:[.95,.2,0]},
 dashB:{h:.76,pel:[0,-10,0],ch:[-10,-12,0],hd:[0,10,0],hR:[.42,1.18,.16],hL:[-.10,1.15,-.36],bR:[.9,.4,0]},
 run:{h:.85,pel:[-4,8,0],ch:[-8,17,0],hd:[0,2,0],hR:[-.16,.96,.36],hL:[.30,1.12,-.24],bR:[.72,-.45,.5],eR:[-1,-.3,.5],eL:[-.6,-.7,-.5],fR:[.05,.09,0],fL:[-.05,-.09,0]},
 win1:{h:.92,pel:[8,0,0],ch:[14,-3,0],hd:[-10,-4,0],hR:[.20,.92,.30],hL:[-.06,.88,-.32],bR:[.45,-.88,.1],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],...NEU},
 win2:{h:.92,pel:[-6,0,0],ch:[-8,-4,0],hd:[8,0,0],hR:[.34,1.44,.06],hL:[-.10,.98,-.34],bR:[.05,1,.05],eR:[-.1,-1,.4],eL:[-.6,-.5,-.7],...NEU},
 win3:{h:.88,pel:[6,-6,0],ch:[10,-14,0],hd:[0,-10,0],hR:[.02,1.98,.24],hL:[-.02,.92,-.46],bR:[.1,1,0],eR:[-.3,-.4,.9],eL:[-.5,-.2,-.9],fR:[.28,.20,10],fL:[-.30,-.20,-30]},
 win4:{h:.92,pel:[-10,0,0],ch:[-14,2,0],hd:[-6,10,0],hR:[.16,.88,.28],hL:[-.04,.86,-.30],bR:[.1,-1,0],bL:[0,-1,0],eR:[-.6,-.5,.7],eL:[-.6,-.5,-.7],fR:[.10,.11,8],fL:[-.10,-.11,-10]}};
for(const k in POSE){const p=POSE[k];if(p.saya){const R=Eu(...p.pel),at=v=>add([0,p.h,0],mv(R,v));p.hR=add(at([.168,.099,-.190]),[-.012,.010,.068]);p.hL=add(at([.075,.042,-.202]),[-.030,.030,-.052]);p.bR=mv(R,[-.83,-.50,-.10])}if(p.two){const b=nz(p.bR),q={...DEF,...p},hd=(s,h,e)=>nz(sub(h,ik(shoulder(q,s),h,UA,FA,e)[0])),g=add(p.hR,mul(hd('R',p.hR,q.eR),.078));let h=sub(g,mul(b,.125));const c=h;for(let i=0;i<5;i++)h=sub(c,mul(hd('L',h,q.eL),.078));p.hL=h;p.bL=p.bR}}
const BAKED={R:{},L:{}};for(const k in POSE){BAKED.R[k]=bake(POSE[k]);BAKED.L[k]=bake(mirror(POSE[k]))}

// ===== 技 su:発生 ac:持続 rec:硬直（フレーム） post:体勢を崩す量 arc:当たる角度（片側） trk:出し始めに相手を追う速さ（度/フレーム） =====
const MOVES={
 // 組み手の門弟と高弟。出が遅く、読みやすい
 W1:{su:16,ac:3,rec:20,dmg:5,post:10,reach:1.26,arc:65,trk:6,go:[6,16,.42],kb:.06,stun:18,stop:5,sfx:'sw1',keys:[[9,'wRL'],[12,'wRL'],[16,'sRL','out'],[23,'sRL']]},
 W2:{su:18,ac:3,rec:21,dmg:6,post:12,reach:1.44,arc:22,trk:4,go:[7,18,.60],kb:.08,stun:19,stop:6,sfx:'sw2',keys:[[9,'wTH'],[14,'wTH'],[18,'sTH','out'],[27,'sTH']]},
 W3:{su:21,ac:3,rec:24,dmg:9,post:20,reach:1.34,arc:32,trk:4,go:[9,21,.60],kb:.12,stun:24,stop:8,sfx:'sw2',keys:[[11,'wOV'],[16,'wOV'],[20,'sOV','in'],[31,'sOV']]},
 W4:{su:18,ac:3,rec:21,dmg:5,post:22,reach:1.20,arc:36,trk:5,go:[6,17,.50],kb:.12,stun:21,stop:7,kick:1,sfx:'cloth',keys:[[10,'wK1'],[14,'wK1'],[18,'sK1','out'],[24,'sK1'],[34,'near9']]},
 W5:{su:12,ac:3,rec:15,dmg:5,post:11,reach:1.28,arc:70,trk:8,go:[3,12,.44],kb:.05,stun:18,stop:5,sfx:'sw1',keys:[[6,'wLR'],[12,'sLR','out'],[17,'sLR']],next:'W6'},
 W6:{su:11,ac:3,rec:19,dmg:6,post:13,reach:1.28,arc:60,trk:8,go:[2,11,.36],kb:.11,stun:21,stop:6,sfx:'sw1',keys:[[5,'wOV'],[11,'sJT','out'],[18,'sJT']]},
 // 潮汐。nagare=出始めで攻撃を流す、tail=尾（1左 2右）、pull=引き寄せる。F=フミ U=サツキ V=アンキューバル
 F1:{su:9,ac:3,rec:14,dmg:5,post:8,reach:1.58,arc:70,trk:9,go:[2,10,.46],kb:.05,stun:19,stop:5,sfx:'sw1',keys:[[4,'wF1'],[9,'sF1','out'],[14,'sF1']],next:'F2'},
 F2:{su:9,ac:3,rec:14,dmg:5,post:8,reach:1.56,arc:65,trk:9,go:[1,8,.34],kb:.05,stun:19,stop:5,sfx:'sw1',keys:[[9,'sF2','out'],[14,'sF2']],next:'F3'},
 F3:{su:9,ac:3,rec:14,dmg:5,post:9,reach:1.56,arc:70,trk:9,go:[1,8,.34],kb:.05,stun:20,stop:5,sfx:'sw2',keys:[[9,'sF3','out'],[14,'sF3']],next:'F4'},
 F4:{su:11,ac:3,rec:21,dmg:7,post:14,reach:1.60,arc:50,trk:7,go:[2,11,.42],kb:.15,stun:25,stop:8,sfx:'sw2',keys:[[5,'wY2'],[11,'sY2','out'],[19,'sY2']]},
 FG:{su:17,ac:4,rec:23,dmg:9,post:18,reach:1.66,arc:70,trk:9,go:[3,18,1.15],kb:.13,stun:27,stop:9,big:1,nagare:1,sfx:'sw3',keys:[[4,'wFG','out'],[12,'wFG'],[17,'sFG','out'],[28,'sFG']]},
 FR:{su:7,ac:3,rec:16,dmg:6,post:12,reach:1.60,arc:80,trk:14,go:[1,7,.44],kb:.07,stun:22,stop:6,sfx:'sw2',keys:[[7,'sF2','out'],[13,'sF2']],next:'F3'},
 FH:{su:20,ac:4,rec:25,dmg:11,post:30,reach:1.68,arc:75,trk:4,go:[9,21,.85],kb:.18,stun:31,stop:11,big:1,sfx:'sw3',keys:[[10,'wFH'],[15,'wFH'],[20,'sFH','out'],[32,'sFH']]},
 U1:{su:11,ac:3,rec:17,dmg:6,post:11,reach:1.56,arc:42,trk:8,go:[3,11,.40],kb:.06,stun:20,stop:6,br:.7,sfx:'sw2',keys:[[5,'wU1'],[11,'sU1','in'],[17,'sU1']],next:'U2'},
 U2:{su:12,ac:3,rec:22,dmg:7,post:14,reach:1.58,arc:80,trk:7,go:[2,12,.36],kb:.14,stun:24,stop:7,br:.8,sfx:'sw2',keys:[[6,'wKH2'],[12,'sU2','out'],[20,'sU2']]},
 UH:{su:23,ac:4,rec:30,dmg:15,post:36,reach:1.64,arc:34,trk:4,go:[10,23,1.05],kb:.20,stun:33,stop:13,big:1,br:1.7,sfx:'sw3',keys:[[12,'wUH'],[17,'wUH'],[22,'sUH','in'],[34,'sUH'],[44,'lean']]},
 V1:{su:9,ac:3,rec:14,dmg:6,post:10,reach:1.60,arc:75,trk:11,go:[2,9,.36],kb:.05,stun:19,stop:6,sfx:'sw2',keys:[[4,'wV1'],[9,'sV1','out'],[14,'sV1']],next:'V2'},
 V2:{su:10,ac:3,rec:15,dmg:5,post:11,reach:1.95,arc:26,trk:11,go:[1,10,.16],kb:.04,stun:20,stop:5,tail:1,blunt:1,sfx:'cloth',keys:[[10,'sV2','out'],[15,'sV2']],next:'V3'},
 V3:{su:9,ac:3,rec:15,dmg:5,post:11,reach:1.95,arc:26,trk:11,go:[1,9,.16],kb:.04,stun:21,stop:5,tail:2,blunt:1,sfx:'cloth',keys:[[9,'sV3','out'],[14,'sV3']],next:'V4'},
 V4:{su:11,ac:3,rec:21,dmg:8,post:15,reach:1.72,arc:24,trk:9,go:[2,11,.50],kb:.16,stun:25,stop:8,sfx:'sw2',keys:[[5,'wG1'],[11,'sV4','out'],[18,'sV4']]},
 VH:{su:19,ac:4,rec:24,dmg:5,post:18,reach:2.75,arc:20,trk:6,go:[0,1,0],kb:0,stun:40,stop:7,big:1,tail:3,pull:1,blunt:1,sfx:'sw3',keys:[[11,'wVH','out'],[19,'sVH','out'],[30,'sVH']],nh:'VT'},
 VT:{su:12,ac:4,rec:23,dmg:10,post:20,reach:1.66,arc:60,trk:14,go:[2,12,.40],kb:.18,stun:30,stop:10,big:1,sfx:'sw3',keys:[[6,'wX1'],[12,'sX1','out'],[21,'sX1']]},
 VC:{su:8,ac:4,rec:17,dmg:6,post:14,reach:1.75,arc:120,trk:20,go:[1,8,.40],kb:.12,stun:28,stop:9,sfx:'sw2',keys:[[3,'wV1'],[8,'sV1','out'],[15,'sV1']]},
 // 桜月。iai=鞘から抜く、noto=振り終わりに納める。Y=サヤ X=ツキヨモズ KK・KH・KI=カクヤ
 Y1:{su:11,ac:3,rec:16,dmg:6,post:11,reach:1.62,arc:70,trk:8,go:[3,11,.34],kb:.06,stun:20,stop:6,iai:1,sfx:'sw2',keys:[[6,'near15'],[11,'sY1','out'],[17,'sY1']],next:'Y2'},
 Y2:{su:11,ac:3,rec:17,dmg:6,post:12,reach:1.58,arc:55,trk:8,go:[2,11,.32],kb:.06,stun:21,stop:6,sfx:'sw2',keys:[[5,'wY2'],[11,'sY2','out'],[17,'sY2']],next:'Y3'},
 Y3:{su:12,ac:3,rec:27,dmg:8,post:18,reach:1.62,arc:50,trk:6,go:[3,12,.36],kb:.17,stun:26,stop:8,noto:1,sfx:'sw2',keys:[[5,'wY3'],[12,'sY3','out'],[20,'sY3'],[33,'near15']]},
 YH:{su:23,ac:4,rec:28,dmg:11,post:28,reach:1.86,arc:64,trk:4,go:[13,24,1.05],kb:.18,stun:32,stop:12,big:1,iai:1,sfx:'sw3',keys:[[11,'wYH','out'],[18,'wYH'],[22,'sYH','in'],[34,'sYH'],[48,'near15']]},
 X1:{su:10,ac:3,rec:15,dmg:6,post:11,reach:1.58,arc:80,trk:9,go:[2,10,.52],kb:.05,stun:19,stop:6,sfx:'sw2',keys:[[5,'wX1'],[10,'sX1','out'],[15,'sX1']],next:'X2'},
 X2:{su:10,ac:3,rec:17,dmg:5,post:18,reach:1.26,arc:38,trk:8,go:[1,10,.46],kb:.05,stun:21,stop:7,kick:1,sfx:'cloth',keys:[[5,'wXK'],[10,'sXK','out'],[15,'sXK']],next:'X3'},
 X3:{su:10,ac:3,rec:16,dmg:6,post:12,reach:1.56,arc:55,trk:8,go:[1,10,.42],kb:.06,stun:22,stop:6,sfx:'sw2',keys:[[4,'wX3'],[10,'sX3','out'],[16,'sX3']],next:'X4'},
 X4:{su:14,ac:4,rec:25,dmg:10,post:24,reach:1.60,arc:32,trk:5,go:[3,14,.60],kb:.19,stun:30,stop:10,big:1,sfx:'sw3',keys:[[6,'wX4'],[13,'sX4','in'],[24,'sX4']]},
 XH:{su:21,ac:4,rec:26,dmg:14,post:40,reach:1.62,arc:30,trk:4,go:[9,21,1.0],kb:.19,stun:32,stop:12,big:1,sfx:'sw3',keys:[[9,'wX4'],[15,'wX4'],[20,'sX4','in'],[33,'sX4']]},
 XR:{su:7,ac:3,rec:16,dmg:7,post:14,reach:1.60,arc:85,trk:16,go:[1,7,.50],kb:.08,stun:23,stop:7,sfx:'sw2',keys:[[2,'wX3'],[7,'sX3','out'],[13,'sX3']],next:'X4'},
 KK1:{su:9,ac:3,rec:15,dmg:6,post:10,reach:1.62,arc:60,trk:8,go:[2,10,.38],kb:.05,stun:19,stop:6,sfx:'sw2',keys:[[4,'wY3'],[9,'sY3','out'],[15,'sY3']],next:'KK2'},
 KK2:{su:10,ac:3,rec:16,dmg:6,post:10,reach:1.60,arc:70,trk:8,go:[1,10,.34],kb:.05,stun:20,stop:6,sfx:'sw2',keys:[[4,'wX1'],[10,'sY2','out'],[16,'sY2']],next:'KK3'},
 KK3:{su:12,ac:3,rec:21,dmg:8,post:15,reach:1.86,arc:20,trk:5,go:[3,12,.50],kb:.15,stun:24,stop:8,sfx:'sw2',keys:[[6,'wKT'],[12,'sKT','out'],[19,'sKT']]},
 KKH:{su:22,ac:5,rec:25,dmg:13,post:33,reach:1.72,arc:105,trk:4,go:[9,22,.62],kb:.19,stun:32,stop:11,big:1,sfx:'sw3',keys:[[12,'wKH2'],[17,'wKH2'],[22,'sKH2','out'],[34,'sKH2']]},
 KI:{su:7,ac:3,rec:29,dmg:7,post:18,reach:2.25,arc:26,trk:12,go:[1,8,.95],kb:.16,stun:30,stop:14,big:1,pierce:1,iai:1,sfx:'sw3',keys:[[3,'wYH','out'],[7,'sYH','out'],[26,'sYH'],[42,'near17']]},
 L1:{su:9,ac:3,rec:13,dmg:5,post:10,reach:1.26,arc:75,trk:9,go:[2,10,.42],kb:.05,stun:17,stop:5,sfx:'sw1',keys:[[4,'wRL'],[9,'sRL','out'],[14,'sRL']],next:'L2'},
 L2:{su:8,ac:3,rec:14,dmg:5,post:10,reach:1.26,arc:75,trk:9,go:[1,9,.34],kb:.05,stun:18,stop:5,sfx:'sw1',keys:[[3,'wLR'],[8,'sLR','out'],[14,'sLR']],next:'L3'},
 L3:{su:11,ac:3,rec:19,dmg:8,post:14,reach:1.42,arc:34,trk:5,go:[4,12,.52],kb:.13,stun:22,stop:7,sfx:'sw2',keys:[[6,'wTH'],[11,'sTH','out'],[18,'sTH']]},
 H:{su:21,ac:4,rec:24,dmg:14,post:34,reach:1.36,arc:27,trk:3.4,go:[11,22,.85],kb:.17,stun:30,stop:10,big:1,sfx:'sw3',keys:[[11,'wOV'],[15,'wOV'],[19,'sOV','in'],[31,'sOV']]},
 T:{su:13,ac:8,rec:33,dmg:16,post:42,reach:1.30,arc:22,trk:1.6,go:[4,17,2.0],kb:.24,stun:34,stop:13,big:1,charge:1,sfx:'sw3',keys:[[3,'wTH'],[9,'sTH','out'],[26,'sTH']]},
 // 狂暴：弱でどれかが出る
 A1:{su:8,ac:3,rec:15,dmg:5,post:11,reach:1.32,arc:80,trk:9,go:[1,9,.60],kb:.05,stun:17,stop:5,sfx:'sw1',keys:[[3,'wRL'],[8,'sRL','out'],[14,'sRL']]},
 A2:{su:7,ac:3,rec:15,dmg:5,post:11,reach:1.32,arc:80,trk:9,go:[1,8,.55],kb:.05,stun:17,stop:5,sfx:'sw1',keys:[[3,'wLR'],[7,'sLR','out'],[13,'sLR']]},
 A3:{su:13,ac:3,rec:19,dmg:9,post:20,reach:1.36,arc:34,trk:6,go:[4,13,.75],kb:.10,stun:23,stop:8,sfx:'sw2',keys:[[6,'wOV'],[12,'sOV','in'],[20,'sOV']]},
 A4:{su:10,ac:3,rec:17,dmg:7,post:14,reach:1.30,arc:40,trk:7,go:[2,10,.60],kb:.07,stun:20,stop:6,sfx:'sw2',keys:[[4,'wUP'],[10,'sUP','out'],[17,'sUP']]},
 B:{su:21,ac:5,rec:27,dmg:12,post:32,reach:1.42,arc:42,trk:4,go:[4,20,2.5],kb:.20,stun:32,stop:12,big:1,sfx:'sw3',keys:[[5,'wOV'],[13,'leap','out'],[20,'sLP','in'],[34,'sLP']]},
 // 無心
 R1:{su:8,ac:3,rec:13,dmg:5,post:9,reach:1.30,arc:32,trk:9,go:[2,8,.36],kb:.05,stun:17,stop:5,sfx:'sw1',keys:[[3,'near4'],[8,'sPT','out'],[13,'sPT']],next:'R2'},
 R2:{su:9,ac:3,rec:17,dmg:6,post:11,reach:1.28,arc:75,trk:9,go:[1,9,.30],kb:.09,stun:20,stop:6,sfx:'sw1',keys:[[3,'wRL'],[9,'sRL','out'],[15,'sRL']]},
 J:{su:27,ac:4,rec:28,dmg:9,post:28,reach:1.50,arc:120,trk:0,go:[2,10,1.35],kb:.14,stun:30,stop:10,pierce:1,sfx:'sw3',keys:[[4,'wTH'],[10,'sTH','out'],[13,'sTH'],[20,'mu1','out'],[26,'sLR','out'],[36,'sLR']]}, // 中庸の序：剛が柔に変わる
 K1:{su:9,ac:3,rec:13,dmg:5,post:16,reach:1.28,arc:70,trk:9,go:[2,10,.40],kb:.05,stun:18,stop:5,sfx:'sw1',keys:[[4,'wLR'],[9,'sLR','out'],[14,'sLR']],next:'K2'},
 K2:{su:9,ac:3,rec:14,dmg:5,post:16,reach:1.28,arc:60,trk:9,go:[1,9,.34],kb:.05,stun:19,stop:6,sfx:'sw1',keys:[[4,'wOV'],[9,'sJT','out'],[15,'sJT']],next:'K3'},
 K3:{su:11,ac:3,rec:19,dmg:8,post:24,reach:1.36,arc:45,trk:6,go:[3,11,.45],kb:.13,stun:24,stop:8,sfx:'sw2',keys:[[5,'wUP'],[11,'sUP','out'],[18,'sUP']]},
 // 廻焔
 E1:{su:11,ac:3,rec:15,dmg:5,post:12,reach:1.22,arc:60,trk:8,go:[3,11,.26],kb:.06,stun:18,stop:5,sfx:'sw1',keys:[[5,'wE'],[11,'sE','out'],[17,'sE']]},
 EH:{su:23,ac:4,rec:24,dmg:12,post:34,reach:1.28,arc:30,trk:3,go:[13,23,.55],kb:.15,stun:30,stop:10,big:1,sfx:'sw3',keys:[[12,'wEH'],[17,'wEH'],[22,'sEH','in'],[33,'sEH']]},
 TK:{su:17,ac:6,rec:34,dmg:24,post:60,reach:1.75,arc:55,trk:14,go:[12,18,3.3],kb:.26,stun:40,stop:20,big:1,pierce:1,ougi:1,sfx:'sw3',keys:[[5,'merge','out'],[11,'wTH'],[17,'sTH','out'],[48,'sTH']]},
 // ガリバル剣術。kick=蹴り（刃を使わない）
 G1:{su:9,ac:3,rec:15,dmg:6,post:8,reach:1.36,arc:27,trk:8,go:[2,10,.48],kb:.05,stun:18,stop:6,br:.5,sfx:'sw2',keys:[[4,'wG1'],[9,'sG1','out'],[15,'sG1']],next:'G2'},
 G2:{su:9,ac:3,rec:16,dmg:6,post:9,reach:1.28,arc:70,trk:8,go:[1,9,.32],kb:.05,stun:19,stop:6,br:.5,sfx:'sw1',keys:[[4,'wLR'],[9,'sLR','out'],[15,'sLR']],next:'G3'},
 G3:{su:13,ac:3,rec:20,dmg:7,post:24,reach:1.22,arc:36,trk:6,go:[3,12,.40],kb:.20,stun:24,stop:9,br:1,kick:1,sfx:'cloth',keys:[[7,'wK1'],[13,'sK1','out'],[19,'sK1'],[27,'near9']]},
 KH:{su:19,ac:4,rec:24,dmg:12,post:42,reach:1.24,arc:62,trk:4.5,go:[7,19,.62],kb:.19,stun:32,stop:12,br:1.3,big:1,kick:1,sfx:'sw3',keys:[[8,'wKH'],[14,'mKH','in'],[19,'sKH','out'],[26,'sKH'],[37,'near9']]},
 KN:{su:15,ac:6,rec:28,dmg:12,post:34,reach:1.10,arc:38,trk:5,go:[3,16,2.1],kb:.22,stun:34,stop:13,br:1.6,big:1,kick:1,sfx:'sw3',keys:[[5,'wKN'],[13,'sKN','out'],[22,'sKN'],[31,'near9']]},
 // セリア。dust=粉塵が舞う、slam=叩きつけて引火
 Z1:{su:12,ac:4,rec:18,dmg:7,post:13,reach:1.42,arc:88,trk:8,go:[4,13,.52],kb:.07,stun:21,stop:6,dust:1,sfx:'sw2',keys:[[6,'wZ1'],[12,'sZ1','out'],[19,'sZ1']],next:'Z2'},
 Z2:{su:12,ac:4,rec:19,dmg:7,post:13,reach:1.42,arc:88,trk:8,go:[3,12,.44],kb:.07,stun:22,stop:6,dust:1,sfx:'sw2',keys:[[5,'wZ2'],[12,'sZ2','out'],[19,'sZ2']],next:'Z3'},
 Z3:{su:20,ac:5,rec:27,dmg:12,post:26,reach:1.42,arc:44,trk:5,go:[5,20,1.5],kb:.17,stun:32,stop:11,big:1,dust:1,hop:1,sfx:'sw3',keys:[[6,'wOV'],[13,'leap','out'],[20,'sLP','in'],[32,'sLP']]},
 ZL:{su:17,ac:5,rec:28,dmg:11,post:24,reach:1.44,arc:24,trk:4,go:[5,18,2.1],kb:.18,stun:32,stop:11,big:1,dust:1,sfx:'sw3',keys:[[6,'wTH'],[17,'sTH','out'],[30,'sTH']]},
 ZS:{su:14,ac:1,rec:18,dmg:0,post:0,reach:0,arc:14,trk:9,go:[0,1,0],kb:0,stun:0,stop:0,cast:1,sfx:'cloth',keys:[[8,'wZS'],[14,'sZS','out'],[22,'sZS']]},
 ZB:{su:25,ac:3,rec:29,dmg:8,post:24,reach:1.12,arc:60,trk:4,go:[8,24,.25],kb:.12,stun:28,stop:9,big:1,slam:1,sfx:'sw3',keys:[[14,'wZB'],[18,'wZB'],[25,'sZB','in'],[42,'sZB']]},
 // ミオ。blunt=刃を使わない打撃、gun=銃、bait=囮（受けも読みも外す）、trip=膝をつかせる
 Q1:{su:8,ac:3,rec:13,dmg:5,post:9,reach:1.32,arc:72,trk:9,go:[2,10,.44],kb:.05,stun:18,stop:5,sfx:'sw1',keys:[[4,'wQ1'],[8,'sQ1','out'],[13,'sQ1']],next:'Q2'},
 Q2:{su:9,ac:3,rec:14,dmg:5,post:14,reach:1.26,arc:60,trk:9,go:[1,9,.36],kb:.05,stun:19,stop:6,blunt:1,sfx:'sw1',keys:[[4,'wQ2'],[9,'sQ2','out'],[14,'sQ2']],next:'Q3'},
 Q3:{su:11,ac:3,rec:24,dmg:7,post:22,reach:1.14,arc:50,trk:7,go:[2,11,.46],kb:.13,stun:23,stop:8,blunt:1,sfx:'sw2',keys:[[5,'wQ3'],[11,'sQ3','out'],[18,'sQ3']]},
 QH:{su:23,ac:4,rec:23,dmg:8,post:30,reach:1.24,arc:38,trk:5,go:[11,23,.64],kb:.12,stun:32,stop:10,big:1,blunt:1,pierce:1,bait:1,sfx:'sw2',keys:[[8,'wQH','out'],[15,'wQH'],[23,'sQH','out'],[35,'sQH']]},
 QK:{su:13,ac:4,rec:23,dmg:6,post:20,reach:1.18,arc:55,trk:7,go:[2,12,.70],kb:.03,stun:30,stop:8,big:1,kick:1,trip:1,sfx:'cloth',keys:[[6,'wQK','out'],[13,'sQK','out'],[20,'sQK'],[32,'near13']]},
 SH:{su:14,ac:1,rec:18,dmg:0,post:0,reach:0,arc:10,trk:9,go:[0,1,0],kb:0,stun:0,stop:0,gun:1,sfx:'tap',keys:[[8,'aim','out'],[13,'aim'],[16,'recoil','out'],[26,'aim']]},
 GB:{su:6,ac:1,rec:19,dmg:0,post:0,reach:0,arc:10,trk:16,go:[0,1,0],kb:0,stun:0,stop:0,gun:2,sfx:'tap',keys:[[5,'hip','out'],[8,'hipR','out'],[18,'hip']]},
 // サテラ。asai=浅い（重い技は止められない）。BT・MN は刃を使わない（峰と体）
 S1:{su:7,ac:2,rec:13,dmg:2.6,post:3,reach:1.36,arc:50,trk:13,go:[1,7,.46],kb:.028,stun:15,stop:1,asai:1,sfx:'sw1',keys:[[7,'sS1','out'],[12,'sS1']],next:'S2'},
 S2:{su:7,ac:2,rec:13,dmg:2.6,post:3,reach:1.32,arc:70,trk:13,go:[1,7,.30],kb:.028,stun:15,stop:1,asai:1,sfx:'sw1',keys:[[7,'sS2','out'],[12,'sS2']],next:'S3'},
 S3:{su:7,ac:2,rec:13,dmg:2.6,post:3,reach:1.34,arc:55,trk:13,go:[1,7,.30],kb:.028,stun:15,stop:1,asai:1,sfx:'sw1',keys:[[7,'sS3','out'],[12,'sS3']],next:'S4'},
 S4:{su:7,ac:2,rec:14,dmg:2.6,post:3,reach:1.34,arc:65,trk:13,go:[1,7,.30],kb:.028,stun:15,stop:1,asai:1,sfx:'sw1',keys:[[7,'sS4','out'],[12,'sS4']],next:'S1'},
 FX:{su:15,ac:4,rec:20,dmg:7,post:12,reach:1.45,arc:60,trk:0,go:[0,1,0],kb:.05,stun:20,stop:5,asai:1,slip:1,sfx:'sw3',keys:[[5,'wF','out'],[9,'wF'],[15,'sF','out'],[24,'sF']],next:'S2'},
 BT:{su:18,ac:5,rec:23,dmg:7,post:40,reach:1.14,arc:46,trk:5,go:[6,19,.95],kb:.18,stun:32,stop:9,big:1,blunt:1,mune:1,sfx:'cloth',keys:[[6,'wBT','out'],[13,'wBT'],[18,'sBT','in'],[28,'sBT']],nh:'MN'},
 MN:{su:15,ac:4,rec:26,dmg:10,post:32,reach:1.42,arc:36,trk:8,go:[2,15,1.55],kb:.18,stun:32,stop:11,big:1,blunt:1,sfx:'sw3',keys:[[8,'wMN'],[15,'sMN','in'],[26,'sMN']]},
 // コト。N=自動のとき、M=手動のとき（喉・手首・脇の下・膝の裏）、TH=投げナイフ、KC=手動の反撃
 N1:{su:9,ac:3,rec:15,dmg:5,post:8,reach:1.34,arc:32,trk:9,go:[2,10,.36],kb:.05,stun:17,stop:5,sfx:'sw1',keys:[[4,'near10'],[9,'auto2','out'],[14,'auto2']],next:'N2'},
 N2:{su:9,ac:3,rec:18,dmg:6,post:10,reach:1.30,arc:70,trk:9,go:[1,9,.30],kb:.10,stun:20,stop:6,sfx:'sw1',keys:[[4,'wM2'],[9,'sM2','out'],[15,'sM2']]},
 M1:{su:9,ac:3,rec:13,dmg:5,post:9,reach:1.42,arc:32,trk:10,go:[2,10,.52],kb:.05,stun:19,stop:5,sfx:'sw1',keys:[[3,'near11'],[9,'sM1','out'],[13,'sM1']],next:'M2'},
 M2:{su:8,ac:3,rec:13,dmg:4,post:10,reach:1.32,arc:75,trk:10,go:[1,8,.34],kb:.05,stun:19,stop:5,sfx:'sw1',keys:[[3,'wM2'],[8,'sM2','out'],[13,'sM2']],next:'M3'},
 M3:{su:8,ac:3,rec:14,dmg:5,post:11,reach:1.32,arc:48,trk:10,go:[1,8,.34],kb:.06,stun:20,stop:5,sfx:'sw1',keys:[[3,'wM3'],[8,'sM3','out'],[13,'sM3']],next:'M4'},
 M4:{su:10,ac:3,rec:21,dmg:8,post:24,reach:1.36,arc:75,trk:8,go:[2,11,.40],kb:.14,stun:25,stop:9,sfx:'sw2',keys:[[5,'wM4'],[10,'sM4','out'],[18,'sM4']]},
 TH1:{su:9,ac:1,rec:15,dmg:0,post:0,reach:0,arc:14,trk:12,go:[0,1,0],kb:0,stun:0,stop:0,th:1,nx:'TH2',sfx:'cloth',keys:[[5,'wT1','out'],[9,'sT1','out'],[15,'sT1']]},
 TH2:{su:8,ac:1,rec:16,dmg:0,post:0,reach:0,arc:14,trk:12,go:[0,1,0],kb:0,stun:0,stop:0,th:1,nx:'TH3',sfx:'cloth',keys:[[4,'wT1','out'],[8,'sT1','out'],[15,'sT1']]},
 TH3:{su:13,ac:1,rec:24,dmg:0,post:0,reach:0,arc:14,trk:12,go:[0,1,0],kb:0,stun:0,stop:0,th:3,sfx:'sw1',keys:[[8,'wT3'],[13,'sT3','out'],[22,'sT3']]},
 KC:{su:7,ac:6,rec:18,dmg:9,post:22,reach:1.80,arc:120,trk:20,go:[1,7,.40],kb:.14,stun:30,stop:10,sfx:'sw2',keys:[[2,'wM2'],[7,'sM1','out'],[17,'sM1']]},
 C:{su:9,ac:6,rec:16,dmg:8,post:20,reach:1.70,arc:120,trk:20,go:[4,10,.35],kb:.12,stun:30,stop:10,sfx:'sw2',keys:[[3,'wLR'],[9,'sLR','out'],[18,'sLR']]}};

// ===== 音 =====
/* 曲。a〜b をくり返す */
const TRK={bgm:['bgm',.15,.15+36.56941666666667,.34],end:['m_end',.15,81.75,.42],dies:['m_dies',.15,131.75,.46]};
const Snd={ctx:null,buf:{},on:true,want:false,cur:'bgm',now:null,async get(n){if(this.buf[n])return;try{const r=await fetch('snd/'+n+'.mp3');this.buf[n]=await this.ctx.decodeAudioData(await r.arrayBuffer())}catch(e){}},async start(){if(this.ctx){this.ctx.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;this.ctx=new C();this.out=this.ctx.createGain();this.out.connect(this.ctx.destination);this.out.gain.value=this.on?1:0;this.mus=this.ctx.createGain();this.mus.gain.value=.34;this.mus.connect(this.out);
  this.get('bgm').then(()=>this.want&&this.music(this.cur));for(const n of['clash','heavy','hit','tap','slide','land','fall','step','flip','cloth','final','turn','stomp','sw1','sw2','sw3','v_start','v_ko','v_time','v_r1','v_r2','v_r3','v_a','v_b','v_c','v_d','v_e','v_f','v_g','v_h','v_i','v_j','v_k','v_l','v_m','v_n','v_o','v_p','v_q','v_s','v_t','v_kumi','v_dai','v_shi','v_clear','boom','puff','shot','load','v_obo','v_you','v_ten','v_kyoku','ring','beam','v_noise','v_kyo','v_gun','v_aga','v_paj'])this.get(n)},
 play(n,g=1,r=1){const b=this.buf[n];if(!b||!this.on)return;const s=this.ctx.createBufferSource(),v=this.ctx.createGain();s.buffer=b;s.playbackRate.value=r;v.gain.value=g;s.connect(v).connect(this.out);s.start()},
 /** 曲を流す。別の曲が流れていたら、読み込めてから入れ替える */
 music(n='bgm'){this.cur=n;this.want=true;if(!this.ctx||this.now===n)return;const[f,a,b,v]=TRK[n];if(!this.buf[f]){this.get(f).then(()=>{if(this.buf[f]&&this.cur===n&&this.now!==n)this.music(n)});return}const t=this.ctx.currentTime;if(this.src){const o=this.src,q=this.sg;q.gain.setTargetAtTime(0,t,.25);setTimeout(()=>{try{o.stop()}catch(e){}},1600)}const s=this.src=this.ctx.createBufferSource(),w=this.sg=this.ctx.createGain();w.gain.value=v/.34;s.buffer=this.buf[f];s.loop=true;s.loopStart=a||.06;s.loopEnd=b||s.buffer.duration-.06;s.connect(w).connect(this.mus);s.start(0,a||.06);this.now=n},
 duck(v,t=.2){if(this.mus)this.mus.gain.setTargetAtTime(v,this.ctx.currentTime,t)},mute(m){this.on=!m;if(this.out)this.out.gain.value=m?0:1}};

// ===== 向きの計算。向き yaw は度。前 = (cos, sin)、右 = (-sin, cos)（x, z） =====
const EDGE=6,NEAR=.80;
const wrap=a=>{a=(a+180)%360;return(a<0?a+360:a)-180},bearing=(a,b)=>Math.atan2(b.z-a.z,b.x-a.x)/D,distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const fwd=y=>[Math.cos(y*D),Math.sin(y*D)],off=(f,o)=>Math.abs(wrap(bearing(f,o)-f.yaw));

// ===== 構えごとの状態 =====
class Fighter{
 constructor(id,side){this.id=id;this.c=CHARS[id];this.side=side;this.po=Object.create(BAKED[this.c.wp]);this.sp=this.c.sp;this.kn=G.online?G.netKnives[side]:this.c.mob?this.c.knife:G.kn[side?'foe':'me'];this.km=new Float32Array(12);this.idle=this.po[this.c.idle];this.near=this.po[this.c.near];this.in={mx:0,mz:0,g:0,s:0,pL:0,pH:0,pS:0,pD:0};this.run=0;this.place();this.body=new Body(this.x,this.yaw,this.idle,this.c.wp,this.z);this.hem=CLOTHS[this.c.visual.cloth]?.()||null;this.sm=new Float32Array(12);this.pm=this.c.mob?this.palOf('shirt',this.c.visual.col.num||'#ffffff'):this.c.saya?this.palOf('blade',this.c.visual.col.blade):null;this.gm=new Float32Array(12);this.cloth=this.hem||(this.c.visual.cloth==='none')?(this.hem||[]):robe(this.c.pony);this.pal=new Float32Array(36);MODEL.pal.forEach((n,i)=>this.pal.set(hex(this.c.visual.col[n]||'#ffffff'),i*3));this.mesh=this.c.visual.mesh;this.tr=[];this.trc=hex(KNIVES[this.kn].trail||this.c.trail);this.reset()}
 palOf(n,col){const p=new Float32Array(36);MODEL.pal.forEach((m,i)=>p.set(hex(m===n?col:this.c.visual.col[m]||'#ffffff'),i*3));return p}
 /** 二つの姿の切り替え。サヤ⇄ツキヨモズ、サツキ⇄アンキューバル。0=もとの姿 */
 turnTo(t){const b=CHARS[this.id],B=BAKED[b.wp],p=this.po;this.ts=t;this.c=t?b.alt:b;this.sp=this.c.sp;this.tired=false;this.idle=B[this.c.idle];this.near=B[this.c.near];p.guard=B[this.c.gp||(b.mob?'guard':'guardS')];p.block=B[this.c.bp||(b.mob?'block':'blockS')];this.trc=hex(this.c.trail);if(!b.mob)this.pm=this.palOf('blade',this.c.rim||b.visual.col.blade)}
 /** 刀を鞘に納めているか */
 get sheathed(){const m=this.mv,s=this.st;if(!this.c.saya||this.drop)return 0;if(s==='win')return 1;if(s==='attack')return m.iai?this.f<m.su-2?1:0:m.noto&&this.f>m.su+m.ac+m.rec*.55?1:0;if(this.sp==='kakuya')return s==='osame'?1:0;if(this.ts||this.sp!=='saya')return 0;return s==='idle'||s==='walk'||s==='dash'?1:s==='sw'?this.shk>.5?1:0:s==='hurt'||s==='daze'||s==='down'||s==='pass'||s==='dead'?this.shk>.5?1:0:0}
 place(){const w=G.mode==='title'?1:2.1;this.x=this.side?w:-w;this.z=0;this.yaw=this.side?180:0}
 /** 廻焔の状態。0=陰 1=陽 2=極 */
 mode(m){this.md=m;if(this.sp!=='kaien')return;const y=m>0,p=this.po,B=BAKED[this.c.wp];this.idle=B[y?'stand5':'stand8'];this.near=B[y?'near2':'stand8'];p.guard=B[y?'guard':'kame'];p.block=B[y?'block':'kameb'];this.mesh=y?'sareiw':'sarei';this.cloth=y?[]:this.hem;if(!y)this.hem.forEach(c=>c.ready=false);this.fld=['#a9a396','#eea93a','#cc5040'][m];if(this.body)this.body.rev=!y}
 get max(){return this.hm||this.c.hp||100}
 get field(){return this.fld||this.c.field}
 get rate(){return this.st!=='attack'||this.mn==='TK'?0:this.mg>0?.34:this.md?[0,.23,.55][this.md]:this.lk?.big?.20:this.sp==='abare'?this.ex*.055:this.sp==='satera'?(this.mv.asai?.06+this.ex*.095:0):this.man?.15:0}
 get fast(){return this.mg>0||this.md>0}
 reset(){this.ai=null;this.yt=0;this.after=0;this.obo=0;this.hide=0;this.jk=null;this.mode(0);this.ts=0;this.miss=0;this.shk=this.sp==='saya'?1:0;this.beamL=0;this.pz=0;this.rm=0;this.spin=0;this.slT=-999;if(this.c.saya||this.c.alt||this.c.gp)this.turnTo(0);this.place();this.hp=this.max;this.bal=0;this.balT=0;this.st='idle';this.f=0;this.mv=null;this.hit=false;this.vx=0;this.vz=0;this.charge=0;this.kae=0;this.combo=0;this.flash=0;this.air=0;this.va=0;this.run=0;this.ex=0;this.ex2=0;this.mg=0;this.drop=null;this.exT=0;this.fr=0;this.last='';this.rep=0;this.chain=0;this.cue=0;this.mvx=0;this.mvz=0;this.tired=false;this.lk=null;this.dice=null;this.gh=[];this.dt=-99;this.stale=0;this.psn=0;this.bmT=0;if(this.sp==='celia')this.ex=5;if(this.sp==='satera'||this.sp==='mio')this.ex=5;if(this.sp==='gali')this.ex=5;if(this.sp==='saya')this.ex=1.5;if(this.sp==='kakuya')this.ex=3;if(this.sp==='fumi')this.ex=2;if(this.sp==='satsuki'){this.ex=5;this.ex2=2.5}if(this.sp==='koto'){this.hand(0);this.ex=3.5;this.ex2=5;this.gp=0;this.gt=-99}this.target=this.idle;this.anim([[14,this.idle]])}
 /** コト：0=自動 1=手動 */
 hand(m){const B=BAKED[this.c.wp];this.man=m;this.idle=B[m?'stand11':'stand10'];this.near=B[m?'near11':'near10']}
 anim(keys){this.from=this.target||this.idle;this.keys=keys.map(k=>[k[0],typeof k[1]==='string'?this.po[k[1]]:k[1],k[2]]);this.af=0}
 pose(add=0){const f=this.af+add;let a=this.from,t=0;for(const[k,p,e]of this.keys){if(f<k){const u=(f-t)/(k-t),q=e==='out'?1-Math.pow(1-u,3):e==='in'?Math.pow(u,2.2):u*u*(3-2*u);return lerpPose(a,p,q)}a=p;t=k}return a}
 set(st,n=0){this.st=st;this.f=0;this.n=n;this.mv=null}
 toIdle(){this.set('idle');this.combo=0;this.chain=0;this.anim([[12,this.idle]])}
 attack(n,ch=0){const m=MOVES[n];if(this.sp==='gali'||this.sp==='satsuki'&&!this.ts){this.tired=this.ex<(m.br||0);if(this.tired&&!this.cue)say(this,'息切れ');this.cue=this.tired?1:0;this.ex=Math.max(0,this.ex-(m.br||0));this.exT=26}this.set('attack');this.mv=m;this.mn=n;this.hit=false;this.miss=0;this.charge=ch;this.anim(m.keys)}
 /** 弱。狂暴は何が出るか決まっていない */
 get wild(){return this.sp==='abare'||this.fast}
 /** 静寂の深さ */
 get calm(){return this.sp==='mushin'?this.ex:this.sp==='shin'?this.ex2*.7:0}
 light(){if(!this.wild){this.attack(this.man?'M1':this.c.L);return}let n;do n='A'+(1+Math.floor(rand()*4));while(n===this.mn);this.chain++;this.note('L');this.attack(n)}
 heavy(){this.note('H');if(this.c.mob&&this.sp!=='abare'){if(this.c.H==='TH1'){if(this.ex2<.98)return this.attack('W6');}this.attack(this.c.H);return}if(this.sp==='koto'){if(this.ex2<.98){say(this,'刃がない');Snd.play('cloth',.3,1.3);return}this.attack('TH1');return}if(this.sp==='satera'){this.attack('BT');return}if(this.sp==='mio'){this.attack('QH');return}if(this.sp==='celia'){this.attack('ZB');return}if(this.sp==='saya'){if(this.ts)this.attack('XH');else{this.attack('YH',this.ex);this.ex=0}return}if(this.sp==='kakuya'){this.attack('KKH');return}if(this.sp==='fumi'){const c=Math.min(2,Math.floor(this.ex+.02));this.attack('FH',c);this.ex=Math.max(0,this.ex-c);return}if(this.sp==='satsuki'){this.attack(this.ts?'VH':'UH');return}this.attack(this.sp==='gali'?'KH':this.sp==='kaien'&&!this.md?'EH':'H')}
 /** 狂暴：同じ手が4回続くと読まれる */
 note(k){if(this.sp!=='abare')return;this.rep=k===this.last?this.rep+1:1;this.last=k;this.stale=0;if(this.rep>=4){this.rep=0;this.stale=1;this.ex=0;say(this,'単調')}}
 gain(v){this.ex=clamp(this.ex+v,0,5);this.exT=110}
 turn(to,max){const d=wrap(to-this.yaw);this.yaw+=clamp(d,-max,max)}
 push(dir,v){this.vx=dir[0]*v;this.vz=dir[1]*v}
 get free(){return this.st==='idle'||this.st==='walk'}
 get open(){return this.st==='daze'||this.st==='pass'}}

// ===== 試合 =====
const G={mode:'title',me:'parajei',foe:'kinabei',side:'me',own:{me:{},foe:{}},
 /** 持つナイフ。構えごとに決まっていて、選び直すとその構えだけ変わる */
 kn:{get me(){return G.own.me[G.me]||CHARS[G.me].knife},set me(v){keep('me',v)},get foe(){return G.own.foe[G.foe]||CHARS[G.foe].knife},set foe(v){keep('foe',v)}},view:{on:false,r:0,v:0,drag:false},lv:1,fs:[],round:1,win:[0,0],time:60,tf:0,stop:0,slow:1,slowT:0,shake:0,bits:[],thr:[],shots:[],fog:[],fx:[],rip:[],wipe:null,split:0,cam:null,t:0,paused:false,msgT:0,look:{y:0,p:0,t:0,on:false},stick:[0,0],key:{},n:0,cmd:0,hist:[],pH:-99,pS:-99,local:0,online:false,hz:[],lit:null,term:null,erased:0,rt:0,msg:'',kc:0,kcpu:0};
function keep(s,v){const c=G[s];if(v===CHARS[c].knife)delete G.own[s][c];else G.own[s][c]=v}
function loadKnives(o){for(const s of['me','foe'])for(const c in o?.[s]||{})if(CHARS[c]&&!CHARS[c].saya&&KNIVES[o[s][c]]&&!KNIVES[o[s][c]].fix)G.own[s][c]=o[s][c]}
/* re 反応の遅さ gd 守る率 sp 構え技で返す率 ag 積極さ cb 連撃をつなぐ率 iq 読みと判断 */
const LV=[{name:'稽古'},{name:'初級',re:30,gd:.32,sp:.12,ag:.46,cb:.05,iq:.12},{name:'中級',re:19,gd:.64,sp:.34,ag:.72,cb:.12,iq:.66},{name:'上級',re:13,gd:.78,sp:.47,ag:.90,cb:.20,iq:.85},{name:'達人',re:9,gd:.87,sp:.50,ag:1,cb:.34,iq:1}];
const lvl=()=>G.online?2:G.watch&&!G.lv?2:G.lv; // 観戦では稽古を中級として扱う
const rnd=(a,b)=>a+Math.random()*(b-a);
/* オンライン対戦では判定に関わる乱数を種でそろえる。見た目だけの乱数は rnd のまま */
let seedState=1;const srand=seed=>{seedState=(seed>>>0)||1};
const rand=()=>{if(!G.online)return Math.random();seedState^=seedState<<13;seedState^=seedState>>>17;seedState^=seedState<<5;seedState>>>=0;return seedState/4294967296};
const srnd=(a,b)=>a+rand()*(b-a);
function chips(p,n,col,v,s,d=[0,0]){for(let i=0;i<n;i++)G.bits.push({p:p.slice(),v:[rnd(-1,1)*v+d[0],rnd(.3,1.6)*v,rnd(-1,1)*v+d[1]],a:rnd(0,6),w:rnd(-16,16),s:s*rnd(.5,1.5),t:0,l:rnd(.25,.5),col:hex(col),g:9.8})}
function ripple(x,z,a){G.rip.push({x,z,r:.1,a});if(G.rip.length>8)G.rip.shift()}
function wipeTo(f,col,hold){G.wipe={x:f.x,z:f.z,r:.1,col:hex(col),t:0,hold}}
function other(f){return f===G.fs[0]?G.fs[1]:G.fs[0]}

/** 赤い粉塵。濃さ d が 0 になると消える */
function fogAdd(f,x,z,r,d,l,v=[0,0]){const s=[];for(let i=0,n=r>.8?11:6;i<n;i++)s.push([rnd(-1,1),rnd(0,1),rnd(-1,1),rnd(.42,.72),rnd(0,6)]);G.fog.push({f,x,z,r:r*.45,R:r,d,D:d,l,t:0,s,vx:v[0],vz:v[1],lit:-1});if(G.fog.length>12)G.fog.shift()}
const fogAt=(f,m=0)=>G.fog.reduce((s,q)=>q.f!==f&&Math.hypot(q.x-f.x,q.z-f.z)<q.r+m?s+q.d:s,0);
/** 火花。近くの粉塵に引火する */
function spark(x,z,R=.35){let n=0;for(const q of G.fog)if(q.lit<0&&Math.hypot(q.x-x,q.z-z)<q.r+R){q.lit=3;n++}return n}
function fogTick(){const L=[];for(const q of G.fog){q.t++;q.r+=(q.R-q.r)*.07;q.x+=q.vx;q.z+=q.vz;q.vx*=.93;q.vz*=.93;q.d=q.D*Math.min(1,(q.l-q.t)/90);if(q.lit>0&&--q.lit===0)L.push(q)}for(const q of L)boom(q);G.fog=G.fog.filter(q=>q.d>.02&&q.lit!==0);
 for(const f of G.fs){if(f.bmT>0)f.bmT--;if(f.sp==='celia'||G.mode!=='fight')continue;const c=Math.min(1.3,fogAt(f));if(c>.05&&f.st!=='down'){f.psn=Math.min(5,f.psn+c*.021*(f.sp==='koto'?.6:1)*(f.st==='guard'||f.st==='block'||f.st==='sei'?.25:1));if(!f.cgh&&f.psn>.5){f.cgh=1;say(other(f),'赤き霧')}}else{f.psn=Math.max(0,f.psn-.0062);if(f.psn<.1)f.cgh=0}
  if(f.psn>1.5&&f.hp>1)f.hp=Math.max(1,f.hp-.0042*f.psn);if(f.psn>=5&&(f.free||f.st==='guard'||f.st==='hurt')){f.psn=1.4;f.set('daze',84);f.kneel=1;f.anim([[10,'knee','out'],[68,'knee'],[84,f.idle]]);Snd.play('land',.8);say(other(f),'目が回る')}}}
/** 粉塵爆発。濃いほど強い。セリア自身も巻きこまれるが、痛みはない */
function boom(q){const P=q.d*(q.r/.9),big=P>.55;G.fx.push({x:q.x,z:q.z,r:q.r*1.15,t:0,big,s:Array.from({length:big?13:7},()=>[rnd(-1,1),rnd(.1,1.3),rnd(-1,1),rnd(.45,1),rnd(0,.10)])});for(const o of G.fog)if(o!==q&&o.lit<0&&Math.hypot(o.x-q.x,o.z-q.z)<o.r+q.r*.9)o.lit=5;
 G.shake=Math.max(G.shake,big?.13:.06);Snd.play('boom',big?1:.6,rnd(.9,1.05)*(big?1:1.35));chips([q.x,.4,q.z],big?22:10,'#ffb04a',big?4.6:3,.022);chips([q.x,.3,q.z],big?12:5,'#8f2417',big?3.6:2.4,.026);if(big){ripple(q.x,q.z,1);if(G.slowT<=0){G.slow=.45;G.slowT=14}}
 for(const f of G.fs){const g=Math.hypot(f.x-q.x,f.z-q.z);if(g>q.r+.45||f.hide||['down','dead','win','merge'].includes(f.st)||f.st==='dash'&&f.f<=(f.inv??10)||G.mode!=='fight')continue;const o=other(f),me=f===q.f,u=g>.05?[(f.x-q.x)/g,(f.z-q.z)/g]:fwd(srnd(0,360)),gd=f.st==='guard'||f.st==='block';let dmg=(2.5+P*8)*(f.bmT>0?.45:1)*(me?.32:gd?.35:1)*(f.sp==='kaien'&&!f.md?.85:1);f.bmT=26;f.flash=.7;
  if(me){f.hp=Math.max(1,f.hp-dmg);f.bal=Math.min(60,f.bal+4);f.push(u,.03);continue}f.hp=Math.max(0,f.hp-dmg);f.psn=Math.max(0,f.psn-.8);if(f.hp<=0){ko(o,f,u);continue}if(f.sp==='pajen'){if(!f.open)sturdy(o,f,dmg);continue}if(gd){f.bal=Math.min(97,f.bal+18*P+6);f.balT=60;f.push(u,.07);continue}
  if(f.sp==='mio')f.combo++;if(big){f.yaw+=wrap(Math.atan2(-u[1],-u[0])/D-f.yaw);f.set('down',84);f.anim([[8,'air','out'],[24,'down'],[52,'down'],[70,'knee'],[84,f.idle]]);f.va=.052;f.push(u,.17)}else{f.set('hurt',24);f.anim([[3,'gut','out'],[14,'gut'],[24,f.idle]]);f.push(u,.09)}}
 if(big)say(q.f,'ポルヴォノーヴァ')}
function strike(a,d){const m=a.mv,u=fwd(bearing(a,d)),behind=off(d,a)>105;a.hit=true;const at=[(a.x+d.x)/2+u[0]*.12,1.2,(a.z+d.z)/2+u[1]*.12];if(!behind&&d.sp==='moi'&&unaware(a,d))return;
 if(d.st==='attack'&&d.mv.nagare&&d.f>=2&&d.f<=d.mv.su&&!behind&&!m.pierce&&!m.ougi){ // フミの返：流しながら、そのまま斬り込む
  if(m.kick)say(a,'脚技');else{a.set('pass',42);a.anim([[7,'pass','out'],[20,'pass'],[31,'gut'],[42,a.idle]]);a.push(u,.05);a.bal=Math.min(95,a.bal+14);a.balT=60;d.kae=60;d.ex=Math.min(5,d.ex+1);if(d.f<d.mv.su-6){d.f=d.mv.su-6;d.af=Math.max(d.af,d.mv.su-6)}d.push(fwd(a.yaw+90),.04);G.slow=.34;G.slowT=18;chips(at,7,'#d5ecfa',1.6,.015);for(let i=0;i<2;i++)ripple(d.x+rnd(-.2,.2),d.z+rnd(-.2,.2),.9);Snd.play('slide',1,1.1);Snd.play('clash',.4,1.4);say(d,'流す');spark(at[0],at[2]);hum(a,d,at);return}}
 if(d.sp==='satsuki'&&d.ts&&(d.st==='guard'||d.st==='block')&&!behind&&!m.ougi&&!m.pierce){ // アンキューバル：次の座標は読めている
  const c=m.big?1.3:m.asai?.45:1;if(d.ex2>=c){d.ex2-=c;d.attack('VC');a.set('pass',m.asai?26:36);a.anim([[7,'pass','out'],[18,'pass'],[27,'gut'],[36,a.idle]]);a.push(u,.045);G.slow=.36;G.slowT=16;chips(at,7,'#ffb3b3',1.7,.015);ripple(d.x,d.z,.9);Snd.play('slide',.9,.85);Snd.play('clash',.6,1.15);say(d,'座標を読む');spark(at[0],at[2]);hum(a,d,at);return}say(d,'読みきれない')}
 if(d.sp==='saya'&&d.ts&&(d.st==='guard'||d.st==='block')&&!behind&&!m.ougi){ // ツキヨモズの読み：当たる前に、もう横へずれている
  if(m.bait)say(a,'囮');else if(d.ex>=.95){d.ex-=m.asai?.5:m.pierce?1.5:1;d.ex=Math.max(0,d.ex);a.hit=false;a.miss=1;d.ex2=Math.min(5,d.ex2+.15);d.sd=-(d.sd||1);d.set('slip',17);d.anim([[4,'sDG','out'],[9,'sDG'],[17,d.idle]]);d.push(fwd(a.yaw+90*d.sd),.11);say(d,'読み');Snd.play('cloth',.6,1.35);Snd.play('sw1',.3,1.5);if(m.big&&G.slowT<=0){G.slow=.4;G.slowT=14}ripple(d.x,d.z,.6);return}else say(d,'読めない')}
 const pass=!m.ougi&&d.mg>0&&(d.free||d.st==='guard'||d.st==='dash'||d.st==='attack'&&d.f>=d.mv.su+d.mv.ac);if(pass)d.mg=Math.max(1,d.mg-55);
 if(!m.ougi&&!m.bait&&d.st==='mu'&&d.f>=3&&d.f<=13+d.calm*3||pass){ // 無心：攻撃を通して、刃を置く。向きは問わない
  const e=d.calm,s=fwd(a.yaw+(rand()<.5?90:-90));d.set('muok',7);d.charge=e;d.anim([[6,'mu1','out'],[9,'mu1']]);d.push(s,.075);a.set('pass',50);a.anim([[7,'pass','out'],[20,'pass'],[34,'gut'],[50,a.idle]]);a.push(u,.075);G.slow=.26;G.slowT=30;wipeTo(d,d.field,58);for(let i=0;i<3;i++)ripple(d.x+rnd(-.2,.2),d.z+rnd(-.2,.2),.9);Snd.play('slide',.8);Snd.play('ring',.7);say(d,d.sp==='shin'?'通す':'無心');if(d.sp==='shin')d.ex2=Math.min(5,d.ex2+1);return}
 if(d.sp==='koto'&&!m.pierce&&d.man&&d.gp&&(d.st==='guard'&&d.f<=11)){ // 手動の反撃：引きつけて、自分の意思で返す
  d.gp=0;d.set('manok',7);d.anim([[5,'wM2','out'],[7,'wM2']]);d.push(fwd(a.yaw+(rand()<.5?90:-90)),.05);a.set('pass',50);a.anim([[7,'pass','out'],[20,'pass'],[34,'gut'],[50,a.idle]]);a.push(u,.05);G.slow=.28;G.slowT=26;wipeTo(d,d.field,46);chips(at,8,'#f6efdc',1.8,.016);Snd.play('clash',.8,1.15);Snd.play('slide',.6);say(d,'手動反撃');return}
 if(d.sp==='koto'&&!d.man&&m.slip&&d.free&&d.ex>=1){d.ex-=1;say(a,'潜り抜け');Snd.play('sw1',.5,1.3);chips(at,3,'#f6efdc',1.4,.012)} // サテラのいた場所を狙うが、もういない
 if(d.st==='attack'&&d.mv.mune&&d.f<d.mv.su+d.mv.ac&&!behind&&!m.pierce&&!m.ougi&&d.bal+m.post*.5<100){ // 峰で受けて、そのまま押す
  const p=m.post*.5;d.bal+=p;d.balT=60;d.hp=Math.max(1,d.hp-m.dmg*a.c.pow*.18);G.stop=m.big?8:4;G.shake=.02;chips(at,m.big?10:6,'#f6efdc',2,.015);Snd.play(m.big?'heavy':'clash',.7,.9);spark(at[0],at[2]);say(d,'峰で受ける');return}
 if(d.sp==='koto'&&!d.man&&!d.drop&&(d.free||d.st==='sw'||m.asai&&d.st==='hurt'&&d.combo>1)&&!m.ougi&&!(m.pierce&&(m.bait||d.ex<3))&&!m.slip){ // 自動の反撃：殺気に、身体が勝手に返す。向きは問わない
  const quiet=a.sp==='mushin'||a.mg>0||a.sp==='moi'||a.sp==='pajen',cost=m.big?3:m.asai?1.1:2;
  if(quiet){say(d,'殺気がない');if(d.ex>=.6){d.ex=Math.max(0,d.ex-1);d.bal=Math.min(95,d.bal+14);d.balT=60;Snd.play('clash',.5,.8);chips(at,5,'#f6efdc',1.5,.014)}}
  else if(d.ex<cost)say(d,'返しきれない');
  else{d.ex-=cost;d.set('autook',19);d.anim([[3,m.kick||rand()<.5?'auto2':'auto1','out'],[9,d.keys.length?m.kick?'auto2':'auto1':'auto1'],[19,d.idle]]);const dm=(m.big?3.6:2.2)*(a.sp==='celia'?2.4:1);a.hp=Math.max(0,a.hp-dm);a.flash=.5;a.bal=Math.min(95,a.bal+(m.big?16:8));a.balT=50;G.stop=m.big?9:6;G.shake=m.big?.04:.02;chips(at,m.big?12:8,'#f6efdc',2.2,.016);chips(add(at,[-u[0]*.2,0,-u[1]*.2]),5,'#c22a22',1.4,.012);Snd.play('clash',.9,1.2);Snd.play('hit',.45,1.25);say(d,'自動反撃');ripple(d.x,d.z,.8);
   if(a.sp==='shin')a.ex2=Math.max(0,a.ex2-1.2);a.push(u.map(v=>-v),m.big?.13:.10);d.push(u,.085);if(a.hp<=0){ko(d,a,u.map(v=>-v));return}const st=m.big?30:21;a.set('hurt',st);a.anim([[3,'hit1','out'],[st*.6,'hit1'],[st,a.idle]]);return}}
 if(d.st==='sei'&&d.f>=2&&d.f<=17&&!behind&&!m.pierce){ // 制：いなして関節を打ち、ナイフを弾く
  d.set('seiok',30);d.anim([[4,'sei1','out'],[9,'sei1'],[14,'sJT','out'],[22,'sJT'],[30,d.idle]]);a.set('pass',54);a.anim([[6,'pass','out'],[14,'gut','out'],[42,'daze'],[54,a.idle]]);a.push(u,.05);spark(at[0],at[2]);d.push(fwd(a.yaw+90),.045);a.hp=Math.max(1,a.hp-5);a.flash=.5;a.bal=Math.min(95,a.bal+30);a.balT=70;G.slow=.28;G.slowT=34;G.shake=.05;chips(at,12,'#f6efdc',2.2,.018);wipeTo(d,d.field,58);Snd.play('clash',1);Snd.play('flip',.9);
  if(!a.drop){const q=fwd(a.yaw+(rand()<.5?1:-1)*srnd(60,150)),R=srnd(1.7,2.3);let x=a.x+q[0]*R,z=a.z+q[1]*R;const l=Math.hypot(x,z),M=EDGE-.8;if(l>M){x*=M/l;z*=M/l}a.drop={x0:a.x+u[0]*.3,z0:a.z+u[1]*.3,x,z,t:0};say(d,a.sp==='celia'?'支配が解ける':'武装解除')}else say(d,'制');return}const c=m.charge?a.charge:0;let dmg=(m.dmg+c*14+(a.mn==='B'?a.charge*2.4:a.mn==='C'?a.charge*1.5:a.mn==='YH'?a.charge*1.7:a.mn==='KI'?a.charge*8:a.mn==='FH'?a.charge*2.2:0))*a.c.pow*(a.lm||1),post=m.post*(a.sp==='tenka'&&m.big?1.1:1)+c*34+(a.mn==='B'?a.charge*5:0);post*=a.c.brk||1;if(a.md)dmg*=[1.8,.74,1.1][a.md];if(d.sp==='kaien'&&!d.md){dmg*=.72;const h=d.st==='guard'||d.st==='block';if(h&&!behind)post*=.5;learn(d,h?.8:.45)}if(m.ougi){say(a,'天剋地冲');G.slow=.2;G.slowT=50;wipeTo(d,'#c22a22',70)}if(a.drop&&!m.kick&&!m.blunt){dmg*=.45;post*=.6}if(a.tired){dmg*=.75;post*=.7}if(a.lk)dmg*=a.lk.m;if((a.sp==='abare'&&a.mn!=='B')||a.sp==='shin'&&!a.mg)a.gain(d.st==='guard'||d.st==='block'?.6:1);if(d.sp==='abare')d.gain(.7);else if(d.sp==='shin')d.ex2=Math.max(0,d.ex2-1.2);else if(d.sp==='mushin'&&d.st!=='guard'&&d.st!=='block')d.ex=0;
 if(d.st==='flow'&&m.kick)say(a,'脚技');
 if(d.st==='flow'&&d.f>=2&&d.f<=18&&!behind&&!m.pierce&&!m.kick){ // いなし成功：相手は前へ流れ、自分は脇へ外れて背後に立つ
  d.set('flowok',30);d.anim([[5,'flow1','out'],[22,'flow1'],[34,d.idle]]);d.kae=95;a.set('pass',56);a.anim([[7,'pass','out'],[22,'pass'],[40,'gut'],[56,a.idle]]);a.push(u,.150);const f=fwd(a.yaw+90);d.push(f,.060);a.bal=Math.min(99,a.bal+34);a.balT=60;
  G.slow=.30;G.slowT=34;wipeTo(d,d.field,62);chips(at,6,'#f6efdc',1.4,.016);for(let i=0;i<3;i++)ripple(d.x+rnd(-.2,.2),d.z+rnd(-.2,.2),.8);Snd.play('slide',1);Snd.play('turn',.8);say(d,'いなし');spark(at[0],at[2]);return}
 if(d.drop&&(d.st==='guard'||d.st==='block'))post*=1.6;if(m.pierce&&(d.st==='guard'||d.st==='flow'||d.st==='block'||d.st==='sei'||m.bait&&d.st==='mu'))say(a,m.bait?'囮':a.mn==='KI'?'一閃':'剛柔一転');
 if(a.sp==='satera'&&m.asai){a.bl=d.st==='guard'||d.st==='block'?1:0;if(a.bl)a.ex=Math.max(0,a.ex-.45)}
 const see=behind&&d.sp==='gali'&&(d.st==='guard'||d.st==='block');if(see)say(d,'見ずに捌く');
 if((d.st==='guard'||d.st==='block')&&(!behind||see)&&!m.pierce){ // 受け
  if(!m.kick)spark(at[0],at[2]);if(d.sp==='saya'&&!d.ts)d.ex=Math.min(5,d.ex+(m.big?1.1:m.asai?.3:.7));if(d.sp==='fumi')d.ex=Math.min(5,d.ex+(m.big?1.2:m.asai?.35:.8));if(d.sp==='satsuki'&&!d.ts)d.ex2=Math.min(5,d.ex2+(m.big?.7:m.asai?.2:.45));hum(a,d,at);d.bal=Math.min(100,d.bal+post*(d.c.grd||1));d.balT=70;d.push(u,m.kb*.75);a.vx-=u[0]*m.kb*.25;a.vz-=u[1]*m.kb*.25;G.stop=Math.round(m.stop*.7);G.shake=m.big?.035:.015;chips(at,m.big?10:6,'#f6efdc',1.9,.015);Snd.play(m.kick?'stomp':m.big?'heavy':'clash',m.big?.7:.55,rnd(.94,1.06));if(m.big)d.hp=Math.max(1,d.hp-1.5-c*3);
  if(d.bal>=100){d.set('daze',84);d.anim([[8,'hit1','out'],[24,'daze'],[72,'daze'],[84,d.idle]]);d.bal=0;G.slow=.4;G.slowT=22;G.shake=.06;Snd.play('stomp',1);say(a,'体勢崩し');if(a.sp==='tsuki'||a.sp==='abare')wipeTo(d,a.field,50)}
  else{d.set('block',m.big?20:13);d.anim([[2,'block','out'],[d.n,'guard']])}return}
 if(d.st==='chi'&&!m.ougi&&c<.85&&d.bal+post<100&&d.hp>dmg*.85){ // 斬らせて、毒の血を返す
  d.hp-=dmg*.85;d.bal+=post;d.balT=60;d.flash=.4;G.stop=m.stop;G.shake=m.big?.05:.02;a.psn=a.sp==='celia'?0:Math.min(4.9,a.psn+(m.big?1.7:1));a.hp=Math.max(1,a.hp-2);a.flash=.35;const p=[d.x-u[0]*.15,1.2,d.z-u[1]*.15];chips(p,m.big?22:14,'#a3201c',2.4,.017,[-u[0]*2.2,-u[1]*2.2]);fogAdd(d,(a.x+d.x)/2,(a.z+d.z)/2,.5,.32,190);Snd.play(m.big?'heavy':'hit',.8,.9);Snd.play('puff',.5,1.3);d.anim([[3,'chiH','out'],[14,'chiH'],[24,'chi']]);d.push(u,m.kb*.35);say(d,'返り血');return}
 if(d.st==='sute'&&d.bal+post*.9<100&&d.hp>dmg*.7&&c<.75){ // 捨て身：受けずに、ひるまない
  d.hp-=dmg*.7;d.bal+=post*.8;d.balT=60;d.flash=.5;d.gain(.8);G.stop=m.stop;G.shake=m.big?.05:.025;chips([d.x-u[0]*.12,1.2,d.z-u[1]*.12],7,'#f3d9a8',1.8,.015);Snd.play(m.big?'heavy':'hit',.8,rnd(.92,1.08));d.push(u,m.kb*.3);return}
 if(m.asai&&(d.st==='charge'||d.st==='attack'&&d.mv.big&&d.f>=6&&d.f<d.mv.su+d.mv.ac)){ // 浅い：重い技は止まらない
  d.hp=Math.max(0,d.hp-dmg*.8);d.flash=.4;G.stop=1;chips([d.x-u[0]*.12,1.2,d.z-u[1]*.12],4,'#c22a22',1.5,.012);Snd.play('hit',.45,1.4);a.ex2=Math.min(5,a.ex2+.35);say(a,'浅い');if(d.hp<=0)ko(a,d,u);return}
 if(a.sp==='saya'&&a.ts)a.ex2=Math.min(5,a.ex2+(m.big?.55:.35));if(a.sp==='fumi')a.ex=Math.min(5,a.ex+.3);if(d.sp==='satsuki'&&!d.ts)d.ex2=Math.min(5,d.ex2+(m.big?.7:m.asai?.2:.45));if(a.sp==='saya'&&!a.ts)a.ex=Math.min(5,a.ex+.25);
 const ctr=d.st==='attack'&&d.f<d.mv.su||d.st==='charge'||d.st==='osame',pun=d.st==='attack'&&d.f>=d.mv.su+d.mv.ac;
 if(m.asai){a.ex2=Math.min(5,a.ex2+(a.mn==='FX'?1:.42));a.exh=170;if(pun&&d.combo===0){a.ex=Math.min(5,a.ex+1.8);dmg*=1.5;say(a,'隙')}}
 dmg*=Math.pow(.86,d.combo)*(ctr?1.3:pun?1.2:1)*(d.open?1.3:1)*(behind&&!d.open?1.25:1);const vital=a.sp==='gali'&&!m.kick&&!a.drop&&(ctr||pun||d.open);if(vital){dmg*=d.sp==='celia'?1.2:1.45;say(a,'急所')}else if(a.kae>0){dmg*=1.3;a.kae=0;say(a,'返し')}else if(ctr&&!m.asai)say(a,'出鼻');else if(behind&&d.combo===0)say(a,'背後');else if(pun&&a.combo===0&&m.big)say(a,'差し返し');if(d.sp==='moi'&&(ctr||pun||behind)&&!m.asai){dmg*=1.15;if(!d.combo)say(a,'意識の外')}
 if(d.sp==='celia')dmg*=1.12;if(d.sp==='pajen'&&d.rm)dmg*=.7;d.combo++;d.hp=Math.max(0,d.hp-dmg);d.flash=.6;d.bal=Math.min(95,d.bal+post*.35);d.balT=50;if(m.pull){const q=Math.max(0,distance(a,d)-1.02)/7.1;d.push(u,-q);if(a.st==='attack')say(a,'引き潮');for(let i=0;i<3;i++)ripple(d.x-u[0]*i*.5,d.z-u[1]*i*.5,.9)}else d.push(u,m.kb+c*.08);G.stop=m.stop+Math.round(c*4);G.shake=m.big?.07+c*.03:.03;const p=[d.x-u[0]*.12,m.big?1.25:1.2,d.z-u[1]*.12];chips(p,m.big?14:7,d.sp==='kakuya'?'#cdb6f5':a.c.trail==='#f7f3e8'?'#f7f3e8':'#f3d9a8',m.big?2.6:1.8,m.big?.022:.015);if(vital)chips(p,8,'#c22a22',2,.016);Snd.play(m.kick||m.mune?'stomp':m.big?'heavy':'hit',m.big?1:m.asai?.55:.8,rnd(.92,1.08)*(m.asai?1.35:1));if(m.kick)Snd.play('hit',.45,.7);if(m.asai)chips(p,2,'#c22a22',1.5,.012);
 if(d.sp==='pajen'&&!d.open&&d.hp>0){sturdy(a,d,dmg);return}
 if(d.sp==='celia'&&!d.drop&&!d.open&&!m.big&&d.hp>0&&c<.5&&a.mn!=='C'&&a.mn!=='KC'){d.bal=Math.min(95,d.bal+Math.max(post*.75,m.asai?8:0));if(d.bal<52){d.combo=0;G.stop=Math.min(G.stop,3);d.vx*=.4;d.vz*=.4;return}d.bal=22} // 痛みがない：軽い攻撃では止まらない
 const down=c>.75||a.mn==='KN'&&!a.tired||m.ougi||a.mn==='B'&&a.charge>=3||m.big&&!m.pull&&(ctr&&!m.mune||a.mn==='T'&&c>.35)||d.combo>5&&!m.asai;if(d.hp<=0||down)d.yaw+=wrap(bearing(d,a)-d.yaw); // 倒れるときは打たれた方へ向く
 if(d.hp<=0){ko(a,d,u);return}
 if(!down&&m.asai&&a.ex2>=5){a.ex2=0;d.set('daze',92);d.kneel=1;d.combo=0;d.anim([[10,'knee','out'],[76,'knee'],[92,d.idle]]);G.slow=.35;G.slowT=26;G.shake=.05;wipeTo(d,a.field,44);Snd.play('land',.9);say(a,'膝をつく');return}
 if(!down&&m.trip){d.set('daze',50);d.kneel=1;d.anim([[9,'knee','out'],[38,'knee'],[50,d.idle]]);say(a,'膝裏');return}
 if(down){d.set('down',88);d.anim([[8,'air','out'],[24,'down'],[56,'down'],[74,'knee'],[88,d.idle]]);d.va=.045;d.push(u,.15)}
 else{const st=m.asai&&a.mn!=='FX'?Math.max(6,m.stun-Math.floor(d.combo*.8)):m.stun+Math.round(c*8)+(ctr?6:0);d.set('hurt',st);d.anim([[3,m.big?'gut':d.combo%2?'hit1':'hit2','out'],[st*.6,m.big?'gut':d.combo%2?'hit1':'hit2'],[st,d.idle]])}}
/** 銃。撃つ直前の向きにまっすぐ飛ぶ。威力は低い */
function shoot(f,close){let o=other(f);if(f===G.fs[0]&&G.fs[2]&&G.fs[2].st!=='dead'&&off(f,G.fs[2])<off(f,o)&&off(f,G.fs[2])<8)o=G.fs[2];const u=fwd(f.yaw+clamp(wrap(bearing(f,o)-f.yaw),-4,4)),m=f.body.mz||[f.x,1.35,f.z],k=(o.x-f.x)*u[0]+(o.z-f.z)*u[1],g=Math.abs((o.x-f.x)*u[1]-(o.z-f.z)*u[0]);f.ex=Math.max(0,f.ex-1);let L=13;for(const q of G.fog){const t=clamp((q.x-f.x)*u[0]+(q.z-f.z)*u[1],0,9);if(Math.hypot(q.x-f.x-u[0]*t,q.z-f.z-u[1]*t)<q.r){q.D*=.35;q.vx+=u[0]*.03;q.vz+=u[1]*.03}}if(k>.2&&g<.29&&shotHit(f,o,u,close))L=Math.max(.15,k-.35);
 G.shots.push({a:m.slice(),b:[m[0]+u[0]*L,m[1]-(L<13?.1:.5),m[2]+u[1]*L],t:0,f});chips(m,7,'#ffe9a0',3.2,.014,[u[0]*3,u[1]*3]);chips(add(m,[-u[0]*.12,.02,-u[1]*.12]),1,'#c79a3c',1.6,.018,[u[1]*1.6,-u[0]*1.6]);G.shake=Math.max(G.shake,.022);Snd.play('shot',close?.75:.6,rnd(.96,1.05));if(f.ex<1)say(f,'弾切れ')}
function shotHit(a,d,u,close){const S=d.st,at=[d.x-u[0]*.2,1.25,d.z-u[1]*.2],behind=Math.abs(wrap(Math.atan2(u[1],u[0])/D+180-d.yaw))>105;
 if(d.hide||['down','dead','merge','muok','seiok','flowok','manok','win'].includes(S)||S==='dash'&&d.f<=(d.inv??10))return 0;
 if(d.mg>0&&(d.free||S==='guard')){d.mg=Math.max(1,d.mg-20);say(d,'通す');return 0}if(S==='mu'&&d.f>=3&&d.f<=13+d.calm*3){ripple(d.x,d.z,.9);if(d.sp==='mushin')d.gain(.8);say(d,'通す');return 0}if((S==='flow'||S==='sei')&&d.f>=2&&d.f<=18){say(d,'かわす');return 0}
 if((S==='guard'||S==='block')&&(!behind||d.sp==='gali')){chips(at,5,'#f6efdc',2,.014);Snd.play('clash',.45,1.6);d.bal=Math.min(97,d.bal+3);d.balT=50;d.push(u,close?.05:.012);if(d.sp==='kaien'&&!d.md)learn(d,.2);return 1}
 const pun=S==='attack'&&d.f>=d.mv.su+d.mv.ac;if(d.sp==='mushin')d.ex=Math.max(0,d.ex-1);if(d.sp==='kaien'&&!d.md)learn(d,.2);
 d.hp=Math.max(0,d.hp-(close?3.2:1.4)*(a.c.sd||1)*(a.lm||1)*Math.pow(.86,d.combo)*(d.sp==='kaien'&&!d.md?.85:1));d.flash=.45;chips(at,5,'#f3d9a8',1.6,.013);Snd.play('hit',.6,1.3);if(d.hp<=0){ko(a,d,u);return 1}
 if(d.sp==='pajen'){if(!d.open)sturdy(a,d,close?3.2:1.4);return 1}if(!d.drop&&(d.open||pun)&&!d.kneel){ // 隙だらけの手元を撃ち、ナイフを弾き飛ばす
  const q=fwd(Math.atan2(u[1],u[0])/D+(rand()<.5?1:-1)*srnd(15,70)),R=srnd(1.5,2.1);let x=d.x+q[0]*R,z=d.z+q[1]*R;const l=Math.hypot(x,z),M=EDGE-.8;if(l>M){x*=M/l;z*=M/l}d.drop={x0:d.x,z0:d.z,x,z,t:0};G.slow=.35;G.slowT=20;Snd.play('clash',.9,1.3);Snd.play('flip',.9);say(a,d.sp==='celia'?'支配が解ける':'撃ち落とす');if(pun){d.set('hurt',24);d.anim([[3,'hit2','out'],[14,'hit2'],[24,d.idle]])}return 1}
 if(d.sp==='celia'&&!d.drop){d.bal=Math.min(90,d.bal+(close?16:5));d.balT=50;if(close)d.push(u,.05);return 1}
 if(d.free||S==='hurt'||S==='guard'||S==='block'||S==='sw'||S==='dash'||S==='reload'){const n=close?21:10;if(close){d.combo++;d.push(u,.115)}else d.push(u,.016);if(S!=='hurt'||d.n-d.f<n){d.set('hurt',n);d.anim([[2,close?'gut':'hit2','out'],[n*.5,close?'gut':'hit2'],[n,d.idle]])}}
 return 1}
/** サヤとツキヨモズが入れ替わる。cut=1 なら、受けや痛みに割り込んで相手を押し返す */
function swap(f,cut){const t=f.ts?0:1,o=other(f);f.turnTo(t);f.set('sw',cut?16:14);f.inv2=0;f.anim(cut?[[4,t?'sX1':'guardS','out'],[9,t?'sX1':'guardS'],[16,f.idle]]:[[5,'swap0','out'],[14,f.idle]]);wipeTo(f,f.c.field,cut?30:18);ripple(f.x,f.z,1);Snd.play('turn',.7,t?.9:1.15);if(t)Snd.play('v_o',.95);if(f===G.fs[0]||G.watch)G.lab=-1;name(f);say(f,cut?'割り込み':f.c.name);if(cut){f.ex=Math.max(0,f.ex-3);f.combo=0;const d=distance(f,o);if(d<2.1&&!['down','dead','dash'].includes(o.st)){const u=fwd(bearing(f,o));o.push(u,.15);o.set('hurt',24);o.anim([[3,'hit1','out'],[15,'hit1'],[24,o.idle]]);o.bal=Math.min(95,o.bal+14);o.balT=60;Snd.play('clash',1,.9);chips([(f.x+o.x)/2,1.2,(f.z+o.z)/2],12,'#f6efdc',2.4,.017);G.stop=6;G.shake=Math.max(G.shake,.05)}G.slow=.4;G.slowT=16}}
/** 荒が溜まりきり、サヤが止める */
function halt(f){f.turnTo(0);f.ex=Math.min(f.ex,1);f.ex2=3.2;f.set('daze',46);f.vx=f.vz=0;f.anim([[7,'dame','out'],[34,'dame'],[46,f.idle]]);wipeTo(f,f.c.field,26);ripple(f.x,f.z,1);Snd.play('turn',.7,1.15);Snd.play('fall',.4,1.4);if(f===G.fs[0]||G.watch)G.lab=-1;name(f);say(f,'サヤが止める')}
/** サツキの四つの眼が開き、二本の尾が出る */
function eyes(f){f.turnTo(1);f.set('sw',20);f.anim([[8,'open0','out'],[13,'open0'],[20,f.idle]]);wipeTo(f,f.c.field,30);for(let i=0;i<3;i++)ripple(f.x+rnd(-.2,.2),f.z+rnd(-.2,.2),1);Snd.play('ring',.8,.62);Snd.play('stomp',.5,.8);Snd.play('v_t',.95);if(G.slowT<=0){G.slow=.45;G.slowT=14}if(f===G.fs[0]||G.watch)G.lab=-1;name(f);say(f,'四つの眼')}
/** 眼を閉じる。out=1 なら、使い切って膝をつく */
function shut(f,out){f.turnTo(0);if(out){f.ex2=0;f.ex=Math.min(f.ex,1.2);f.set('daze',66);f.kneel=1;f.vx=f.vz=0;f.anim([[10,'knee','out'],[50,'knee'],[66,f.idle]]);Snd.play('land',.8)}else{f.ex=Math.max(f.ex,3);f.set('sw',14);f.anim([[14,f.idle]])}wipeTo(f,f.c.field,20);ripple(f.x,f.z,.8);Snd.play('ring',.45,.85);if(f===G.fs[0]||G.watch)G.lab=-1;name(f);say(f,out?'体が持たない':'眼を閉じる')}
function satsukiTick(f){if(f.st==='dead'){if(f.ts){f.turnTo(0);name(f)}return}if(G.mode!=='fight')return;if(f.ts){f.ex2=Math.max(0,f.ex2-.0050);if(f.ex2<=0&&!['hurt','daze','down','pass','sw'].includes(f.st)&&!(f.st==='attack'&&f.f<f.mv.su+f.mv.ac+8))shut(f,1)}else{f.ex2=Math.min(5,f.ex2+.0042);if(f.exT>0)f.exT--;else if(f.st!=='attack')f.ex=Math.min(5,f.ex+(f.st==='idle'||f.st==='guard'?.026:.017))}}
/** 尾の動き。突く相手の胸へ伸ばす */
function tails(f){const T=f.body.tl||(f.body.tl={g:0,k:[0,0],p:null}),m=f.mv,o=other(f);T.g=f.ts?1:0;T.k=[0,0];if(f.st==='attack'&&m?.tail){const n=f.f+acc,e=n<m.su-5?0:n<m.su?(n-m.su+5)/5:n<m.su+m.ac+(m.pull?6:1)?1:Math.max(0,1-(n-m.su-m.ac-(m.pull?6:1))/9);T.k=[m.tail&1?e:0,m.tail&2?e:0];const u=fwd(f.yaw),d=Math.min(m.reach+.05,off(f,o)<m.arc+10?Math.max(.7,distance(f,o)-.10):m.reach);T.p=[f.x+u[0]*d,o.st==='down'?.4:1.18,f.z+u[1]*d]}}
/** 桜月と潮汐。同じ月の欠片から打たれた二振りは、触れると鳴る */
function hum(a,d,p){const k=f=>f.c.saya&&!f.drop?f.c.knife==='choseki'?1:2:0;if(k(a)*k(d)!==2||a.mv?.kick||a.mv?.tail)return;Snd.play('ring',.55,.55);ripple(p[0],p[2],.8);petals([p[0],p[1],p[2]],4,.6,.6)}
/** 薄紫の光の花びら */
function petals(p,n,v=1.2,l=1.1){for(let i=0;i<n;i++){const a=rnd(0,6.28),q=rnd(.2,1)*v;G.bits.push({p:[p[0]+rnd(-.18,.18),p[1]+rnd(-.45,.45),p[2]+rnd(-.18,.18)],v:[Math.cos(a)*q,rnd(.1,.9)*v,Math.sin(a)*q],a:rnd(0,6),w:rnd(-7,7),s:rnd(.012,.026),t:0,l:l*rnd(.6,1.4),col:hex(i%3?'#d3bdfa':'#efe4ff'),g:.7})}}
/** 投げナイフ。n 本を少しずつずらして放つ */
function hurl(f,n){const o=other(f),to=bearing(f,o),d=distance(f,o);n=Math.min(n,Math.floor(f.ex2+.02));f.ex2=Math.max(0,f.ex2-n);for(let k=0;k<n;k++){let a=clamp(wrap(to-f.yaw),-26,26)+f.yaw;if(n>1){const q=[0,1,-1][k];a+=q*clamp(Math.atan2(.52,Math.max(.8,d))/D,5,20)}G.thr.push({own:f,yaw:a,wait:k*4,t:0,d:0,st:'fly',aim:[1.24,1.38,.62][n>1?k:rand()<.5?0:1]})}}
function release(q){const f=q.own,u=q.u=fwd(q.yaw),h=G.online?[f.x+u[0]*.3,1.25,f.z+u[1]*.3]:(f.body.P.haL||[f.x,1.25,f.z]);q.x=f.x+u[0]*.45+(h[0]-f.x)*.2;q.z=f.z+u[1]*.45+(h[2]-f.z)*.2;q.y=h[1]+.02;q.vy=(q.aim-q.y)/15;Snd.play('sw1',.55,rnd(1.35,1.55))}
const TV=.215;
function flyKnives(){for(const q of G.thr){if(q.st==='fly'){if(q.wait>0){q.wait--;continue}if(!q.u)release(q);q.t++;const x0=q.x,z0=q.z;q.x+=q.u[0]*TV;q.z+=q.u[1]*TV;q.y+=q.vy;q.vy=q.t<13?q.vy*.93:q.vy-.0021;
   for(const d of q.own===G.fs[0]?G.fs.slice(1):[other(q.own)]){if(q.st!=='fly'||d.st==='dead')continue;const k=clamp((d.x-x0)*q.u[0]+(d.z-z0)*q.u[1],0,TV),g=Math.hypot(d.x-x0-q.u[0]*k,d.z-z0-q.u[1]*k);if(!q.miss&&g<.31&&G.mode==='fight')struck(q,d)}
   if(q.st==='fly'&&q.y<.05){q.st='stuck';q.t=0;q.y=.05;Snd.play('tap',.35,1.4);chips([q.x,.03,q.z],3,'#8d7650',.8,.012)}else if(q.t>90)q.st='gone'}
  else if(q.st==='spin'){q.t++;q.x+=q.v[0];q.y+=q.v[1];q.z+=q.v[2];q.v[1]-=.0042;if(q.y<.05){q.st='stuck';q.t=0;q.y=.05;q.tilt=rnd(-.5,.5);Snd.play('tap',.4,1.5)}}
  else if(++q.t>190)q.st='gone'}
 G.thr=G.thr.filter(q=>q.st!=='gone')}
function flick(q,p=[0,0]){q.st='spin';q.t=0;const s=srnd(-.05,.05);q.v=[-q.u[0]*srnd(.01,.05)-q.u[1]*s+p[0],srnd(.05,.085),-q.u[1]*srnd(.01,.05)+q.u[0]*s+p[1]]}
/** 投げナイフが届いたとき */
function struck(q,d){const a=q.own,u=q.u,behind=Math.abs(wrap(q.yaw+180-d.yaw))>105,S=d.st,at=[d.x-u[0]*.2,q.y,d.z-u[1]*.2],spark=(v=.6)=>{chips(at,6,'#f6efdc',1.8,.014);Snd.play('clash',v,rnd(1.25,1.45))};
 if(d.hide||['down','dead','merge','muok','seiok','flowok','manok','autook','win','slip'].includes(S)||S==='dash'&&d.f<=(d.inv??10)||d.mn==='J'&&S==='attack'&&d.f>=12&&d.f<=23)return void(q.miss=1);
 if(d.mg>0&&(d.free||S==='guard')){d.mg=Math.max(1,d.mg-20);q.miss=1;say(d,'通す');return}
 if(S==='mu'&&d.f>=3&&d.f<=13+d.calm*3){q.miss=1;ripple(d.x,d.z,.9);if(d.sp==='mushin')d.gain(.8);else d.ex2=Math.min(5,d.ex2+.8);say(d,'通す');Snd.play('ring',.5,1.2);return}
 if(!behind&&(S==='flow'&&d.f>=2&&d.f<=18||S==='sei'&&d.f>=2&&d.f<=17)){spark();flick(q);say(d,S==='flow'?'いなし':'制');if(S==='flow')d.kae=70;d.toIdle();return}
 if(!behind&&S==='attack'&&!d.mv.th&&!d.mv.kick&&!d.drop&&d.f>=d.mv.su-5&&d.f<=d.mv.su+d.mv.ac+1){spark(.7);flick(q);say(d,'払う');return} // 刃で叩き落とす
 if((S==='guard'||S==='block')&&(!behind||d.sp==='gali')){spark();flick(q);d.bal=Math.min(97,d.bal+6*(d.drop?1.6:1));d.balT=55;d.push(u,.018);if(d.sp==='kaien'&&!d.md)learn(d,.35);return}
 q.st='gone';let dmg=3.4*a.c.pow*Math.pow(.86,d.combo)*(behind?1.2:1)*(d.sp==='kaien'&&!d.md?.85:1);const ctr=S==='attack'&&d.f<d.mv.su||S==='charge';if(ctr){dmg*=1.25;say(a,'出鼻')}
 if(d.sp==='abare')d.gain(.5);else if(d.sp==='shin')d.ex2=Math.max(0,d.ex2-.8);else if(d.sp==='mushin')d.ex=Math.max(0,d.ex-2);if(d.sp==='kaien'&&!d.md)learn(d,.3);
 d.flash=.5;d.hp=Math.max(0,d.hp-dmg);d.balT=40;chips(at,7,'#f3d9a8',1.7,.014);Snd.play('hit',.7,rnd(1.1,1.25));G.shake=Math.max(G.shake,.018);if(d.hp<=0){ko(a,d,u);return}
 if(d.sp==='pajen'){if(!d.open)sturdy(a,d,dmg);return}if(S==='sute'){d.bal=Math.min(97,d.bal+6);G.stop=2;return}if(d.sp==='celia'&&!d.drop){d.bal=Math.min(90,d.bal+5);return}G.stop=3;d.combo++;d.push(u,.045);if(S==='daze'||S==='pass'){return}d.set('hurt',ctr?20:13);d.anim([[3,d.combo%2?'hit1':'hit2','out'],[7,d.combo%2?'hit1':'hit2'],[d.n,d.idle]])}
/** 投げナイフの向きと位置 */
function thrMat(q){let t,z;if(q.st==='fly'){t=nz([q.u[0],clamp(q.vy/TV,-.6,.6),q.u[1]]);z=[-q.u[1],0,q.u[0]]}else if(q.st==='spin'){const a=q.t*.62;t=[q.u[0]*Math.cos(a),Math.sin(a),q.u[1]*Math.cos(a)];z=[-q.u[1],0,q.u[0]]}else{const e=.42+(q.tilt||0)*.3;t=[q.u[0]*e,-Math.sqrt(1-e*e),q.u[1]*e];z=[-q.u[1],0,q.u[0]]}const x=cross(t,z),L=q.st==='stuck'?.24:.10;return slim(x,t,cross(x,t),sub([q.x,q.y,q.z],mul(t,L)))}
function ko(a,d,u){if(d.sp==='pajen'){noise(d.x,d.z,70,2.4);G.hz=[];Snd.play('v_noise',.9)}if(G.kumi&&d!==G.fs[0]&&G.kumi.n<10){felled(a,d,u);return}if(G.kumi&&G.watch&&d===G.fs[0]){fallen(d,a.field,u,120);return}d.set('dead');d.anim([[8,'air','out'],[26,'down'],[999,'down']]);d.va=.055;d.push(u,.17);G.slow=.22;G.slowT=70;G.stop=16;G.shake=.12;G.mode='ko';G.tf=0;if(d.sp==='kakuya')petals([d.x,1,d.z],20,1.4);wipeTo(d,a.field,9999);Snd.play('final',1);Snd.duck(.06,.05);G.last=a}

/** 組み手：一人倒した。試合は止めずに、次の相手を呼ぶ */
function felled(a,d,u){const K=G.kumi,mid=['k5','s5','s9'].includes(d.id);d.hp=0;d.set('dead');d.anim([[8,'air','out'],[26,'down'],[999,'down']]);d.va=.05;d.push(u,.16);if(d.drop)d.drop=null;G.slow=mid?.25:.4;G.slowT=mid?44:16;G.stop=mid?12:7;G.shake=mid?.10:.06;Snd.play(mid?'final':'stomp',mid?1:.9);wipeTo(d,a.field,mid?70:40);a.hp=Math.min(a.max,a.hp+(mid?d.id==='s9'?55:40:G.kc?15:12));K.w=mid?110:62;say(a,`${KN[K.n]}人抜き`);if(G.fs[2]&&G.fs[2]!==d&&G.fs[2].st!=='dead'){K.n++;swapFoe();G.wipe=null}else if(G.fs[1]!==d&&G.fs[2]===d&&G.fs[1].st!=='dead'){K.n++;mate()}}
const KN=['','一','二','三','四','五','六','七','八','九','十'];
/** 次の相手が、場の端から入ってくる */
/** 教導親衛隊は、難しさで一撃の重さも変わる。パジェンは体力も */
function kumiLv(f){if(!G.kc)return;f.lm=[1,.54,.80,1,1.06][f.lv];if(f.sp==='pajen'){f.hm=[215,140,185,210,225][f.lv];f.hp=f.hm}}
const kid=n=>(G.kc?'s':'k')+n;
function spawn(id,a,q,R){const f=new Fighter(id,1),v=fwd(q);f.cpu=true;f.x=a.x+v[0]*R;f.z=a.z+v[1]*R;const l=Math.hypot(f.x,f.z),M=EDGE-.6;if(l>M){f.x*=M/l;f.z*=M/l}f.yaw=bearing(f,a);f.body=new Body(f.x,f.yaw,f.po.run,f.c.wp,f.z);hook(f);f.lv=G.kl;kumiLv(f);f.idleT=0;if(f.c.thr)f.ex2=3;f.exn='';ripple(f.x,f.z,1);chips([f.x,.1,f.z],8,'#8d7650',1.2,.02);return f}
function enter(){const K=G.kumi,a=G.fs[0],o=G.fs[1];K.n++;for(const q of G.fs.slice(1))chips([q.x,.2,q.z],14,'#b9b1a2',1.6,.022);const id=G.foe=kid(K.n),q=Math.hypot(a.x,a.z)>1.2?Math.atan2(-a.z,-a.x)/D+rnd(-35,35):rnd(0,360),f=spawn(id,a,q,3.5);G.fs=[a,f];if(id==='s7')G.fs.push(spawn('s8',a,q+(Math.random()<.5?-62:62),4.6));G.lit=null;G.rt=0;G.thr=G.thr.filter(t=>t.own===a);G.wipe=null;name(f);hud();mate();Snd.play('land',.6);const s=(t,n,v)=>{banner(t,n);Snd.play(v);Snd.play('turn',.7)};
 if(id==='k5')s('師範代',80,'v_dai');else if(id==='k10'){banner('師範',90);Snd.play('v_shi');Snd.play('final',.5,1.3)}
 else if(id==='s5')s('軍曹',80,'v_gun');else if(id==='s7')banner('七・八人目',64);else if(id==='s9'){s('タゲン・アガケイ',104,'v_aga')}
 else if(id==='s10'){f.x=f.z=0;f.body=new Body(0,f.yaw,f.idle,'R',0);hook(f);if(distance(a,f)<2.6){const u=distance(a,f)>.1?nz([a.x,0,a.z]):[1,0,0];a.x=u[0]*3.2;a.z=u[2]*3.2;a.body=new Body(a.x,a.yaw,a.idle,a.c.wp,a.z);hook(a);a.cloth.forEach(c=>c.ready=false)}f.yaw=bearing(f,a);f.set('merge',120);f.anim([[30,'pjs','out'],[96,'pjs'],[120,f.idle]]);noise(0,0,40,2.6);G.shake=.09;for(let i=0;i<3;i++)ripple(0,0,1);banner('パジェン・■',118);Snd.play('v_paj');Snd.play('final',.7,.8);Snd.music('dies')}
 else banner(KN[K.n]+'人目',42)}
/** CPUに任せた組み手：倒れても、その場で立ち上がって続ける */
function fallen(d,col,u,n){if(d.st==='dead')return;const K=G.kumi;d.hp=0;d.drop=null;d.set('dead');d.anim([[8,'air','out'],[26,'down'],[999,'down']]);d.va=.05;d.push(u,.16);K.rv++;K.dn=n;G.hz=[];G.thr=G.thr.filter(t=>t.own===d);G.slow=.3;G.slowT=40;G.stop=12;G.shake=.10;if(col)wipeTo(d,col,60);Snd.play('final',.9);Snd.duck(.14,.1)}
function revive(){const K=G.kumi,f=G.fs[0],{x,z,yaw}=f;f.reset();f.x=x;f.z=z;f.yaw=yaw;f.hide=0;f.set('merge',56);f.target=f.po.down;f.anim([[20,'knee','out'],[34,'knee'],[56,f.idle]]);for(const o of G.fs.slice(1)){if(o.st==='dead')continue;const l=distance(f,o),b=fwd(bearing(f,o));if(l<2)o.push(b,.16);if(o.rm){o.sdT=0;if(!G.term){G.term={t:0};$('term').hidden=false}}}$('white').className='';G.wipe=null;wipeTo(f,f.field,30);for(let i=0;i<3;i++)ripple(f.x,f.z,1);banner('復活',56);Snd.play('turn',.9);Snd.play('ring',.7,1.2);Snd.duck(.34,.5);G.lab=-1;name(f);pips()}
/** 自分で戦う組み手：倒れたら、復活するかやめるかを選ぶ。成績は最初に倒れたところまで */
function fell(){const K=G.kumi,c=G.fs[1].st==='dead'?K.n:K.n-1,first=!K.sc;if(first){K.sc={n:c,t:K.t,er:G.erased};K.sc.b=record(c,K.t)&&c>0}G.mode='fall';K.at=performance.now();$('ft').textContent=G.erased?'抹消された':'倒れた';$('fs').textContent=first?`${c?c+'人抜き　':''}${mmss(K.t)}${K.sc.b?'　新記録':''}`:`${K.n}人目`;$('fn').textContent=first?'復活すると、その場から続けられます。復活したあとの成績は、結果にもランキングにも入りません。':`成績は、最初に倒れたときの${K.sc.n?K.sc.n+'人抜き':'まま'}です。`;document.body.dataset.view='fall'}
/** 連打で押してしまわないよう、出てすぐは受け付けない */
const chose=f=>()=>{if(G.mode==='fall'&&performance.now()-G.kumi.at>450)f()};
function rise(){const K=G.kumi,f=G.fs[0];K.rv++;G.mode='fight';G.tf=0;G.last=null;G.erased=0;G.slow=1;G.slowT=0;G.stop=0;G.hz=[];G.thr=G.thr.filter(t=>t.own===f);for(const o of G.fs.slice(1))if(o.st==='win')o.toIdle();letGo();document.body.dataset.view='fight';revive()}
function kumiTick(){const K=G.kumi,f=G.fs[1];if(G.mode!=='fight')return;K.t+=1/60;if(G.lit)G.lit.p.t++;if(K.dn>0&&--K.dn===0)revive();if(f.st==='dead'){if(--K.w<=0)enter();return}if(G.fs[2]){retarget();mate()}
 if(f.id==='s9'&&!f.ts&&f.hp<f.max*.55&&!['daze','down','pass','hurt'].includes(f.st)){possess(f);return}
 if(f.c.thr)f.ex2=Math.min(3,f.ex2+.0055);if(f.id==='k10'&&!f.ts&&f.hp<f.max*.5&&(f.free||f.st==='guard')){f.turnTo(1);f.set('sw',26);f.anim([[10,'sute','out'],[20,'sute'],[26,f.idle]]);f.ex=3;f.exT=200;wipeTo(f,f.c.field,34);ripple(f.x,f.z,1);G.slow=.4;G.slowT=20;Snd.play('stomp',.9);Snd.play('turn',.7,.8);say(f,'構えを変える')}}
/** 組み手を始める。相手の選択は、終わったら元に戻す */
function kumiOn(w){if(w===2||w===3){if(!G.kf)G.kf=G.foe;G.foe=w===2?kid(1):'guest'}else if(G.kf){G.foe=G.kf===G.me?Object.keys(CHARS).find(k=>k!==G.me):G.kf;G.kf=null}G.kumi=null}
const recs=k=>{try{return JSON.parse(localStorage.getItem(k)||'{}')||{}}catch(e){return{}}},REC=recs('dl-kumi'),REC2=recs('dl-kumi2');
const mmss=t=>Math.floor(t/60)+'分'+String(Math.floor(t%60)).padStart(2,'0')+'秒';
/** 記録。多く抜いたほう、十人とも抜いたなら速いほうを残す */
function record(n,t){const Q=G.kc?REC2:REC,o=Q[G.kl],b=!o||n>o.n||n===10&&o.n===10&&t<o.t;if(b){Q[G.kl]={n,t,c:G.me};try{localStorage.setItem(G.kc?'dl-kumi2':'dl-kumi',JSON.stringify(Q))}catch(e){}}return b}

// ===== ランキング（10人組み手） =====
// 記録はCloudflare側（duile-api）に難しさごとに保存され、端末ごとの匿名IDで自己記録を上書きする。
const RK_API='https://duile-api.chitian-kokkota.workers.dev';
const rkPid=()=>{let id=null;try{id=localStorage.getItem('dl-pid');if(!id){id=crypto.randomUUID?crypto.randomUUID():'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,10);localStorage.setItem('dl-pid',id)}}catch(e){id=id||'anon-'+Math.random().toString(36).slice(2,12)}return id};
/** 名前に使えない文字（< > と制御文字）を除く */
const clean=n=>(n||'').replace(/[<>\u0000-\u001f\u007f]/g,'').trim().slice(0,12);
const rkName=()=>{try{return clean(localStorage.getItem('dl-name'))}catch(e){return ''}};
const rkSaveName=n=>{try{localStorage.setItem('dl-name',clean(n))}catch(e){}};
/** 相手ごとに表を分ける。k=1 が教導親衛隊 */
const rkQ=k=>k?'course=guard':'',RKN=['','教導親衛隊　'];
async function rkGet(level,k){const r=await fetch(`${RK_API}/ranking?level=${level}&playerId=${encodeURIComponent(rkPid())}${k?'&'+rkQ(k):''}`);if(!r.ok)throw 0;const d=await r.json();if(k&&d.course!=='guard')throw new Error('soon');return d}
/** 表を分けていないサーバーに送ると通常の記録に混ざるので、先に確かめてから送る */
async function rkSubmit(level,n,t,c,name,k){if(k)await rkGet(level,k);const r=await fetch(RK_API+'/submit'+(k?'?'+rkQ(k):''),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId:rkPid(),name,level,n,time:Math.round(t*10)/10,char:c})});if(!r.ok)throw new Error(''+r.status);return r.json()}
const RK_SOON='教導親衛隊のランキングは準備中です。記録はこの端末に残り、あとから登録できます。';
let rkLv=4,rkC=0,rkN=0;
function rkOwnBtn(){const o=(rkC?REC2:REC)[rkLv],b=$('rk-submit');b.hidden=!(o&&o.n>=1);if(o)b.textContent=`自己記録（${LV[rkLv].name} ${o.n===10?'十人抜き':o.n+'人抜き'} ${mmss(o.t)}）を登録`}
async function rkShow(level,k=rkC){rkLv=level;rkC=k;const N=++rkN;document.querySelectorAll('#rk-c button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));document.querySelectorAll('#rk-lv button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.lv===level));const list=$('rk-list'),msg=$('rk-msg');list.innerHTML='';msg.textContent='読み込んでいます';rkOwnBtn();
 try{const d=await rkGet(level,k);if(N!==rkN)return;
  if(!d.entries.length){msg.textContent='まだ記録がありません。一番乗りをどうぞ。';return}
  msg.textContent=d.myRank&&d.myRank>100?`あなたは${d.myRank}位です`:'';
  for(const e of d.entries){const li=document.createElement('li');if(e.me)li.className='me';
   const no=document.createElement('span');no.className='no';no.textContent=e.rank;
   const who=document.createElement('span');who.className='who';who.textContent=e.name+(e.me?'（あなた）':'');const sm=document.createElement('small');sm.textContent=CHARS[e.char]?.name||'';who.append(sm);
   const sc=document.createElement('span');sc.className='sc2';sc.textContent=e.n===10?'十人抜き':e.n+'人抜き';const st=document.createElement('small');st.textContent=mmss(e.time);sc.append(st);
   li.append(no,who,sc);list.append(li)}}
 catch(e){if(N!==rkN)return;if(e.message==='soon'){$('rk-submit').hidden=true;msg.textContent=RK_SOON}else msg.textContent='ランキングを読み込めませんでした。通信環境を確かめてください。'}}
function ranking(){scr('rank');$('rk-name').value=rkName();rkShow(Math.max(1,G.lv),G.kc?1:0)}
/** 組み手の結果画面から登録する。名前が決まっていれば自動で送る */
function rkResult(n,t){const reg=$('rk-reg'),out=$('rs-rank'),level=G.kl,c=G.me,k=G.kc?1:0,N=++rkN;out.textContent='';reg.hidden=true;if(n<1)return;
 const done=d=>{if(N!==rkN)return;out.textContent=`${RKN[k]}${LV[level].name}ランキング ${d.rank}位${d.improved?'':'（自己記録は'+(d.best.n===10?'十人抜き':d.best.n+'人抜き')+' '+mmss(d.best.time)+'）'}`};
 const send=async nm=>{out.textContent='ランキングに登録しています';try{done(await rkSubmit(level,n,t,c,nm,k))}catch(e){if(N!==rkN)return;if(e.message==='soon'){out.textContent=RK_SOON;return}out.textContent='ランキングに登録できませんでした。名前を確かめて、もう一度送れます。';ask(nm)}};
 const ask=v=>{reg.hidden=false;$('rs-name').value=v;$('rs-submit').onclick=()=>{const nm=clean($('rs-name').value);if(!nm){$('rs-name').focus();return}rkSaveName(nm);reg.hidden=true;send(nm)}};
 const name=rkName();if(name){send(name);return}
 if(k)rkGet(level,k).then(()=>{if(N===rkN)ask('')},e=>{if(N!==rkN)return;if(e.message==='soon')out.textContent=RK_SOON;else ask('')});else ask('')}

// ===== オンライン対戦 =====
// 部屋は公開ルームと4桁パスワード付きルームを一覧から選ぶ。ランダムマッチはしない。
// 試合は入力だけを送り合い、両方の画面で同じ試合を再現する（判定の乱数は種でそろえる）。
const NET_VER=1;
const NET={ws:null,role:null,roomId:null,playing:false,held:{},pressed:{},
 localIn:new Map(),remoteIn:new Map(),produced:0,executed:0,delay:4,
 names:['',''],chars:['',''],knives:['mob','mob'],
 hashes:new Map(),peerHashes:new Map(),rematchMe:false,rematchPeer:false,
 hbTimer:null,listTimer:null,waitSince:0,lag:0,late:0,stall:false,rooms:[],sel:null,mine:null,busy:false,
 top:-1,low:99,hungry:0,rate:1,al:1,raw:0,sent:[],rtt:0,d0:4};
function netBtn(k,on){NET.held[k]=on;if(on)NET.pressed[k]=true}
const netSend=o=>{if(NET.ws&&NET.ws.readyState===1)NET.ws.send(JSON.stringify(o))};

/** 構えを選ぶ画面をそのまま使う。相手は、部屋に入るまで人形で見せる */
function onlineOpen(msg=''){clearInterval(NET.listTimer);NET.sel=null;select(3);$('on-name').value=rkName();$('on-note').textContent=msg}
const SUB={find:'部屋をさがす',make:'部屋を作る',wait:'相手を待つ'};
function rooms(sub){clearInterval(NET.listTimer);scr('rooms');$('rpan').dataset.sub=sub;$('shead').textContent=SUB[sub];$('on-msg').textContent=$('mk-msg').textContent='';
 if(sub==='find'){NET.sel=null;NET.rooms=[];$('on-rooms').innerHTML='';foeShow('guest');roomPick(null);netRefresh();NET.listTimer=setInterval(()=>{if(document.body.dataset.view==='rooms'&&$('rpan').dataset.sub==='find')netRefresh()},5000)}}
function roomsBack(){if($('rpan').dataset.sub==='wait')netLeave();else onlineOpen()}
/** 相手の側に立つ姿を替える */
function foeShow(id){if(!CHARS[id])id='guest';if(G.foe!==id){G.foe=id;setup();if(id!=='guest')Snd.play('cloth',.4)}}
const LOCK='<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z" fill="currentColor"/></svg>';
async function netRefresh(){const msg=$('on-msg');
 try{const r=await fetch(RK_API+'/rooms');if(!r.ok)throw 0;const d=await r.json();NET.rooms=d.rooms;roomList();
  msg.textContent=d.rooms.length?'':'いま開いている部屋はありません。部屋を作ると、ここに並びます。'}
 catch(e){msg.textContent='部屋の一覧を読み込めませんでした。通信環境を確かめてください。'}}
function roomList(){const list=$('on-rooms');list.innerHTML='';
 for(const room of NET.rooms){const c=Object.keys(CHARS).includes(room.char)?CHARS[room.char]:CHARS.guest,li=document.createElement('li'),b=document.createElement('button'),t=document.createElement('span'),n=document.createElement('b'),sm=document.createElement('small'),k=document.createElement('i');
  b.style.background=c.field;b.innerHTML=face(c);n.textContent=room.hostName;sm.textContent=c.name;t.append(n,sm);k.innerHTML=room.ver!==NET_VER?'版が違う':room.locked?LOCK+'パスワード':'公開';b.append(t,k);b.disabled=room.ver!==NET_VER;b.setAttribute('aria-pressed',NET.sel?.id===room.id);b.onclick=()=>{roomPick(room);roomList()};li.append(b);list.append(li)}
 if(NET.sel&&!NET.rooms.some(q=>q.id===NET.sel.id)){roomPick(null);$('on-msg').textContent='選んだ部屋は閉じたか、満室になりました。'}}
/** 部屋を選ぶと、その部屋の相手が場に立つ */
function roomPick(room){NET.sel=room;foeShow(room?room.char:'guest');$('r-pass').hidden=!room?.locked;if(room?.locked)$('r-pass').value='';$('r-go').disabled=!room;$('r-go').textContent=room?'この部屋に入る':'部屋を選んでください'}
function netPlayer(){const name=clean($('on-name').value);if(!name){$('on-note').textContent='先に、対戦で見せる名前を入れてください。';$('on-name').focus();return null}
 rkSaveName(name);$('on-name').value=name;$('on-note').textContent='';return{name,char:G.me,knife:G.kn.me,ver:NET_VER}}
let mkLock=0;
function mkPick(v){mkLock=v;$('mk-open').setAttribute('aria-pressed',!v);$('mk-lock').setAttribute('aria-pressed',!!v);$('on-pass').hidden=!v;$('mk-hint').textContent=v?'4桁の数字を知っている人だけが入れます。':'一覧から、だれでも入れます。'}
function waitShow(text,pass){rooms('wait');$('on-wait-msg').textContent=text;$('w-pass').hidden=!pass;$('w-pass').lastElementChild.textContent=pass||''}
async function netCreate(){const p=netPlayer();if(!p){onlineOpen('先に、対戦で見せる名前を入れてください。');return}
 const pass=mkLock?$('on-pass').value.trim():'',msg=$('mk-msg');if(NET.busy)return;
 if(mkLock&&!/^\d{4}$/.test(pass)){msg.textContent='パスワードは4桁の数字で入れてください。';$('on-pass').focus();return}
 msg.textContent='部屋を作っています';NET.busy=true;
 try{const r=await fetch(RK_API+'/rooms',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,password:pass||null})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||r.status);
  waitShow('相手が入ると、すぐに始まります',pass);netConnect(d.roomId,d.token,'host');
  clearInterval(NET.hbTimer);NET.hbTimer=setInterval(()=>netSend({t:'hb'}),20000)}
 catch(e){msg.textContent='部屋を作れませんでした。少し待ってから、もう一度押してください。'}finally{NET.busy=false}}
async function netJoin(){const room=NET.sel,p=netPlayer(),msg=$('on-msg');if(!room||NET.busy)return;if(!p){onlineOpen('先に、対戦で見せる名前を入れてください。');return}
 const password=room.locked?$('r-pass').value.trim():null;
 if(room.locked&&!/^\d{4}$/.test(password)){msg.textContent='4桁のパスワードを入れてください。';$('r-pass').focus();return}
 msg.textContent='部屋に入っています';NET.busy=true;
 try{const r=await fetch(`${RK_API}/rooms/${room.id}/join`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,password})});
  const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||r.status);
  waitShow(room.hostName+' とつないでいます','');netConnect(room.id,d.token,'guest')}
 catch(e){await netRefresh();msg.textContent=e.message==='bad password'?'パスワードが違います。':e.message==='room full'?'その部屋はもう満室です。':e.message==='version mismatch'?'相手とゲームの版が違います。ページを読み込み直してください。':e.message==='429'||/many|limit/.test(e.message)?'続けて間違えたので、少し待ってから試してください。':'部屋に入れませんでした。別の部屋を選ぶか、少し待ってください。'}finally{NET.busy=false}}
function netConnect(roomId,token,role){NET.roomId=roomId;NET.role=role;NET.rematchMe=NET.rematchPeer=false;NET.lag=0;
 const ws=new WebSocket(RK_API.replace('https://','wss://')+`/rooms/${roomId}/ws?token=${encodeURIComponent(token)}`);
 NET.ws=ws;
 ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}netOnMessage(m)};
 ws.onclose=()=>{if(NET.ws!==ws)return;NET.ws=null;if(G.online)netEnd('通信が切れました','電波の良いところで、もう一度部屋に入ってください。');else{netCleanup();onlineOpen('部屋との通信が切れました。もう一度お試しください。')}};
 ws.onerror=()=>{}}
function netSetPeer(m){if(m.host){NET.names[0]=m.host.name;NET.chars[0]=m.host.char;NET.knives[0]=m.host.knife}
 if(m.guest){NET.names[1]=m.guest.name;NET.chars[1]=m.guest.char;NET.knives[1]=m.guest.knife}}
function netOnMessage(m){
 if(m.t==='hello'||m.t==='peer'){netSetPeer(m);
  if(m.t==='peer'&&NET.role==='host'){const seed=(Math.random()*4294967296)>>>0;
   netSend({t:'start',seed,delay:4});netStart(seed,4)}
  return}
 if(m.t==='start'){netStart(m.seed>>>0,m.delay||4);return}
 if(m.t==='i'){NET.remoteIn.set(m.f,m.d);if(m.f>NET.top)NET.top=m.f;netRtt(m.f);return}
 if(m.t==='ping'){netSend({t:'pong',id:m.id});return}
 if(m.t==='rematch'){NET.rematchPeer=true;
  if(NET.rematchMe&&NET.role==='host'){const seed=(Math.random()*4294967296)>>>0;netSend({t:'start',seed,delay:4});netStart(seed,4)}
  else if(!NET.playing)$('rs-rank').textContent='相手が再戦を申し込んでいます';
  return}
 if(m.t==='checksum'){NET.peerHashes.set(m.f,m.h);netCheckHash(m.f);return}
 if(m.t==='left'){netPeerLeft();return}
 if(m.t==='expired'){netCleanup();onlineOpen('待ち時間が過ぎたので、部屋を閉じました。');return}
}
function netStart(seed,delay){clearInterval(NET.hbTimer);clearInterval(NET.listTimer);if(!NET.mine)NET.mine=G.me; // 自分の構えは、終わったら戻す
 G.online=true;G.local=NET.role==='host'?0:1;G.me=NET.chars[0];G.foe=NET.chars[1];G.netKnives=NET.knives;
 watch(0);G.kumi=null;G.pw=3;srand(seed);
 NET.localIn.clear();NET.remoteIn.clear();NET.hashes.clear();NET.peerHashes.clear();
 NET.produced=0;NET.executed=0;NET.delay=Math.max(delay,NET.lag);NET.late=0;NET.stall=false;NET.held={};NET.pressed={};
 NET.top=-1;NET.low=99;NET.hungry=0;NET.rate=1;NET.al=1;NET.sent=[];NET.rtt=NET.lag?-1:0;NET.d0=delay;for(const n of['m_end','m_dies'])delete Snd.buf[n];acc=0;
 NET.rematchMe=NET.rematchPeer=false;NET.waitSince=0;
 setup();G.round=1;G.win=[0,0];G.paused=false;
 document.body.dataset.online='1';document.body.dataset.view='fight';
 $('again').hidden=false;$('again').textContent='もう一度';$('back').textContent='構えを選び直す';$('next').hidden=true;
 startRound();NET.playing=true;netProduce();Snd.start();Snd.music();versus()}
/** 始まりに、二人の名前と構えを見せる */
function versus(){const e=$('vsc');[G.local,1-G.local].forEach((k,i)=>{const c=CHARS[NET.chars[k]],x=e.children[i];x.style.background=c.field;x.innerHTML=face(c);const t=document.createElement('span'),b=document.createElement('b'),s=document.createElement('small');b.textContent=NET.names[k];s.textContent=c.full;t.append(b,s);x.append(t)});e.hidden=false;clearTimeout(NET.vs);NET.vs=setTimeout(()=>{e.hidden=true},2300)}
function netSample(){const f=G.fs[G.local],o=other(f),k=G.key;
 let x=G.stick[0]+(k.r?1:0)-(k.l?1:0),y=G.stick[1]+(k.u?1:0)-(k.d?1:0);
 let mx=0,mz=0;const m=Math.hypot(x,y);let nx=x,ny=y;if(m>1){nx/=m;ny/=m}
 if(m>=.12){const to=bearing(f,o),cy=G.cam?G.cam.yaw:to,
  near=(G.look.on||Math.abs(G.look.y)>8)?0:clamp((4-distance(f,o))/1.4,0,1),
  e=cy+wrap(to-cy)*near,u=fwd(e),r=fwd(e+90);mx=u[0]*ny+r[0]*nx;mz=u[1]*ny+r[1]*nx}
 const held=(NET.held.G?1:0)|(NET.held.S?2:0)|(NET.held.L?4:0);
 const pr=(NET.pressed.L?1:0)|(NET.pressed.H?2:0)|(NET.pressed.S?4:0)|(NET.pressed.D?8:0);
 NET.pressed={};
 const q=v=>Math.round(clamp(v,-1,1)*1000);
 return[q(mx),q(mz),q(x),q(y),held,pr]}
function netProduce(){while(NET.produced<=NET.executed+NET.delay){
 const d=netSample();NET.localIn.set(NET.produced,d);
 netSend({t:'i',f:NET.produced,d});if(NET.produced<30)NET.sent[NET.produced]=performance.now();NET.produced++}}
/** 往復にかかる時間を、試合の出だしで測る。相手の f 番目の入力は、こちらの f-d0-1 番目が届いたあとに出てくる */
function netRtt(f){if(NET.rtt<0)return;const k=f-NET.d0-1,t=NET.sent[k];if(k<0||!t)return;const v=performance.now()-t;NET.rtt=NET.rtt?Math.min(NET.rtt,v):v;
 if(k>=9){NET.lag=NET.delay=clamp(Math.ceil(NET.rtt*.06/2)+2,NET.delay,10);NET.rtt=-1}}
/** 相手の入力が何コマ先まで届いているかを見て、進み方を整える。残りが少なければ気づかない程度に遅く進めて溜め、それでも足りなければ入力を早めに送る */
function netPace(){const thin=NET.low<1||NET.late>0;NET.rate=NET.low<2?.96:1;NET.hungry=thin?NET.hungry+1:Math.max(0,NET.hungry-.5);if(NET.hungry>=2&&NET.delay<14){NET.lag=++NET.delay;NET.hungry=0}NET.low=99;NET.late=0}
function netApply(f,d){const i=f.in;i.mx=d[0]/1000;i.mz=d[1]/1000;
 i.g=d[4]&1?1:0;i.s=d[4]&2?1:0;i.hL=d[4]&4?1:0;
 if(d[5]&1)i.pL=9;
 if(d[5]&2){i.pH=9;f.cmdPH=f.cmdN||0}
 if(d[5]&4){i.pS=f.sp==='mio'?15:7;f.cmdPS=f.cmdN||0}
 if(d[5]&8)i.pD=8;
 if(f.sp==='kaien'&&f.st==='merge')i.pH=0;
 command(f,d[2]/1000,d[3]/1000)}
function netHash(){let h=2166136261;const mix=v=>{h^=v&0xffffffff;h=Math.imul(h,16777619)};
 for(const f of G.fs){mix(Math.round(f.x*1000));mix(Math.round(f.z*1000));mix(Math.round(f.yaw*100));
  mix(Math.round(f.hp*10));mix(Math.round(f.bal*10));mix(Math.round(f.ex*100));mix(Math.round(f.ex2*100));
  for(const c of f.st)mix(c.charCodeAt(0));mix(f.f)}
 return h>>>0}
function netCheckHash(frame){const a=NET.hashes.get(frame),b=NET.peerHashes.get(frame);
 if(a!==undefined&&b!==undefined&&a!==b)netDesync()}
function netFrame(dt,sp){acc+=(NET.raw||dt)*60*sp*NET.rate;let budget=Math.floor(acc);acc-=budget;NET.al=acc;
 if(budget>8){budget=8;acc=0}
 while(budget>0){
  if(!NET.localIn.has(NET.executed)||!NET.remoteIn.has(NET.executed)){
   if(!NET.waitSince)NET.waitSince=performance.now();
   NET.al=1;if(!NET.stall){NET.stall=true;NET.late++}
   const w=performance.now()-NET.waitSince;if(w>700)$('net-wait').hidden=false;
   if(w>25000)netEnd('相手とつながりません','相手の通信が止まったままなので、対戦を終えました。');
   return}
  NET.waitSince=0;NET.stall=false;$('net-wait').hidden=true;
  NET.low=Math.min(NET.low,NET.top-NET.executed);if(NET.executed%30===29)netPace();
  netApply(G.fs[0],G.local===0?NET.localIn.get(NET.executed):NET.remoteIn.get(NET.executed));
  netApply(G.fs[1],G.local===1?NET.localIn.get(NET.executed):NET.remoteIn.get(NET.executed));
  NET.localIn.delete(NET.executed);NET.remoteIn.delete(NET.executed);
  for(const f of G.fs){f.qx=f.x;f.qz=f.z;f.qy=f.yaw}tick();NET.executed++;budget--;netProduce();
  if(NET.executed%120===0){const h=netHash();NET.hashes.set(NET.executed,h);
   netSend({t:'checksum',f:NET.executed,h});netCheckHash(NET.executed)}
  if(!NET.playing)return;
  if(G.mode==='result'){NET.playing=false;$('net-wait').hidden=true;
   $('again').textContent=NET.rematchPeer?'再戦を受ける':'再戦を申し込む';
   $('back').textContent='退出する';return}
 }}
function netRematch(){NET.rematchMe=true;netSend({t:'rematch'});
 if(NET.rematchPeer&&NET.role==='host'){const seed=(Math.random()*4294967296)>>>0;
  netSend({t:'start',seed,delay:4});netStart(seed,4);return}
 $('again').textContent='相手の返事を待っています';$('rs-rank').textContent=''}
function netCleanup(){clearInterval(NET.hbTimer);clearInterval(NET.listTimer);
 if(NET.ws){try{NET.ws.close()}catch{}NET.ws=null}
 NET.playing=false;G.online=false;G.local=0;delete document.body.dataset.online;$('vsc').hidden=true;if(NET.mine){G.me=NET.mine;G.foe='guest';NET.mine=null}
 $('net-wait').hidden=true;letGo()}
function netLeave(){netSend({t:'leave'});netCleanup();onlineOpen()}
/** 対戦を途中で終えて、理由を見せる */
function netEnd(t,m){netCleanup();NET.leftResult=true;$('ra').innerHTML='';$('rt').textContent=t;$('rs').textContent=m;$('rk-reg').hidden=true;$('rs-rank').textContent='';$('next').hidden=true;$('again').hidden=true;$('back').textContent='オンライン対戦へ戻る';document.body.dataset.view='result'}
function netPeerLeft(){if(!NET.ws&&!G.online)return;if(G.online)netEnd('相手が退出しました','');else{netCleanup();onlineOpen('相手が部屋を出ました。')}}
function netDesync(){netEnd('同期がずれました','二人の画面の試合が食い違ったので止めました。もう一度部屋に入ってください。')}
function dodge(f){const i=f.in;i.pD=0;const o=other(f);let u=[i.mx,i.mz],l=Math.hypot(...u);if(l<.25){const b=fwd(bearing(f,o));u=[-b[0],-b[1]];l=1}u=[u[0]/l,u[1]/l];const w=fwd(f.yaw),k=u[0]*w[0]+u[1]*w[1],p=lerpPose(f.po.dashB,f.po.dashF,clamp(.5+k*.7,0,1));f.set('dash',20);f.inv=G.tf-(f.dt??-99)<54?5:10;f.dt=G.tf;f.anim([[4,p,'out'],[11,p],[20,f.idle]]);f.sf=0;if(f.sp==='kakuya'&&f.ex>=.8){f.ex-=.8;f.sf=1;f.inv=Math.max(f.inv,11);petals([f.x,1.05,f.z],14,.7);Snd.play('ring',.35,1.5)}if(f.ts&&f.sp==='saya')f.ex2=Math.min(5,f.ex2+.12);f.push(u,f.sf?.25:f.sp==='saya'&&f.ts?.188:f.sp==='fumi'?.178:f.sp==='satsuki'?f.ts?.185:.150:f.sp==='kaien'?[.135,.19,.27][f.md]:.165);Snd.play('cloth',.35)}
function act(f){const i=f.in,o=other(f);f.mvx=f.mvz=0;
 if(f.free&&G.mode==='fight'){
  if(i.pS){special(f);return}
  if(i.pH){i.pH=0;f.heavy();return}
  if(i.pL){i.pL=0;f.light();return}
  if(i.pD){dodge(f);return}
  if(i.g&&f.sp==='celia'){if(!f.drop){f.set('chi');f.anim([[6,'chi','out']]);return}}else if(i.g){if(f.sp==='abare'){f.set('sute');f.anim([[5,'sute','out']])}else{f.set('guard');f.anim([[5,'guard','out']]);if(f.man){f.gp=G.tf-f.gt>34?1:0;f.gt=G.tf}}return}
  walk(f,1)}}
function learn(f,v){f.ex=Math.min(5,f.ex+v);if(f.ex>=5&&!f.obo){f.obo=1;say(f,'覚えた');Snd.play('v_obo',1);ripple(f.x,f.z,1)}}
/** 廻焔：1フレームごとの時間の管理 */
function kaienTick(f){const o=other(f),i=f.in,stun=['hurt','daze','down','pass','dead','win'].includes(f.st);
 if(f.jk&&++f.jk.t0>170)f.jk=null;
 if(!f.md){if(o.st==='attack'&&!o.hit&&o.f===o.mv.su&&distance(f,o)<2.8)learn(f,.3);if(f.st==='guard'&&distance(f,o)<3)learn(f,.004)}
 else if(f.md===1){f.yt--;if([180,120,60].includes(f.yt))Snd.play('tap',.8,1+(180-f.yt)/300);if(f.after){if(f.st!=='attack'){f.after=0;f.mode(0);f.ex=0;f.obo=0;if(f.free)f.toIdle()}}else if(f.yt<-24&&f.st!=='attack'){f.mode(0);f.obo=0;if(f.free)f.toIdle()}else if(i.pS&&!stun&&f.st!=='merge')special(f)}
 else{f.hp-=5/60;if(f.hp<=0&&f.st!=='dead'){f.hp=0;ko(o,f,fwd(f.yaw+180));return}}
 f.hide=f.md===2&&(f.st==='attack'&&f.f<f.mv.su-1||f.st==='dash'&&f.f>0&&f.f<13)?1:0}
function kyoku(f){f.set('merge',36);f.mode(2);f.ex=0;f.yt=0;f.after=0;f.anim([[10,'stand8','out'],[22,'merge','out'],[30,'merge'],[36,f.idle]]);G.stop=0;G.slow=.16;G.slowT=52;G.shake=.12;wipeTo(f,'#a83a2a',26);banner('極',70);Snd.play('final',.9);Snd.play('v_kyoku',1);for(let k=0;k<4;k++)ripple(f.x,f.z,1);chips([f.x,.1,f.z],24,'#d8402f',3,.02)}
function sayaTick(f){const i=f.in,o=other(f);if(G.mode!=='fight')return;if(f.ts){f.ex=Math.min(5,f.ex+(f.st==='attack'?0:.0016));f.ex2=Math.min(5,f.ex2+(f.st==='attack'?.0062:.0026));if(f.ex2>=5&&!['hurt','daze','down','pass','dead','slip'].includes(f.st)&&!(f.st==='attack'&&f.f<=f.mv.su+f.mv.ac)){halt(f);return}}
 else{f.ex2=Math.max(0,f.ex2-.0125);if(f.st==='idle')f.ex=Math.min(5,f.ex+.0125);else if(f.st==='walk')f.ex=Math.min(5,f.ex+.0055);if((f.st==='block'||f.st==='hurt'&&f.f>2)&&i.pS&&f.ex>=2.98){i.pS=0;swap(f,1)}}}
function kakuyaTick(f){const o=other(f);f.hide=f.st==='dash'&&f.sf&&f.f>=3&&f.f<=11||f.gone?1:0;if(f.st==='dash'&&f.sf&&f.f===11)petals([f.x,1.05,f.z],12,.7);if(G.mode==='fight'&&f.st!=='attack')f.ex=Math.min(5,f.ex+(f.st==='osame'?0:f.st==='idle'||f.st==='walk'?.0125:.006));
 if(f.st==='osame'){const t=o.st==='attack'&&o.f<=2;if(t&&!f.cue&&distance(f,o)<3.4){ripple(o.x,o.z,1);ripple(f.x,f.z,.8);Snd.play('ring',.5,1.5);petals([o.x,1.1,o.z],5,.5,.6);if(!f.cpu){G.slow=.38;G.slowT=20}}f.cue=t?1:0}
 if(f.st==='dead'&&f.f>=30&&!f.gone){f.gone=1;petals([f.x,.35,f.z],90,1.5,2.2);Snd.play('ring',.8,.9);if(!f.drop){const u=fwd(f.yaw+60);f.drop={x0:f.x,z0:f.z,x:f.x+u[0]*.35,z:f.z+u[1]*.35,t:14}}}else if(f.st!=='dead')f.gone=0} // 桜月だけが残る
/** 極の隠しコマンド：下から一回転（どちら回りでも）して「強」と技を同時に */
const CMD=['dlurd','druld'];
function command(f,x,y){f.cmdN=(f.cmdN||0)+1;if(f.cmdWin>0)f.cmdWin--;if(f.sp!=='kaien'||f.md>1||G.mode!=='fight')return;const h=f.cmdHist||(f.cmdHist=[]);if(Math.hypot(x,y)>.5){const q=Math.abs(x)>Math.abs(y)?x>0?'r':'l':y>0?'u':'d';if(!h.length||h[h.length-1][0]!==q){h.push([q,f.cmdN]);if(h.length>5)h.shift();if(h.length===5&&CMD.includes(h.map(v=>v[0]).join(''))&&f.cmdN-h[1][1]<80){f.cmdWin=45;h.length=0;ripple(f.x,f.z,1);Snd.play('ring',.3,1.6)}}}
 if(f.cmdWin>0&&Math.abs((f.cmdPH??-99)-(f.cmdPS??-99))<=16&&f.cmdN-Math.max(f.cmdPH??-99,f.cmdPS??-99)<=2&&!['hurt','daze','down','pass','dead'].includes(f.st)){f.cmdWin=0;f.in.pH=f.in.pS=0;kyoku(f)}}
/** 賽：左手から二つ放る。出た目で運が決まる */
function toss(f){const u=fwd(f.yaw),s=fwd(f.yaw+90),mk=k=>{const v=1+Math.floor(rand()*6),d=srnd(.95,1.25)+k*.12,w=-.34+k*.30+srnd(-.06,.06);let x=f.x+u[0]*d+s[0]*w,z=f.z+u[1]*d+s[1]*w;const l=Math.hypot(x,z),M=EDGE-.3;if(l>M){x*=M/l;z*=M/l}return{v,x,z,x0:f.body.P.haL?.[0]??f.x,y0:f.body.P.haL?.[1]??1.2,z0:f.body.P.haL?.[2]??f.z,yaw:srnd(0,6.28),ax:nz([srnd(-1,1),srnd(-.4,.4),srnd(-1,1)]),sp:srnd(11,17)}};f.dice={t:0,q:[mk(0),mk(1)]};Snd.play('flip',.45,1.3)}
const KAN=['','一','二','三','四','五','六'];
function luck(f,d){const[a,b]=d.q.map(q=>q.v),s=a+b,n=KAN[a]+'・'+KAN[b];if(a===b){f.lk={m:1.35,t:480,n:'ゾロ目',big:1};say(f,n+' ゾロ目');wipeTo(f,'#d9b64a',34);Snd.play('turn',.9);Snd.play('ring',.7,1.2)}else if(s>=8){f.lk={m:1.2,t:420,n:'勝ち'};say(f,n+' 勝ち');Snd.play('ring',.7)}else if(s<=5){f.lk=null;f.hp=Math.max(1,f.hp-7);f.flash=.5;say(f,n+' 負け');Snd.play('fall',.6)}else say(f,n+' 引き分け')}
function special(f){const i=f.in;i.pS=0;if(['mob','rifle','moi','pajen'].includes(f.sp))return;
 if(f.sp==='saya'){swap(f,0);return}
 if(f.sp==='fumi'){if(f.ex<.98){say(f,'潮が引いている');Snd.play('cloth',.3,1.3);return}f.ex=Math.max(0,f.ex-1);f.attack('FG');Snd.play('cloth',.35);return}
 if(f.sp==='satsuki'){if(f.ts)shut(f,0);else if(f.ex2<1.48){say(f,'眼が開かない');Snd.play('cloth',.3,1.3)}else eyes(f);return}
 if(f.sp==='kakuya'){if(f.ex<1){say(f,'糸が見えない');Snd.play('cloth',.3,1.3);return}f.set('osame');f.anim([[9,'osame','out'],[60,'osame']]);Snd.play('slide',.35,1.5);return}
 if(f.sp==='koto'){f.hand(f.man?0:1);f.set('sw',11);f.anim([[10,f.idle,'out']]);if(f.man){f.ex=Math.min(5,f.ex);Snd.play('cloth',.6,1.2);Snd.play('turn',.45,1.3)}else Snd.play('ring',.55,1.15);ripple(f.x,f.z,1);wipeTo(f,f.man?'#5470b4':'#93aede',12);say(f,f.man?'手動':'自動');return}
 if(f.sp==='gali'){if(f.dice&&f.dice.t<36)return;f.set('dice',26);f.anim([[7,'wDI','out'],[11,'sDI','out'],[17,'sDI'],[26,f.idle]]);return}
 if(f.sp==='kaien'){if(!f.cpu&&f.cmdWin>0&&f.md<2)return;
  if(!f.md){if(f.ex<.98){say(f,'まだ覚えていない');return}const u=fwd(f.yaw+110);f.jk=jacket(f.body,u);f.jk.t0=0;f.set('merge',18);f.mode(1);f.yt=Math.round(f.ex*120);f.ex=0;f.anim([[7,'merge','out'],[18,f.idle]]);wipeTo(f,f.field,24);G.slow=.4;G.slowT=20;Snd.play('cloth',1);Snd.play('v_you',1);say(f,'陽')}
  else if(f.md===1){if(f.after||f.st==='merge')return;const t=f.yt;if(Math.abs(t)<=9){f.after=1;f.attack('TK');G.slow=.35;G.slowT=16;Snd.play('v_ten',1);Snd.play('stomp',.8)}else if(t>0){f.hp=Math.max(1,f.hp-6-Math.min(12,t/40));f.flash=.6;f.set('daze',58);f.anim([[8,'gut','out'],[30,'daze'],[58,BAKED.R.stand8]]);f.mode(0);f.obo=0;G.shake=.05;Snd.play('heavy',.8);say(f,'早い')}else{f.set('daze',46);f.anim([[8,'gut','out'],[46,BAKED.R.stand8]]);f.mode(0);f.obo=0;Snd.play('fall',.6);say(f,'不発')}}
  else{const o=other(f),b=fwd(o.yaw+180);f.x=o.x+b[0]*.95;f.z=o.z+b[1]*.95;f.yaw+=wrap(bearing(f,o)-f.yaw);f.set('dash',15);f.anim([[4,'dashF','out'],[15,f.idle]]);Snd.play('cloth',.5,1.4);ripple(f.x,f.z,1)}return}
 if(f.sp==='celia'){if(f.drop){say(f,'演じられない');return}if(f.ex<1.6){say(f,'粉が足りない');Snd.play('cloth',.3,1.3);return}f.attack('ZS');return}
 if(f.sp==='mio'){if(f.ex>=1)f.attack(f.c.pst?'SP':'SH');else{f.set('reload',46);f.anim([[8,'rl1','out'],[17,'rl1'],[25,'rl2','out'],[34,'rl2'],[46,f.idle]]);say(f,'装填')}return}
 if(f.sp==='satera'){const o=other(f);if(f.ex<1){say(f,'息切れ');return}f.ex=Math.max(0,f.ex-1.5);f.exT=30;const d=distance(f,o),r=bearing(o,f),w=fwd(r+90),q=i.mx*w[0]+i.mz*w[1];f.sx=f.x;f.sz=f.z;f.sg=Math.abs(q)>.35?Math.sign(q):0;f.arc=f.sg?f.sg*105:d<1.7?(rand()<.5?1:-1)*150:0;f.attack('FX');chips([f.x,.03,f.z],7,'#8d7650',1.3,.018);Snd.play('cloth',.6,1.4);return}
 if(f.sp==='tsuki'){f.set('charge');f.anim([[9,'wTH'],[60,'wTH']])}
 else if(f.sp==='nagashi'){f.set('flow',38);f.anim([[4,'flow0','out'],[18,'flow0'],[38,f.idle]]);Snd.play('cloth',.35)}
 else if(f.sp==='abare'){f.note('S');const e=f.ex;f.attack('B',e);f.ex=0;if(e>=3)Snd.play('stomp',.6)}
 else if(f.sp==='tenka'){f.attack('J');f.js=rand()<.5?1:-1;const w=fwd(f.yaw+90),q=i.mx*w[0]+i.mz*w[1];if(Math.abs(q)>.35)f.js=q>0?-1:1}
 else if(f.sp==='sei'){f.set('sei',38);f.anim([[4,'sei0','out'],[18,'sei0'],[38,f.idle]]);Snd.play('cloth',.35)}
 else if(f.sp==='shin'&&f.ex>=2.98&&f.ex2>=2.98){f.set('merge',20);f.anim([[8,'merge','out'],[15,'merge'],[20,f.idle]]);f.mg=240+Math.round((f.ex+f.ex2)*22);f.ex=f.ex2=0;wipeTo(f,'#7d5f8f',46);G.slow=.4;G.slowT=20;Snd.play('turn',1);Snd.play('stomp',.7);say(f,'溶')}
 else{f.set('mu',34+Math.round(f.calm*3));f.anim([[4,'mu0','out'],[f.n-14,'mu0'],[f.n,f.idle]]);ripple(f.x,f.z,.7);Snd.play('tap',.4,.8)}}
/** スティックの向きへ進む。遠いときは走り、近いときは相手を見たまま歩く */
function walk(f,k){const i=f.in,m=Math.min(1,Math.hypot(i.mx,i.mz)),o=other(f),d=distance(f,o);if(m<.12){f.run+=(0-f.run)*.2;if(k===1)f.st='idle';return}
 const far=k===1&&m>.6&&d>2.7;if(f.psn>1.5){const a=(Math.sin(G.tf*.043)+.5*Math.sin(G.tf*.071+1))*Math.min(3.6,f.psn-1)*8*D,x=i.mx,z=i.mz;i.mx=x*Math.cos(a)-z*Math.sin(a);i.mz=x*Math.sin(a)+z*Math.cos(a)}f.run+=((far?1:0)-f.run)*.12;const v=(f.sp==='kaien'?mix(f.c.walk*[1.15,2,2.5][f.md],[.044,.075,.09][f.md],f.run):mix(f.c.walk*(f.mg?1.9:f.man?1.55:1.45)*(1-.05*Math.max(0,f.psn-1)),.058,f.run))*k*m,u=[i.mx/Math.hypot(i.mx,i.mz),i.mz/Math.hypot(i.mx,i.mz)];f.mvx=u[0]*v;f.mvz=u[1]*v;f.x+=f.mvx;f.z+=f.mvz;f.face=Math.atan2(u[1],u[0])/D;if(k===1)f.st='walk'}
function step(f){const o=other(f),i=f.in;f.f++;f.af++;for(const k of['pL','pH','pS','pD'])if(i[k]>0)i[k]--;if(f.kae>0)f.kae--;
 if(f.c.saya){const k=f.sheathed;if(k&&f.shk<1){f.shk=Math.min(1,f.shk+(f.st==='attack'&&f.mv.iai?.34:.12));if(f.shk===1&&G.mode!=='intro')Snd.play('tap',.55,1.7)}else if(!k)f.shk=Math.max(0,f.shk-.36)}
 if(f.sp==='fumi'&&G.mode==='fight'&&f.st!=='attack')f.ex=Math.min(5,f.ex+.0036);if(f.sp==='satsuki')satsukiTick(f);if(f.sp==='saya')sayaTick(f);if(f.sp==='kakuya')kakuyaTick(f);if(f.c.mob){if(f.drop&&(f.c.nk||f.sp==='moi'))f.drop=null;if(f.sp==='pajen')pajenTick(f);else if(f.sp==='moi'){if(f.st==='attack'&&f.mv.blink)blink(f);else f.hide=0}if(f.st==='attack'&&f.mv.burst&&[0,6,12].includes(f.f-f.mv.su))round(f)}

 if(f.drop){const p=f.drop;p.t++;if(p.t===26){Snd.play('tap',.9);ripple(p.x,p.z,1);chips([p.x,.03,p.z],5,'#8d7650',1,.016)}if(p.t>26&&p.t%48===0)ripple(p.x,p.z,1);if(p.t>540||p.t>26&&(f.free||f.st==='dash'||f.st==='guard')&&Math.hypot(f.x-p.x,f.z-p.z)<.6){f.drop=null;Snd.play('flip',.6,1.2);chips([f.x,1,f.z],4,'#f6efdc',1,.012)}}
 if(f.mg>0){f.mg--;if(f.mg===0)wipeTo(f,f.field,18)}
 if(f.sp==='shin'){if(f.exT>0)f.exT--;else f.ex=Math.max(0,f.ex-.005);if(G.mode==='fight'&&!f.mg){if(f.st==='idle')f.ex2=Math.min(5,f.ex2+.017);else if(f.st==='dash'&&f.f===2&&o.st==='attack'&&!o.hit&&distance(f,o)<2.4)f.ex2=Math.min(5,f.ex2+1.2)}}
 if(f.sp==='gali'){if(f.exT>0)f.exT--;else if(f.st!=='attack')f.ex=Math.min(5,f.ex+(f.free||f.st==='guard'?.026:.012));if(f.lk&&--f.lk.t<=0)f.lk=null;if(f.dice){const q=f.dice;q.t++;if(q.t===14||q.t===23||q.t===30)Snd.play('tap',.5,1.5+q.t*.01);if(q.t===36)luck(f,q);if(q.t>125)f.dice=null}}
 if(f.sp==='celia'){f.ex2=o.psn||0;if(!f.drop){f.ex=Math.min(5,f.ex+(f.st==='attack'?.004:.0125));if(G.mode==='fight'&&f.f%26===0&&Math.random()<.5)chips([f.x+rnd(-.4,.4),rnd(.4,1.3),f.z+rnd(-.4,.4)],1,'#b5281f',.35,.013)}}
 if(f.sp==='satera'){f.hide=f.st==='attack'&&f.mn==='FX'&&f.f>=6&&f.f<=12?1:0;if(f.exT>0)f.exT--;else if(f.st!=='attack')f.ex=Math.min(5,f.ex+(f.free?.024:.012));if(f.exh>0)f.exh--;else f.ex2=Math.max(0,f.ex2-.008)}
 if(f.sp==='koto'){if(f.st!=='attack')f.ex2=Math.min(5,f.ex2+.0068);if(f.st!=='autook')f.ex=Math.min(5,f.ex+(f.man?.011:f.free?.0045:.002))}
 if(f.sp==='abare'){if(f.exT>0)f.exT--;else f.ex=Math.max(0,f.ex-.02)}
 else if(f.sp==='mushin'){if(G.mode==='fight'){if(f.st==='idle')f.gain(.021);else if(f.st==='walk')f.ex=Math.max(0,f.ex-.004);else if(f.st==='attack'&&f.f===1&&f.mn!=='C')f.gain(-1.2);else if(f.st==='dash'&&f.f===1)f.gain(-.8)}
  const t=(o.st==='attack'&&o.f<=2||o.st==='charge'&&o.f<=2);if(t&&!f.cue&&distance(f,o)<3.4){for(let k=0;k<2;k++)ripple(f.x,f.z,1-k*.3);ripple(o.x,o.z,1);Snd.play('ring',.45,1.3);if(!f.cpu&&f.ex>=2){G.slow=.42;G.slowT=10+f.ex*2.4}}f.cue=t?1:0}
 if(!f.free){f.mvx=f.mvz=0;f.run*=.85}
 if(f.balT>0)f.balT--;else if(f.st!=='guard'&&f.st!=='block')f.bal=Math.max(0,f.bal-.55);
 f.x+=f.vx;f.z+=f.vz;f.vx*=.86;f.vz*=.86;if(Math.hypot(f.vx,f.vz)<.001)f.vx=f.vz=0;if(f.air>0||f.va>0){f.air+=f.va;f.va-=.0045;if(f.air<=0){f.air=0;f.va=0;if(f.st==='down'||f.st==='dead'){Snd.play('fall',.9);G.shake=Math.max(G.shake,.04);chips([f.x,.03,f.z],8,'#8d7650',1.1,.02)}}}
 const to=bearing(f,o),w=fwd(f.yaw);
 switch(f.st){
  case'attack':{const m=f.mv;if(f.f===Math.max(1,m.su-4))Snd.play(m.sfx,.7,rnd(.92,1.08));if(f.f<=m.su-(m.burst||m.gun&&m.ray?13:m.ray===2?12:3))f.turn(to,f.f<4?Math.max(14,m.trk):m.trk);if(f.md===2&&f.f===3&&!f.hit&&f.mn!=='TK'&&distance(f,o)<5){const A=bearing(o,f)+srnd(-110,110),e=fwd(A);f.x=o.x+e[0]*.98;f.z=o.z+e[1]*.98;f.yaw+=wrap(bearing(f,o)-f.yaw)}
   if(f.mn==='J'){if(f.f===11){Snd.play('slide',.8);ripple(f.x,f.z,1);G.slow=.55;G.slowT=9}if(f.f>=12&&f.f<=23){const g=distance(f,o);if(g<2.6){const A=bearing(o,f)+f.js*9.2,R=g+(1.0-g)*.16,e=fwd(A);f.x=o.x+e[0]*R;f.z=o.z+e[1]*R}f.turn(bearing(f,o),26)}}
   const[a,b,d]=m.go,D_=d*(m.charge?.5+f.charge*.9:1);if(f.f>a&&f.f<=b){if(distance(f,o)>NEAR+.12||off(f,o)>50||o.st==='down'){f.x+=w[0]*D_/(b-a);f.z+=w[1]*D_/(b-a)}}
   if(m.charge&&f.f===5)chips([f.x-w[0]*.3,.03,f.z-w[1]*.3],9,'#a9824c',1.1,.02,[-w[0]*1.2,-w[1]*1.2]);
   const rec=m.rec+(f.hit?0:f.c.whiff+(m.charge?14:0))+(f.tired?14:0)-(f.bl&&m.asai?6:0)+(f.stale&&f.sp==='abare'?16:0);
   if(f.mn==='FX'){const A=bearing(o,f);if(f.f===6){f.sa=A;f.sr=Math.min(distance(f,o),4.6);f.far=distance(f,o)>4.6}if(f.f>=6&&f.f<=12){const k=(f.f-5)/7,e=k*k*(3-2*k),ang=f.sa+f.arc*e,R=mix(f.sr,1.02,e),v=fwd(ang),ox=f.far?f.sx+(o.x-f.sx)*.0:o.x,oz=o.z;if(!f.far){f.x=ox+v[0]*R;f.z=oz+v[1]*R}else{const g=fwd(f.yaw);f.x+=g[0]*.42;f.z+=g[1]*.42}f.yaw+=wrap(bearing(f,o)-f.yaw)}if(f.f===7)Snd.play('sw3',.8,1.5);if(f.f===12){f.tr=[];ripple(f.x,f.z,.8);Snd.play('step',.5,1.2)}if(f.f<m.su)f.turn(bearing(f,o),30)}
   if(m.asai&&f.mn!=='FX'&&f.f===1){f.ex=Math.max(0,f.ex-.42);f.exT=24;f.bl=0}
   if(m.nh&&f.hit&&f.f>m.su+3&&f.f<m.su+m.ac+16&&i.pH){i.pH=0;f.attack(m.nh);break}
   if(m.asai&&f.hit&&f.f>m.su&&f.f<m.su+m.ac+9&&m.next&&(i.pL||i.hL)){i.pL=0;if(f.ex>=.42){f.attack(m.next);break}else if(!f.tl){f.tl=1;say(f,'息切れ')}}
   if(f.ex>1)f.tl=0;
   if(f.sp==='celia'&&!f.drop){if(m.dust&&f.f===m.su+1){const p=!G.online&&f.body.b1||[f.x+w[0],1,f.z+w[1]];fogAdd(f,mix(p[0],f.x+w[0]*1.05,.5),mix(p[2],f.z+w[1]*1.05,.5),.50,.34,210,[w[0]*.010,w[1]*.010])}
    if(m.cast&&f.f===m.su){f.ex-=1.6;fogAdd(f,f.x+w[0]*1.25,f.z+w[1]*1.25,1.02,.95,470,[w[0]*.050,w[1]*.050]);Snd.play('puff',.9);chips([f.x+w[0]*.9,1.3,f.z+w[1]*.9],16,'#b5281f',2,.014,[w[0]*3,w[1]*3])}
    if(m.slam&&f.f===m.su){const x=f.x+w[0]*.62,z=f.z+w[1]*.62;G.shake=Math.max(G.shake,.06);Snd.play('clash',.9,.8);Snd.play('stomp',.8);chips([x,.05,z],14,'#ffd27a',3.4,.016);let n=0;for(const q of G.fog)if(q.f===f&&q.lit<0&&Math.hypot(q.x-f.x,q.z-f.z)<4.6){q.lit=2+Math.round(Math.hypot(q.x-x,q.z-z)*4);n++}if(!n)say(f,'粉塵がない')}}
   if(m.hop){if(f.f===5)f.va=.047;if(f.f===m.su)Snd.play('land',.7)}
   if(m.gun){if(f.f===m.su)shoot(f,m.gun>1);if(f.f>m.su+8&&i.pD){dodge(f);break}}else if(f.sp==='mio'&&f.hit&&f.f>m.su+1&&f.f<m.su+m.ac+15&&i.pS&&f.ex>=1){i.pS=0;f.attack('GB');break}
   if(m.th){if(f.f===m.su)hurl(f,m.th);if(f.f>m.su+3&&f.f<m.su+m.rec&&m.nx&&i.pH&&f.ex2>=.98){i.pH=0;f.attack(m.nx);break}if(f.f>m.su+7&&i.pD){dodge(f);break}}
   if(f.mn==='KN'){if(f.f===4)f.va=.05;if(f.f===m.su+9)Snd.play('land',.6)}
   if(f.mn==='B'){if(f.f===5)f.va=.052;if(f.f===m.su){Snd.play('land',.9);G.shake=Math.max(G.shake,.05);chips([f.x+w[0]*.5,.03,f.z+w[1]*.5],10,'#8d7650',1.4,.02)}}
   if(f.f>=m.su&&f.f<m.su+m.ac&&!f.hit&&!f.miss){const can=o=>{if(['slip','down','dead','muok','seiok','merge'].includes(o.st)||o.st==='dash'&&o.f<(o.inv??10)||o.hide)return 0;const g=distance(f,o);return g<m.reach-(f.drop&&!m.kick&&!m.tail?.18:0)&&!(o.mn==='J'&&o.st==='attack'&&o.f>=12&&o.f<=23)&&off(f,o)<m.arc+(g<1?12:0)},p=G.fs[2];if(can(o))strike(f,o);else if(p&&f===G.fs[0]&&p.st!=='dead'&&can(p)){swapFoe();strike(f,p)}}
   if(f.st!=='attack')break;
   if(f.hit&&f.f>m.su+1&&f.f<m.su+m.ac+12){if(m.next&&!m.asai&&i.pL){i.pL=0;f.attack(m.next);break}if(!m.big&&i.pH&&f.mn!=='C'){i.pH=0;f.heavy();break}
    if(f.wild&&!m.big&&!f.stale){if(i.pL&&f.chain<(f.fast?4:2+Math.ceil(f.ex*.7))){i.pL=0;f.light();break}if(i.pS){special(f);break}}}
   if(f.f>=m.su+m.ac+rec)f.toIdle();else if(f.f===m.su+m.ac+Math.round(rec*.45))f.anim([[Math.round(rec*.55)+4,f.idle]]);break}
  case'charge':f.turn(to,f.f<8?10:2.6);if(f.f%9===0&&f.f>9)chips([f.x-w[0]*.2,.03,f.z-w[1]*.2],2,'#a9824c',.7,.014);if((!i.s&&f.f>7)||f.f>54)f.attack('T',clamp((f.f-8)/44,0,1));else if(i.pD&&f.f>6)dodge(f);break;
  case'osame':{f.turn(to,5);if(i.pD&&f.f>5){dodge(f);break}if(!i.s&&f.f>9){const c=clamp((f.f-9)/32,0,1);f.ex=Math.max(0,f.ex-1-c*.8);f.attack('KI',c);if(c>.95)petals([f.x,1,f.z],8,.8)}else if(f.f===42){ripple(f.x,f.z,1);Snd.play('ring',.35,1.9)}else if(f.f>105){say(f,'迷い');f.ex=Math.max(0,f.ex-1);f.set('sw',26);f.anim([[10,'dame','out'],[26,f.idle]])}break}
  case'slip':f.turn(to,14);if(f.f>4&&!f.c.mob&&(i.pL||i.pH)){const h=i.pH;i.pL=i.pH=0;f.attack(h?'XH':'XR');break}if(f.f>6&&i.pD){dodge(f);break}if(f.f>=f.n){if(i.g){f.set('guard');f.anim([[5,'guard','out']])}else f.toIdle()}break;
  case'guard':f.turn(to,7);if(i.pD)dodge(f);else if(!i.g&&f.f>5)f.toIdle();else if(i.pS&&f.sp!=='tsuki'&&f.sp!=='abare')f.st='idle';else walk(f,.42);break;
  case'reload':f.turn(to,6);if(f.f===10||f.f===26)Snd.play('load',.6,f.f===10?.9:1.15);if(f.f===30)f.ex=5;if(f.f>=f.n)f.toIdle();break;
  case'block':f.turn(to,7);if(f.sp==='fumi'&&i.pL&&f.f>2&&f.ex>=.48){i.pL=0;f.ex=Math.max(0,f.ex-.5);f.attack('FR');say(f,'返す');break}if(f.sp==='mio'&&i.pS&&f.ex>=1&&f.f>3){i.pS=0;f.attack('GB');break}if(f.f>=f.n){if(i.g){f.set('guard');f.gp=0;f.anim([[6,'guard']])}else f.toIdle()}break;
  case'dash':if(f.f>7)f.turn(to,12);if(f.f>12&&(i.pL||i.pH)){const h=i.pH;i.pL=i.pH=0;h?f.sp==='celia'?f.attack('ZL'):f.sp==='mio'?f.attack('QK'):f.sp==='gali'?f.attack('KN'):f.heavy():f.light();break}if(f.f>=f.n)f.toIdle();break;
  case'dice':f.turn(to,6);if(f.f===9)toss(f);if(f.f>=f.n)f.toIdle();break;
  case'sw':f.turn(to,9);if(f.f>=f.n)f.toIdle();break;
  case'autook':f.turn(to,16);if(f.f>=f.n)f.toIdle();break;
  case'manok':f.turn(to,24);if(f.f>=f.n)f.attack('KC');break;
  case'flowok':f.turn(to,11);if(f.f>=f.n)f.toIdle();break;
  case'chi':f.turn(to,7);if(f.drop){f.toIdle();break}if(i.pS){special(f);break}if(i.pH){i.pH=0;f.heavy();break}if(i.pL){i.pL=0;f.light();break}if(i.pD)dodge(f);else if(!i.g&&f.f>5)f.toIdle();else walk(f,.5);break;
  case'sute':f.turn(to,8);if(i.pS){special(f);break}if(i.pH){i.pH=0;f.heavy();break}if(i.pL){i.pL=0;f.light();break}if(i.pD)dodge(f);else if(!i.g&&f.f>5)f.toIdle();else walk(f,.8);break;
  case'mu':f.turn(to,3);if(f.f>=f.n)f.toIdle();break;
  case'muok':f.turn(to,24);if(f.f>=f.n){const e=f.charge;f.attack('C',e);if(f.sp==='mushin')f.ex=0}break;
  case'seiok':f.turn(to,12);if(f.f>=f.n)f.toIdle();break;
  case'sei':f.turn(to,5);if(f.f>=f.n)f.toIdle();break;
  case'merge':f.turn(to,8);if(f.f>=f.n)f.toIdle();break;
  case'flow':f.turn(to,5);if(f.f>=f.n)f.toIdle();break;
  case'pass':if(f.f>30)f.turn(to,7);if(f.f>=f.n)f.toIdle();break;
  case'hurt':case'daze':case'down':if(f.f>=f.n){f.kneel=0;f.toIdle()}break;case'win':case'dead':break;
  default:{act(f);if(f.free)f.turn(f.run>.45&&f.st==='walk'?f.face:to,f.run>.45?9:11)}}
}
function tick(){if(G.stop>0){G.stop--;return}G.tf++;const[a,b]=G.fs;
 if(G.mode==='fight'){if(!G.online){steer(G.fs[G.local]);for(const f of G.fs)if(f.cpu)think(f)}}else for(const f of G.fs)Object.assign(f.in,{mx:0,mz:0,g:0,pL:0,pH:0,pS:0,pD:0});
 for(const f of G.fs)step(f);if(G.hz.length)hzTick();for(const f of G.fs){const v=f.rate;if(v&&G.stop<=0){f.fr+=v;if(f.fr>=1){f.fr-=1;step(f)}}}flyKnives();fogTick();if(G.mode==='fight')for(const f of G.fs)if(f.sp==='kaien'&&G.mode==='fight')kaienTick(f); // 激情のぶん速く動く
 // 重なりと場の端
 let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);const passing=a.st==='pass'&&a.f<20||b.st==='pass'&&b.f<20,fl=f=>f.st==='down'||f.st==='dead',mn=passing?.42:NEAR;if(d<1e-4){dx=1;dz=0;d=1e-4}
 if(!fl(a)&&!fl(b)&&d<mn){const q=(mn-d)/2;a.x-=dx/d*q;a.z-=dz/d*q;b.x+=dx/d*q;b.z+=dz/d*q}
 if(G.fs[2]&&!fl(G.fs[2]))for(const p of[a,b]){const c=G.fs[2],x=c.x-p.x,z=c.z-p.z,l=Math.hypot(x,z)+1e-4;if(!fl(p)&&l<NEAR){const q=(NEAR-l)/2/l;p.x-=x*q;p.z-=z*q;c.x+=x*q;c.z+=z*q}}
 for(const f of G.fs){const r=Math.hypot(f.x,f.z),R=EDGE-.35;if(r>R){f.x*=R/r;f.z*=R/r}}
 if(G.kumi)kumiTick();if(G.mode==='fight'){if(G.kumi);else if(lvl()){G.time-=1/60;if(G.time<=0){G.time=0;G.mode='ko';G.tf=0;const w=a.hp===b.hp?null:a.hp>b.hp?a:b;G.last=w;G.timeup=true;Snd.play('v_time');for(const f of G.fs)f.toIdle()}}else for(const f of G.fs)if(f.st!=='hurt'&&f.hp<100)f.hp=Math.min(100,f.hp+.25)}
 if(G.mode==='intro'){if(G.tf===40&&G.kumi){Snd.play(G.kc?'v_kyo':'v_kumi');banner(G.kc?'教導親衛隊':'10人組み手',72)}else if(G.tf===40){Snd.play(['v_r1','v_r2','v_r3'][G.round-1]);banner(['一本目','二本目','最後の一本'][G.round-1],70)}if(G.tf===125){Snd.play('v_start');banner('始め',40);G.mode='fight';G.tf=0}}
 if(G.mode==='ko'){const w=G.last;if(G.tf===30){if(G.erased)banner('すべて、消えた',110);else{Snd.play('v_ko',1);banner(G.timeup?(w?'時間切れ':'引き分け'):'勝負あり',95)}}if(G.tf===62&&w&&w.st!=='win'&&(!G.kumi||w.hp>0)){w.set('win');w.anim([[34,w.c.win]])}if(G.tf===150)endRound()}}
function endRound(){if(G.kumi){if(!G.watch&&G.last!==G.fs[0]){fell();return}G.mode='result';result();return}const w=G.last;if(w)G.win[w===G.fs[0]?0:1]++;G.timeup=false;pips();if(G.win[0]>1||G.win[1]>1||(G.round>=3)){G.mode='result';result()}else{G.round++;startRound()}}
function startRound(){G.mode='intro';guardReset();for(const f of G.fs){f.reset();f.body=new Body(f.x,f.yaw,f.idle,f.c.wp,f.z);hook(f);f.cloth.forEach(c=>c.ready=false);f.tr=[]}G.time=60;G.tf=0;G.slow=1;G.slowT=0;G.wipe=null;G.bits=[];G.thr=[];G.shots=[];G.fog=[];G.fx=[];G.cam=null;G.look.y=G.look.p=0;Snd.duck(.34,.6)}

// ===== 自分の移動入力。画面の奥 = スティックの上 =====
function steer(f){if(f.cpu)return;const k=G.key;let x=G.stick[0]+(k.r?1:0)-(k.l?1:0),y=G.stick[1]+(k.u?1:0)-(k.d?1:0);command(f,x,y);if(f.sp==='kaien'&&f.st==='merge')f.in.pH=0;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}if(m<.12){f.in.mx=f.in.mz=0;return}
 const o=other(f),to=bearing(f,o),cy=G.cam?G.cam.yaw:to,near=(G.look.on||Math.abs(G.look.y)>8)?0:clamp((4-distance(f,o))/1.4,0,1);const e=cy+wrap(to-cy)*near,u=fwd(e),r=fwd(e+90);f.in.mx=u[0]*y+r[0]*x;f.in.mz=u[1]*y+r[1]*x}

// ===== CPU =====
/* 構えごとの得手不得手をならす、CPUの腕前の補正（初級・中級・上級・達人） */
const CPU={k1:[.5,.5,.55,.6],k2:[.55,.55,.6,.65],k3:[.6,.6,.65,.7],k4:[.65,.65,.7,.75],k5:[.75,.85,.95,1],k6:[.8,.8,.85,.9],k7:[.8,.8,.85,.9],k8:[.85,.85,.9,.95],k9:[.7,.85,.95,1],k10:[.5,.9,1,1.05],fumi:[0.98,0.96,1.05,1.00],satsuki:[1.06,0.94,1.03,1.00],saya:[1.00,1.00,1.02,0.98],kakuya:[0.94,0.92,1.04,1.22],parajei:[0.93,0.97,1.03,1.13],kinabei:[1.16,1.13,1.03,0.68],akau:[0.78,0.92,0.89,1.60],rai:[1.05,1.09,1.06,0.80],jo:[0.96,0.92,1.02,1.16],kai:[1.19,1.10,1.04,0.69],shin:[1.06,1.01,1.05,0.85],kaien:[1.53,1.11,0.81,0.74],ganari:[0.82,0.87,0.99,1.57],koto:[1.09,0.88,0.97,1.06],satera:[0.89,1.01,1.05,0.98],mio:[0.93,0.92,0.99,1.23],celia:[0.84,1.08,1.09,0.87]};
function skill(id,V){const L=LV[V],k=V?CPU[id]?.[V-1]??1:1;if(k===1)return L;const m=Math.min,q=Math.sqrt(k);return{...L,re:L.re/q,gd:m(.92,L.gd*q),sp:m(.8,L.sp*k),ag:m(1,L.ag*k),cb:m(.5,L.cb*k),iq:m(1,L.iq*q)}}
function think(f){const o=other(f),i=f.in,V=f.lv??lvl(),L=skill(f.id,V),ai=f.ai||(f.ai={w:30,g:0,mv:0,sd:0,s:0,seen:0}),rx=f.c.saya&&!f.drop?.24:f.c.rx||0,d=distance(f,o)-rx,b=fwd(bearing(f,o)),go=(v,s=0)=>{i.mx=b[0]*v-b[1]*s;i.mz=b[1]*v+b[0]*s};i.mx=i.mz=0;
 if(L.name==='稽古'&&!f.c.brain){i.g=0;if(--ai.w<=0&&f.free){if(d>1.3)go(1);else{i.pH=8;ai.w=130}}return}
 if(f.c.brain&&f.c.brain(f))return;ai.g=Math.max(0,ai.g-1);if(ai.s>0){ai.s--;i.s=1}else i.s=0;if(!f.side&&(G.hz.length||G.fs[1].c.rf||G.fs[1].c.noise||G.fs[2])&&danger(f,L))return;
 if(f.drop&&f.drop.t>20&&f.free&&!o.open){const p=f.drop,l=Math.hypot(p.x-f.x,p.z-f.z)+1e-6;i.g=0;i.mx=(p.x-f.x)/l;i.mz=(p.z-f.z)/l;if(d<1.5&&Math.random()<L.ag*.03)i.pD=3;return}
 if(f.sp==='shin'&&f.free&&f.ex>=3&&f.ex2>=3&&Math.random()<L.ag*.2){i.pS=4;return}
 if(f.sp==='gali'){if(f.st==='dash'&&ai.kn){if(f.f>=8){ai.kn=0;i.pH=9}return}if(f.free&&f.ex<1.1&&!o.open&&d<3.2){if(d<1.9){if(ai.g<=0)ai.g=24;if(Math.random()<.04){go(-1,Math.random()<.5?1:-1);i.pD=3;return}}else{go(-.3,.7);return}}}
 {const q=G.thr.find(q=>q.own!==f&&q.st==='fly'&&q.u&&!q.miss&&Math.hypot(q.x-f.x,q.z-f.z)<2.6);if(q&&(f.free||f.st==='guard')){if(ai.q!==q){ai.q=q;ai.qr=Math.random()/L.gd}if(ai.qr<.95&&q.t*TV>(1-L.ag)*2){if(ai.qr<.28&&['nagashi','mushin','sei'].includes(f.sp)){i.pS=3;ai.qr=9;return}if(ai.qr<.5&&f.free){go(.3,Math.random()<.5?1:-1);i.pD=3;ai.qr=9;return}ai.g=Math.max(ai.g,10)}}}
 if(f.sp!=='celia'&&o.sp==='celia'&&G.fog.length&&(f.free||f.st==='guard')){let q=null,b_=9;for(const e of G.fog){const g=Math.hypot(e.x-f.x,e.z-f.z)-e.r;if(g<b_){b_=g;q=e}}const out=()=>{const l=Math.hypot(f.x-q.x,f.z-q.z)+1e-6;i.mx=(f.x-q.x)/l;i.mz=(f.z-q.z)/l};if(b_<.4&&o.st==='attack'&&o.mn==='ZB'&&o.f>9&&o.f<o.mv.su){if(ai.zb!==o.f-o.f%99){ai.zb=0;if(Math.random()<L.gd*.16){out();i.pD=3;return}if(Math.random()<L.gd*.08)ai.g=22}}if(b_<0&&f.free&&!o.open){if(ai.fq!==q){ai.fq=q;ai.fr=Math.random()}if(ai.fr<.25+L.ag*.6){out();i.g=0;return}}}
 if(f.sp==='celia'){if(f.st==='dash'&&ai.kn){if(f.f>=8){ai.kn=0;i.pH=9}return}const n=G.fog.filter(q=>q.f===f&&q.d>.3&&Math.hypot(q.x-o.x,q.z-o.z)<q.r+.45).length;
  if(f.free&&!f.drop&&o.st!=='down'){if(n&&Math.random()<L.ag*(.018+.02*n)*(o.open?3:1)){i.pH=5;return}if(d>1.2&&d<3.6&&f.ex>=1.6&&n<2&&Math.random()<.008+.022*L.ag){i.pS=4;return}if(d>1.7&&d<3.1&&o.free&&Math.random()<L.ag*.012*(1-.7*L.iq)){go(1);i.pD=3;ai.kn=1;return}}}
 if(f.sp==='mio'){if(f.st==='dash'&&ai.kn){if(f.f>=8){ai.kn=0;i.pH=9}return}
  if(f.st==='attack'&&!f.mv.gun&&f.hit&&f.ex>=1&&(f.mn==='Q3'||f.mn==='QK'?Math.random()<L.ag*.05:Math.random()<L.ag*.012)){i.pS=5;return}
  if(f.st==='block'&&f.ex>=1&&Math.random()<.02+L.sp*.05){i.pS=4;return}
  if(f.free&&o.st!=='down'){if(f.ex<1&&d>2.3&&Math.random()<L.ag*.08){i.pS=4;return}if(f.ex>=1&&d>1.7&&d<5&&!o.drop&&(o.open&&!o.kneel||o.st==='attack'&&o.f>=o.mv.su+o.mv.ac-3)&&Math.random()<L.ag*.05){i.pS=4;return}if(f.ex>=1&&d>2.2&&o.free&&Math.random()<.003+.008*L.ag){i.pS=4;return}if(d<1.6&&(o.st==='guard'||o.st==='block')&&Math.random()<L.ag*.05){i.pH=5;return}if(d>1.6&&d<2.8&&o.free&&Math.random()<L.ag*.012*(1-.7*L.iq)){go(1);i.pD=3;ai.kn=1;return}}}
 if(f.sp==='satera'){i.hL=0;if(f.st==='attack'){if(f.hit){if(f.mv.asai&&f.ex>.42&&(o.st!=='guard'&&o.st!=='block'||f.ex>3.4)&&Math.random()<Math.min(.6,.02+L.cb*2.4))i.pL=4;if(f.mv.nh&&Math.random()<L.ag*.3)i.pH=5}return}
  if(o.kneel&&f.free){if(d<1.35){i.pH=5}else go(1);return}
  if(f.free&&o.sp==='nagashi'&&d<1.7&&!o.open&&Math.random()<L.ag*L.ag*.05){i.pD=3;go(-.3,Math.random()<.5?1:-1);return}if(f.free&&!o.open&&o.st!=='down'){if((o.st==='guard'||o.st==='block')&&d<1.5&&Math.random()<L.ag*.09){if(Math.random()<.5&&f.ex>2){go(0,Math.random()<.5?1:-1);i.pS=4}else i.pH=5;return}if(o.st==='attack'&&o.f>=o.mv.su+o.mv.ac-2&&d<3.8&&f.ex>=1.5&&Math.random()<L.ag*.22){i.pS=4;return}if(d>1.6&&d<4.4&&f.ex>3.4&&Math.random()<.004+.022*L.ag*L.ag){if(Math.random()<.30+.4*L.ag)go(0,Math.random()<.5?1:-1);i.pS=4;return}if(f.ex<1.3&&d<2.4){if(d<1.5&&Math.random()<.02+L.ag*.02){i.pH=5;return}if(Math.random()<.03){go(-1,Math.random()<.5?1:-1);i.pD=3;return}go(-.8,.5);if(ai.g>0)i.g=1;return}}}
 if(f.sp==='koto'){if(f.st==='attack'&&f.mv.th){if(f.f>f.mv.su&&f.ex2>=.98&&Math.random()<L.ag*.14)i.pH=4;return}
  if(f.free&&!o.open){if(!f.man&&f.ex<2&&Math.random()<L.ag*.10){i.pS=4;return}if(f.man&&f.ex>4.4&&Math.random()<L.ag*.04){i.pS=4;return}if(!f.man&&(o.sp==='mushin'||o.mg>0)&&Math.random()<L.ag*.05){i.pS=4;return}if(d>1.9&&f.ex2>=1&&o.st!=='down'&&Math.random()<.010+.022*L.ag*(f.ex2/5)){i.pH=5;return}}}
 if(f.sp==='kaien'){if(f.md<2&&f.hp<34&&!ai.gk&&f.st!=='down'&&f.st!=='dead'&&f.st!=='hurt'){ai.gk=1;if(Math.random()<[0,0,.2,.35,.5][V]){kyoku(f);return}}
  if(!f.md&&f.free){ai.want=ai.want||rnd(2.2,4.6);if(f.ex>=ai.want){i.pS=4;ai.want=0;ai.tkd=0;ai.tk=rnd(-1,1)*[0,26,16,11,8][V];return}}
  if(f.md===1&&!ai.tkd&&!f.after&&f.yt<=ai.tk){ai.tkd=1;if(d<4&&Math.random()<[0,.12,.4,.7,.85][V])i.pS=2;return}
  if(f.md===2&&f.free&&Math.random()<.06){i.pL=5;return}}
 if(o.st==='osame'&&(f.free||f.st==='guard')&&d<2.7&&f.sp!=='kakuya'){ // 納めて待つ相手：近ければ先に斬り、遠ければ横へ外す
  if(ai.oq!==o.ex){ai.oq=o.ex;ai.or=Math.random()}i.g=0;ai.g=0;if(d<1.45&&f.free&&Math.random()<.02+L.ag*.10){i.pL=4;return}if(o.f>14&&Math.random()<L.gd*.035){go(ai.or<.5?.35:-.5,ai.or<.5?1:-1);i.pD=3;return}if(ai.or<.45)go(1);else go(-.7,ai.or<.7?.7:-.7);return}
 if(f.sp==='saya'){if(f.st==='slip'){if(f.f>4&&Math.random()<.10+L.ag*.3)Math.random()<.22?i.pH=4:i.pL=4;return}
  if(!f.ts){if((f.st==='block'||f.st==='hurt')&&f.f>3&&f.ex>=3&&Math.random()<L.sp*(f.st==='hurt'?.085:.03)){i.pS=3;return}
   if(f.free&&f.ex>=2.4&&f.ex2<2.4&&d>1.15&&!(o.st==='attack'&&d<1.8)&&Math.random()<.006+.035*L.ag){i.pS=3;return}
   if(f.free&&!o.open&&f.ex<2.4&&d>1.3&&d<2.7&&o.free&&Math.random()<L.iq*.6){ai.g=Math.max(ai.g-1,0);if(d<1.7)go(-.5,ai.sd||.4);return}}
  else if(f.free&&(f.ex2>4.35||f.ex<.6&&f.ex2>2.6)&&!(o.st==='attack'&&d<1.7)&&Math.random()<.01+L.iq*.10){i.pS=3;return}}
 if(f.c.thr&&f.free&&f.ex2>=1&&d>1.9&&d<4.6&&!o.open&&o.st!=='down'&&Math.random()<.006+.014*L.ag){i.pH=5;return}
 if(f.sp==='fumi'){if(f.st==='block'&&f.f>2&&f.ex>=.5&&Math.random()<.02+L.sp*.22){i.pL=4;return}if(f.free&&f.ex>=2&&o.st!=='down'&&!o.open&&d>1.15&&d<2.0&&Math.random()<(.003+.012*L.ag)*(1-.6*L.iq)){i.pS=4;return}}
 if(f.sp==='satsuki'){if(!f.ts){if(f.free&&f.ex2>=ai.ey&&d>1.1&&!(o.st==='attack'&&d<1.8)&&Math.random()<.01+.05*L.ag){i.pS=4;ai.ey=rnd(2.2,4.4);return}ai.ey=ai.ey||rnd(2,3.4);if(f.free&&!o.open&&f.ex<1.1&&d<2.6){if(d<1.3&&Math.random()<.03){go(-1,Math.random()<.5?1:-1);i.pD=3;return}if(d<1.3)ai.g=Math.max(ai.g,8);else{go(-.6,.5);return}}}
  else{if(f.st==='attack'){if(f.mv.nh&&f.hit&&Math.random()<L.ag*.2)i.pH=5}else if(f.free){if(f.ex2<.5&&d>1.1&&!(o.st==='attack'&&d<1.6)&&Math.random()<.01+L.iq*.12){i.pS=3;return}if(d>1.15&&d<2.35&&o.st!=='down'&&Math.random()<L.ag*(o.open||o.st==='attack'&&o.f>o.mv.su+o.mv.ac?.10:.022)){i.pH=4;return}}}}
 if(f.sp==='kakuya'){if(f.st==='osame'){i.s=1;ai.g=0;const at=o.st==='attack'&&!o.hit&&o.f>=L.re*.35&&o.f<o.mv.su+o.mv.ac+10,md=o.sp==='mushin'&&o.st==='mu';if(d<1.98&&!md&&f.f>9&&(at||o.open||o.st==='dash'&&o.f>8||f.f>ai.rl&&o.st!=='dash'))i.s=0;else if(f.f>92||d<1.0&&o.free&&f.f>16&&Math.random()<L.ag*.05){go(-1,ai.sg||1);i.pD=3}return}
  if(f.free&&f.ex>=1.3&&o.st!=='down'&&!(o.st==='attack'&&d<1.6)){if(d<2.0&&o.st==='attack'&&o.mv.big&&!o.mv.gun&&o.f>=L.re*.4&&o.mv.su-o.f>=17&&Math.random()<L.sp*.25){i.pS=4;i.g=0;ai.g=0;ai.rl=9;return}if(d>1.35&&d<2.05&&(o.st==='attack'&&o.f>=o.mv.su+o.mv.ac||o.open)&&Math.random()<L.ag*.12){i.pS=4;ai.rl=9;return}if(d>1.25&&d<2.9&&Math.random()<(.004+.020*L.ag*(1-.75*L.iq))*(ai.m?.gr>.35?2.6:1)*(f.ex>3?1.4:1)){i.pS=4;ai.rl=rnd(16,62)+L.iq*L.iq*34;return}}}
 // 読み：同じ手が続くほど、見切られやすくなる
 const M=ai.m||(ai.m={n:0,last:'',gr:0,k:''}),ok=o.st==='attack'?o.mn:o.st==='charge'?'T':o.st==='osame'?'KI':'';M.gr+=((o.st==='guard'||o.st==='block'?1:0)-M.gr)*.012;if(ok&&!M.k){M.n=ok===M.last?M.n+1:1;M.last=ok;if(d<2.4)M.hot=(M.hot||0)+1}else if(o.mv?.asai&&o.st==='attack'&&o.f<2)M.hot=(M.hot||0)+.3;M.hot=(M.hot||0)*.9945;const dk=o.st==='dash';if(dk&&!M.d&&d<3)M.ds=(M.ds||0)+1;M.d=dk;M.ds=(M.ds||0)*.996;M.k=ok;const mash=clamp((M.hot-1.9)*.45,0,1)*(.3+.7*L.iq),lt_=MOVES[f.wild?'A1':f.man?'M1':f.c.L],lt0=rx?{...lt_,reach:lt_.reach-rx}:lt_,hard=o.sp==='celia'&&!o.drop;const rd=M.n>=3?L.iq*Math.min(.24,.08*(M.n-2)):0; // 攻め続ける相手（mash）には、先に守りを置く
 if(mash>0&&f.free&&d<1.9&&!o.open&&!(o.st==='attack'&&o.f>o.mv.su+o.mv.ac)&&Math.random()<mash*.10*L.gd&&!(f.sp==='koto'&&!f.man))ai.g=Math.max(ai.g,20);
 if(dk&&d<2.7&&(f.free||f.st==='guard')&&o.f>2){if(ai.dq!==o.dt){ai.dq=o.dt;ai.dr=Math.random()-Math.min(.35,M.ds*.09)*L.iq}if(ai.dr<L.iq*.45&&!hard&&f.free&&d<lt0.reach+.45){if(o.f>=Math.max(3,(o.inv??10)+3-lt0.su)){i.g=0;ai.g=0;ai.dr=9;i.pL=4}return}if(ai.dr<L.gd)ai.g=Math.max(ai.g,14)}
 const raw=1-.7*L.iq;const threat=((o.st==='attack'&&!o.hit&&o.f<o.mv.su+o.mv.ac)||o.st==='charge')&&off(o,f)<80,R=Math.random;
 if(threat){if(ai.seen===0){ai.roll=R()-rd;ai.roll2=R();ai.sg=R()<.5?1:-1}ai.seen++}else ai.seen=0;
 if(f.st==='block'&&o.st==='attack'&&R()<L.gd)ai.g=Math.max(ai.g,6); // 連撃は守りきる
 if(threat&&ai.seen>=L.re*(o.st==='charge'?.8:.55)*(rd>.1?.8:1)&&(f.free||f.st==='guard')&&d<3.2){
  if(o.sp==='mushin'&&ai.seen<2&&R()<.4)ai.roll=.95; // 気配が薄い
  const at=o.st==='attack',su=at?o.mv.su-o.f:99,heavy=!at||o.mv.big;
  if(at&&heavy&&!hard&&!o.mv.mune&&!lt0.asai&&f.free&&su>=lt0.su+1&&d<lt0.reach-.04&&!(o.mn==='J'&&o.f+lt0.su>11)&&ai.roll2<L.iq*.72+rd){i.g=0;ai.g=0;i.pL=4;return} // 大技は出鼻をくじく
  if(f.sp==='koto'&&at){if(!f.man&&f.ex>=(o.mv.big?3:2)&&o.sp!=='mushin'&&!(o.mg>0)&&!o.mv.pierce&&ai.roll<.45+L.sp){i.g=0;ai.g=0;return}if(f.man&&ai.roll2<L.sp*.42+rd&&!o.mv.pierce&&f.free){if(su<=7){ai.g=13;i.g=1;ai.roll2=2}return}}
  if(at&&(o.mv.pierce||o.mv.bait)&&ai.roll<L.gd*.8+rd){if(su<8){go(-1,ai.sg*.5);i.pD=3;ai.roll=2}return} // 守りの効かない技は、かわす
  if((['nagashi','mushin','sei','shin'].includes(f.sp)||f.sp==='fumi'&&f.ex>=1&&!o.mv?.kick&&d<1.5)&&!(f.sp==='nagashi'&&o.mv?.kick&&R()<L.gd)&&!(o.mv&&(o.mv.gun||o.mv.bait||o.mv.th||o.mv.cast))&&ai.roll2<(L.sp+rd)*(f.sp==='mushin'?.9:f.sp==='sei'?.62:f.sp==='shin'?.68:1)&&at){if(su<=9){i.pS=4;i.g=0;return}}
  const line=!at||o.mv.arc<30;
  if(heavy&&f.bal>52&&ai.roll<L.gd&&ai.roll2<L.iq){if(!at?ai.seen>30:su<8){go(-.6,ai.sg);i.pD=3;ai.roll=2}return} // 崩されそうなら、守らずに避ける
  if(line&&ai.roll2>1-L.gd*.55){if(at||ai.seen>38){go(.15,ai.sg);i.pD=3;ai.roll2=0;return}}
  else if(ai.roll<L.gd*(f.sp==='kaien'&&!f.md?1.3:f.md===2?.3:1))ai.g=!at?20:16;else if(ai.roll<L.gd+.12&&d<1.5){go(-1,ai.sg*.6);i.pD=3;ai.roll=2;return}}
 const gd=o.st==='guard'||o.st==='block',HV={gali:'KH',koto:0,satera:'BT',mio:'QH',celia:'ZB',mob:f.c.H==='TH1'?'W6':f.c.H,saya:f.ts?'XH':'YH',kakuya:'KKH',fumi:'FH',satsuki:f.ts?'VH':'UH'}[f.sp]??(f.sp==='kaien'&&!f.md?'EH':'H'),fogOn=f.sp==='celia'&&fogNear(f,o),canH=HV&&(f.sp!=='celia'||fogOn);
 const left=o.st==='attack'?o.mv.su+o.mv.ac+o.mv.rec+(o.hit?0:o.c.whiff)-o.f:o.n-o.f,late=o.st==='attack'&&o.f>o.mv.su+o.mv.ac;
 if(late&&ai.g>0&&R()<L.iq)ai.g=0; // 振り終わりを見たら、守りを解いて返す
 i.g=ai.g>0?1:0;if(f.wild&&f.st==='attack'&&f.hit&&!f.mv.big){if(R()<L.cb*1.25){if(f.sp==='abare'&&!f.mg&&(f.rep>=3||f.ex>=4))R()<.6?i.pS=6:i.pH=6;else i.pL=6}return}
 if(f.st==='sute'&&R()<L.ag*.12){i.pL=5;return}
 if(f.st==='dash'&&f.f>10&&!ai.kn&&(late||o.open)&&d<1.8&&R()<L.cb){left>24&&canH&&f.sp!=='mio'&&f.sp!=='gali'&&f.sp!=='celia'?i.pH=5:i.pL=5;return} // かわして返す
 if(i.g||!f.free){if(f.st==='attack'&&f.hit&&f.mv.next&&!f.mv.asai){if(gd&&o.bal>58&&canH&&R()<L.iq*.12)i.pH=6;else if(R()<L.cb*(gd?1-.45*L.iq:1))i.pL=6}return}
 const open=o.open||o.st==='flow'&&o.f>19||o.st==='mu'&&o.f>16+o.calm*3||o.st==='sei'&&o.f>18||late||off(o,f)>110;
 if((o.st==='mu'||o.st==='flow'||o.st==='sei')&&!open&&ai.roll3>.4*(1-L.iq*.6)){ai.w=8;return}if(o.free)ai.roll3=R();
 if(open&&R()<L.ag){ // 隙の長さに合った技で返す
  const lt=lt_,hs=canH?MOVES[HV].su+(HV==='ZB'?-2:2):99;
  if(d>1.42){if(f.sp==='koto'&&f.ex2>=1&&d>1.7&&R()<.10){i.pH=5;return}if(f.sp==='tsuki'&&d<3&&left>32&&R()<L.iq*.2){i.pS=5;ai.s=5;return}if(f.sp==='abare'&&f.ex>=1.5&&d<3&&left>18&&R()<L.iq*.2){i.pS=5;return}
   if(fogOn&&left>16&&R()<.3){i.pH=5;return}if(d>1.6&&d<2.7&&left>24&&['gali','mio','celia'].includes(f.sp)&&!f.drop&&(f.sp!=='gali'||f.ex>2)&&R()<L.iq*.22){go(1);i.pD=3;ai.kn=1;return}go(1);if(d>1.7&&left>14&&R()<.06+.14*L.iq)i.pD=3}
  else if(f.kae>0||left>=hs&&!(f.sp==='gali'&&!f.drop&&R()<L.iq)&&R()<.4+.6*L.iq)canH?i.pH=5:i.pL=5;else if(left>=lt.su-3||R()<.4)i.pL=5;return}
 // 近づいてはいけない相手からは離れる
 if((o.mg>30||o.md===2||o.lk?.big)&&d<2.6&&R()<L.iq*.05){ai.mv=-1;ai.sd=R()<.5?1:-1;ai.w=18;if(R()<.5)ai.g=16}
 if(o.mv?.asai&&o.st==='attack'&&canH&&!MOVES[HV].asai&&d<1.4&&R()<L.iq*.07){i.pH=4;return}
 if(o.st==='chi'&&d<2.4&&R()<L.iq){if(canH&&d<1.35&&R()<.05){i.pH=5;return}if(f.sp==='mio'&&f.ex>=1&&R()<.05){i.pS=4;return}go(d<1.7?-.6:0,ai.sg||1);return}
 const wary=o.sp==='koto'&&!o.man&&!o.drop&&o.ex>=2&&f.sp!=='mushin'&&!(f.mg>0);
 if(--ai.w<=0){const r=R();ai.w=Math.round(rnd(12,38)*(1.5-L.ag*.6));ai.sd=R()<.55?rnd(.4,1)*(R()<.5?-1:1):0;
  if(d>3)ai.mv=1;else if(d>1.4){ai.mv=r<.60+L.ag*.2?1:r<.93?0:-1;if(f.sp==='tsuki'&&d>1.6&&r<(.10+.14*L.ag)*raw){i.pS=5;ai.s=Math.round(rnd(12,46))}else if(f.sp==='abare'&&d>1.7&&r<(.16+.20*L.ag)*(f.ex<2.5?raw:1))i.pS=5;else if(f.sp==='gali'&&d>1.9&&!f.lk&&!f.dice&&f.hp>12&&r<.30){i.pS=5;return}else if(f.sp==='gali'&&d>1.6&&d<3&&f.ex>2.4&&r>.30&&r<.30+.22*L.ag*raw){go(1);i.pD=3;ai.kn=1;return}else if(f.sp==='tenka'&&d<2.7&&r<(.13+.20*L.ag)*(1-.35*L.iq)+(gd?.4:0))i.pS=5;else if(f.sp==='shin'&&!f.mg&&f.ex2<3&&r>.45&&r<.72){ai.mv=0;ai.sd=0;ai.w=40}else if(f.sp==='mushin'&&r>.40&&r<.80){ai.mv=0;ai.sd=0;ai.w=45}else if(r>.80&&r<.80+.08*raw){go(1,ai.sd*.5);i.pD=3;return}}
  else{ai.mv=r<.25?-1:r<.5?0:.5;const pl=L.ag*(.55+.18*L.iq),ph=(gd||M.gr>.45?(f.sp==='mio'?.75:.38):o.sp==='celia'&&!o.drop?.30:.25*(1-.65*L.iq))*L.ag;
   if(wary&&R()<L.iq*.8){if(f.sp==='tenka'&&o.ex<3)i.pS=5;else if(f.sp==='mio')i.pH=5;else if(o.ex<3&&canH&&r<.35)i.pH=5;else{ai.mv=r<.6?-.7:0;ai.sd=r<.5?1:-1}}
   else if(f.sp==='tenka'&&(gd||r>.94)&&R()<L.ag)i.pS=5;else if(gd&&canH&&r<ph)i.pH=6;else if(r<pl)i.pL=6;else if(canH&&r<pl+ph)i.pH=6;else if(r>.92){go(-.4,ai.sd||1);i.pD=3;return}else if(r>.82)ai.g=24}}
 if(f.sp==='abare'&&ai.mv===0)ai.mv=.7;if(f.sp==='koto'&&!f.man&&ai.mv>0&&d<3&&f.ex>2.5)ai.mv=.35;const s=d>3?ai.sd*.25:ai.sd;if(ai.mv||s)go(ai.mv,s)}
const fogNear=(f,o)=>G.fog.some(q=>q.f===f&&q.d>.3&&Math.hypot(q.x-o.x,q.z-o.z)<q.r+.45);

// ===== 画面表示 =====
const face=(c,cls='')=>c.visual.face?`<img class="face ${cls}" src="${c.visual.face}" alt="">`:`<svg class="face ${cls}" viewBox="0 0 128 128" aria-hidden="true">${ICON[c.icon]}</svg>`;
function banner(t,n){G.msg=t;const b=$('banner');b.textContent=t;b.className='on';b.style.fontSize=t.length>4?'clamp(40px,'+Math.floor(84/t.length)+'vw,96px)':'';G.msgT=n}
function say(f,t){const e=$(f===G.fs[G.local]?'say0':'say1');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function name(f){const k=f===G.fs[G.local]?0:1;$('nm'+k).textContent=G.online?NET.names[f===G.fs[0]?0:1]:f.c.name;{const n=f.c.name.includes(' ')?0:f.c.name.length,q=$('nm'+k).parentNode.style;q.fontSize=n>6?'12px':n>4?'13.5px':'';q.letterSpacing=n>6?'-.07em':''}$('fc'+k).innerHTML=face(f.c)}
function pips(){for(const k of[0,1])$('pip'+k).innerHTML=G.kumi?(!k&&G.kumi.rv?`<small>復活 ${G.kumi.rv}</small>`:''):[0,1].map(i=>`<i class="${G.win[k?1-G.local:G.local]>i?'w':''}"></i>`).join('')}
function hud(){for(const k of[0,1]){const f=G.fs[k?1-G.local:G.local];if(!f)return;$('hp'+k).style.transform=`scaleX(${f.hp/f.max})`;$('bal'+k).style.transform=`scaleX(${f.bal/100})`;$('bal'+k).parentNode.classList.toggle('hot',f.bal>66);const n=Math.floor(f.ex+.02),m=Math.floor(f.ex2+.02),mg=Math.ceil(f.mg/90),ys=f.md===1?Math.max(0,Math.ceil(f.yt/120)):0,lt=f.lk?Math.ceil(f.lk.t/96):0,key=f.id+n+m+mg+!!f.man+!!f.drop+f.md+ys+lt+(f.lk?.n||'')+(f.ts||0);if(k===0){const e=$('cd'),on=f.md===1&&!f.after&&G.mode==='fight'&&!G.watch;e.hidden=!on;if(on){e.textContent=Math.max(0,f.yt/60).toFixed(1);e.classList.toggle('hot',f.yt<60)}if(f.sp==='kaien'&&G.lab!==f.md){G.lab=f.md;$('bS').textContent=['陽','冲','消'][f.md]}if(CHARS[f.id].alt&&G.lab!==f.ts){G.lab=f.ts;$('bG').textContent=f.c.guard;$('bS').textContent=f.c.special}}if(f.exn!==key){f.exn=key;const row=(t,v)=>`<div class="ex${v>=5&&f.sp!=='koto'&&f.sp!=='mio'&&f.sp!=='kakuya'&&f.sp!=='fumi'&&f.sp!=='satsuki'&&(f.sp!=='celia'||t==='毒')||f.sp==='shin'&&n>2&&m>2?' full':''}"><span>${t}</span>`+[0,1,2,3,4].map(i=>`<i class="${i<v?'w':''}"></i>`).join('')+'</div>';$('ex'+k).innerHTML=(f.drop&&!f.gone?`<div class="ex lost"><span>${f.c.saya?'刀':'ナイフ'}なし</span></div>`:'')+(f.md===1?row('陽',ys):f.md===2?'<div class="ex lost"><span>極　命を削る</span></div>':f.mg?row('溶',mg):(f.c.ex?row(f.man?'手動':f.c.ex,n):'')+(f.c.ex2?row(f.c.ex2,m):'')+(f.lk?row(f.lk.n,lt):''))}}const sd=G.kumi&&G.fs[1].rm;$('time').textContent=sd?Math.ceil((G.fs[1].sdL-G.fs[1].sdT)/60):G.kumi?G.kumi.n+'/10':!lvl()?'稽古':Math.ceil(G.time);$('time').classList.toggle('kei',!sd&&(!!G.kumi||!lvl()));$('time').classList.toggle('ten',!sd&&!!G.kumi&&G.kumi.n===10);$('time').classList.toggle('hot',!!sd)}
function hook(f){f.body.tip=KNIVES[f.kn].tip*(f.c.ks?1.7:1);f.body.rev=f.sp==='kaien'&&!f.md;f.body.onStep=(x,z)=>{if(CHARS[G.fs[x>G.split?1:0]?.id]?.sp==='nagashi')ripple(x,z,.55);if(G.mode!=='title')Snd.play('step',.22,rnd(.9,1.1))}}
function setup(){const o=G.foe;G.fs=[new Fighter(G.me,0),new Fighter(o,1)];G.fs[1].cpu=!G.online;G.fs[0].cpu=G.online?false:!!G.watch;G.wc=null;G.fs.forEach(hook);G.R.cl=hex(CHARS[G.local?o:G.me].field);G.R.cr=hex(CHARS[G.local?G.me:o].field);G.split=0;G.cam=null;G.wipe=null;G.bits=[];G.thr=[];G.shots=[];G.fog=[];G.fx=[];
 for(const k of[0,1]){name(G.fs[k])}G.lab=-1;$('bS').textContent=CHARS[G.local?o:G.me].special;$('bG').textContent=CHARS[G.local?o:G.me].guard;letGo();pips();hud();guardReset()}
const scr=v=>document.body.dataset.view=v;
function calm(){watch(0);G.kumi=null;G.view.on=false;G.mode='title';G.slow=1;G.stop=0}
/** トップページ */
function title(){calm();if(Snd.now&&Snd.now!=='bgm')Snd.music();kumiOn(0);G.side='me';scr('title');setup();pick()}
/** 構え選び。w=1 なら観戦する二人を選ぶ */
function select(w=G.pw){G.pw=w;calm();if(Snd.now&&Snd.now!=='bgm')Snd.music();if(w===2&&G.kc)guardLoad().then(()=>{if(G.pw===2&&document.body.dataset.view==='select')setup()},()=>{});kumiOn(w);G.side='me';scr('select');setup();pick()}
const CATCH={parajei:'溜めて、一気に貫く',kinabei:'受け流して、背後を取る',akau:'捨て身で攻め続ける',rai:'待って、先に斬る',jo:'回り込んで、守りを外す',kai:'手元を打ち、ナイフを奪う',shin:'力を溜め、攻撃をすり抜ける',kaien:'陰で耐え、陽で攻めきる',ganari:'急所を突き、蹴りで崩す',koto:'勝手に反撃し、ナイフを投げる',satera:'浅く速い連撃で刻む',mio:'銃で止めて、近づいて打つ',celia:'毒の粉塵を撒き、爆発させる',saya:'静かに待ち、入れ替わって暴れる',kakuya:'鞘に納めて待ち、一太刀で決める',fumi:'受けずに流し、そのまま斬り返す',satsuki:'耐えて眼を開き、尾で引き寄せる'};
const choose=id=>{const s=G.side,t=s==='me'?'foe':'me';if(G[t]===id)G[t]=G[s];G[s]=id;setup();pick();Snd.start();Snd.play(CHARS[id].voice)};
/** 技の説明 */
function moves(){const c=CHARS[G[G.side]];$('mvn').textContent=c.full||c.name;$('mvt').textContent=c.tip;$('mvl').innerHTML=rows(c);$('mv2').innerHTML=c.alt?`<h3>${c.alt.name}</h3><p>${c.alt.tip}</p><dl>${rows(c.alt)}</dl>`:'';scr('moves')}
function rows(c){const l=[['弱',c.lName?c.lName:c.sp==='abare'?'何が出るか不明':c.sp==='kaien'?'陰は一太刀、陽は連撃':c.sp==='mushin'?'2連まで':'3連まで'],['強',c.hName||'重く遅い'],[c.guard,c.gdName],[c.special,c.spName,1],['避','倒した方へかわす']];return l.map(([k,t,s])=>`<dt${s?' class="k"':''}>${k}</dt><dd>${t}</dd>`).join('')}
function pick(){const w=G.pw===1,km=G.pw===2,on=G.pw===3,N=w?['一人目','二人目']:['自分','相手'],id0=G[G.side],c=CHARS[id0];for(const id in CHARS){if(CHARS[id].of)continue;const v=CHARS[id].var,b=$('pick-'+id),q=k=>k===id||v&&k===v,t=q(id0)?N[G.side==='me'?0:1]:q(G.me)?N[0]:q(G.foe)?N[1]:'',n=q(id0)?id0:q(G.me)?G.me:q(G.foe)?G.foe:id;b.setAttribute('aria-pressed',q(id0));b.innerHTML=(t?`<i>${t}</i>`:'')+CHARS[n].name;b.style.background=CHARS[n].field;b.classList.toggle('tg',!!t)}{const b=c.of||c.var&&id0,e=$('alt');e.hidden=!b;if(b)[b,CHARS[b].var].forEach((k,i)=>{const x=e.children[i];x.textContent=CHARS[k].name+(CHARS[k].alt?'／'+CHARS[k].alt.name:'');x.style.flexGrow=x.textContent.length+3;x.setAttribute('aria-pressed',k===id0);x.onclick=()=>choose(k)})}['me','foe'].forEach((s,i)=>{const d=CHARS[G[s]],b=$('side-'+s);b.setAttribute('aria-pressed',G.side===s);b.style.background=d.field;b.innerHTML=(km||on)&&i?`${face(d)}<span><small>相手</small>${on?'部屋で決まる':G.kc?'教導親衛隊':'組み手選手'}</span>`:`${face(d)}<span><small>${N[i]}</small>${d.name}</span>`;b.disabled=(km||on)&&i===1});$('kt-foe').parentNode.hidden=km||on;$('kc').hidden=!km;document.querySelectorAll('#kc button').forEach((b,i)=>b.setAttribute('aria-pressed',(i<2?G.kc:G.kcpu)===i%2));$('menu').classList.toggle('on',on);
 $('kn-me').innerHTML=thumb(G.kn[G.side],c)+(c.saya?KNIVES[c.knife].name.replace(/（.*/,''):'ナイフ');$('kn-me').setAttribute('aria-label',N[G.side==='me'?0:1]+(c.saya?'の刀を見る　':'のナイフを選ぶ　いまは')+KNIVES[G.kn[G.side]].name);$('kt-me').textContent=N[0]+'のナイフ';$('kt-foe').textContent=N[1]+'のナイフ';$('tip').innerHTML=CATCH[id0].match(/[^、]+、?/g).map(t=>`<span>${t}</span>`).join('');$('shead').textContent=on?'オンライン対戦':km?'10人組み手':w?'観る二人を選ぶ':'構えを選ぶ';{const q=(G.kc?REC2:REC)[Math.max(1,G.lv)];$('lvl').textContent=km?'難しさ　'+(q?`最高記録 ${q.n===10?'十人抜き '+mmss(q.t):q.n+'人抜き'}`:'まだ記録なし'):w?'二人の強さ':'相手の強さ'}$('lv').classList.toggle('km',km);$('go').textContent=w||km&&G.kcpu?'観る':'始める';document.querySelectorAll('#lv button').forEach((b,i)=>b.setAttribute('aria-pressed',i===(km?Math.max(1,G.lv):G.lv)))}
/** ナイフの小さい絵。モブナイフは構えの色ごとに作る */
const SHOTS={};
function thumb(k,c){const f=k==='mob'?k+c.visual.col.blade:k;if(!SHOTS[f]&&!G.R.gone){const p=new Float32Array(36);MODEL.pal.forEach((n,i)=>p.set(hex(c.visual.col[n]||'#ffffff'),i*3));SHOTS[f]=G.R.shot(k,p)}return SHOTS[f]?`<img class="th" src="${SHOTS[f]}" alt="">`:''}
function knives(side){if(side)G.side=side;G.view.on=true;G.view.r=0;G.view.v=0;document.body.dataset.view='knife';kpick();const b=$('kn_'+G.kn[G.side]);b.scrollIntoView({block:'nearest'})}
function kpick(){const s=G.side,c=CHARS[G[s]];G.R.cl=G.R.cr=hex(c.field);for(const k in KNIVES){const b=$('kn_'+k);b.hidden=c.saya?k!==c.knife:!!KNIVES[k].fix;b.setAttribute('aria-pressed',k===G.kn[s]);b.lastElementChild.innerHTML=KNIVES[k].name+(k===c.knife?`<small>${c.saya?'この刀だけを使う':'標準'}</small>`:'');b.style.background=c.field;const h=thumb(k,c);if(b.dataset.h!==k+c.name){b.dataset.h=k+c.name;b.firstElementChild.outerHTML=h}}for(const q of['me','foe'])$('kt-'+q).setAttribute('aria-pressed',q===s);$('kname').textContent=KNIVES[G.kn[s]].name}
function kclose(){G.view.on=false;setup();scr('select');pick()}
/** 観戦：両方をCPUが動かす。w 視点 0=横 1=背中ごし、v 速さ */
const WV=['横から','背中ごし'],WS=[[1,'等速'],[2,'2倍'],[.5,'半分']];
function watch(on){G.watch=on;if(on)document.body.dataset.watch='1';else delete document.body.dataset.watch;$('wv').lastElementChild.textContent=WV[G.wv||0];$('ws').lastElementChild.textContent=WS[G.ws||0][1];$('next').hidden=!on||G.pw===2}
function begin(){if(G.pw===2&&G.kc&&!GD.ready){const b=$('go');b.disabled=true;b.textContent='読込中';guardLoad().then(()=>{b.disabled=false;if(document.body.dataset.view==='select'){pick();watch(!!G.kcpu);begin()}else pick()},()=>{b.disabled=false;pick();$('lvl').textContent='読み込めませんでした。もう一度押してください'});return}Snd.start();const gk=G.pw===2&&G.kc;Snd.music(gk?'end':'bgm');if(gk)Snd.get('m_dies');document.body.dataset.view='fight';G.foe=G.pw===2?kid(1):G.foe;setup();if(G.pw===2){G.kl=Math.max(1,G.lv);G.kumi={n:1,t:0,w:0,rv:0,dn:0};G.fs[1].lv=G.kl;kumiLv(G.fs[1]);G.fs.forEach(f=>f.exn='')}G.round=1;G.win=[0,0];G.paused=false;pips();startRound()}
function result(){$('again').hidden=false;if(!G.online){NET.leftResult=false;$('again').textContent='もう一度';$('back').textContent='構えを選び直す'}if(G.kumi){const K=G.kumi,S=K.sc,win=!S&&G.last===G.fs[0],n=S?S.n:win?10:K.n-1,t=S?S.t:K.t,er=S?S.er:G.erased,b=S?S.b:!G.watch&&record(n,t);if(win)Snd.play('v_clear');$('rt').textContent=er?'抹消された':win?'十人抜き':n?n+'人抜き':'敗れた';$('rs').textContent=`${G.kc?'教導親衛隊　':''}${LV[G.kl].name}　${G.watch?'CPUの':''}${CHARS[G.me].name}\n${er?n+'人抜き　':''}${mmss(t)}${G.watch?`　復活 ${K.rv}回`:''}${b&&n?'　新記録':''}${S&&K.rv?'\n復活する前の成績です':''}`;$('ra').innerHTML='';$('rk-reg').hidden=true;$('rs-rank').textContent='';if(!G.watch)rkResult(n,t);else rkN++;document.body.dataset.view='result';return}const w=G.win[0]>G.win[1]?0:G.win[1]>G.win[0]?1:-1;$('rt').textContent=w<0?'引き分け':G.watch?CHARS[G.fs[w].id].name:w===G.local?'勝ち':'負け';$('rs').textContent=w<0?'':G.watch?`勝ち　${G.win[w]} 対 ${G.win[1-w]}`:G.online?`${NET.names[1-G.local]}　${CHARS[G.fs[1-G.local].id].name}\n${G.win[G.local]} 対 ${G.win[1-G.local]}`:`${CHARS[G.fs[w].id].full}　${G.win[G.local]} 対 ${G.win[1-G.local]}`;const v=w>=0&&G.fs[w].c.visual.stand;$('ra').innerHTML=v?`<img src="${v}" alt="">`:'';$('rk-reg').hidden=true;$('rs-rank').textContent='';document.body.dataset.view='result'}
function pause(p){if(G.online)return;if(document.body.dataset.view!=='fight'&&document.body.dataset.view!=='pause')return;G.paused=p;document.body.dataset.view=p?'pause':'fight';if(Snd.ctx)p?Snd.ctx.suspend():Snd.ctx.resume()}

// ===== 入力 =====
function btn(k,on){if(G.online){netBtn(k,on);return}const f=G.fs[G.local];if(!f||G.watch)return;const i=f.in;if(k==='L'){i.hL=on?1:0;if(on)i.pL=9}if(k==='H'&&on){i.pH=9;f.cmdPH=f.cmdN||0}if(k==='S'&&on)f.cmdPS=f.cmdN||0;if(k==='D'&&on)i.pD=8;if(k==='S'){i.s=on?1:0;if(on)i.pS=f.sp==='mio'?15:7}if(k==='G')i.g=on?1:0}
function letGo(){G.key={};G.stick=[0,0];const f=G.fs[G.local];if(f)f.in.s=f.in.g=f.in.hL=0}
{const pad=$('pad'),base=$('base'),nub=$('nub');let id=null,cx=0,cy=0;const R=52,home=()=>{id=null;G.stick=[0,0];base.style.transform='';nub.style.transform='';pad.classList.remove('on')},
 mv=e=>{let x=e.clientX-cx,y=e.clientY-cy;const l=Math.hypot(x,y);if(l>R){x*=R/l;y*=R/l}nub.style.transform=`translate(${x}px,${y}px)`;G.stick=[x/R,-y/R]};
 pad.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();pad.setPointerCapture(e.pointerId);id=e.pointerId;pad.classList.add('on');base.style.transform='';const r=base.getBoundingClientRect(),q=pad.getBoundingClientRect();cx=clamp(e.clientX,q.left+R+8,q.right-R);cy=clamp(e.clientY,q.top+R,q.bottom-R-8);base.style.transform=`translate(${cx-r.left-r.width/2}px,${cy-r.top-r.height/2}px)`;mv(e)});
 pad.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,e=>{if(e.pointerId===id)home()});
 for(const n of['touchend','touchcancel'])addEventListener(n,e=>{if(!e.touches.length&&id!==null)home()}); // 指が全部離れたら必ず止める
 for(const k of'LHGSD'){const b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('on');btn(k,1)});const u=()=>{b.classList.remove('on');btn(k,0)};b.addEventListener('pointerup',u);b.addEventListener('pointercancel',u)}
 // 画面をなぞると見回す
 let lid=null,lx=0,ly=0;const look=cv=>{lid=null;G.view.drag=false;G.look.on=false;for(const ev of['touchstart','touchmove','contextmenu','gesturestart','dblclick'])cv.addEventListener(ev,e=>e.preventDefault(),{passive:false});cv.addEventListener('pointerdown',e=>{if(G.view.on&&lid===null){lid=e.pointerId;ly=e.clientY;lx=e.clientX;cv.setPointerCapture(lid);G.view.drag=true;return}if(lid!==null||G.mode==='title')return;lid=e.pointerId;lx=e.clientX;ly=e.clientY;cv.setPointerCapture(lid);G.look.on=true});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==lid)return;if(G.view.on){const d=(e.clientY-ly)*.012+(e.clientX-lx)*.008;G.view.r+=d;G.view.v=clamp(d*50,-9,9);ly=e.clientY;lx=e.clientX;return}G.look.y=wrap(G.look.y+(e.clientX-lx)*.42);G.look.p=clamp(G.look.p+(e.clientY-ly)*.22,-14,38);lx=e.clientX;ly=e.clientY});const lu=e=>{if(e.pointerId===lid){lid=null;G.view.drag=false;G.look.on=false;G.look.t=1.1}};cv.addEventListener('pointerup',lu);cv.addEventListener('pointercancel',lu)};look($('cv'));bindCv=look;
 const KEY={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d',KeyJ:'L',KeyK:'H',KeyL:'G',KeyI:'S',Space:'D'};
 addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Escape'){const v=document.body.dataset.view;if(G.view.on)kclose();else if(v==='moves')scr('select');else if(v==='rooms')roomsBack();else if(v==='help'||v==='rank'||v==='select')title();else pause(!G.paused);return}const k=KEY[e.code];if(!k||document.body.dataset.view!=='fight')return;e.preventDefault();'lrud'.includes(k)?G.key[k]=1:btn(k,1)});addEventListener('keyup',e=>{const k=KEY[e.code];if(!k)return;'lrud'.includes(k)?G.key[k]=0:btn(k,0)});addEventListener('blur',letGo);
 for(const ev of['touchstart','touchmove','contextmenu','gesturestart','dblclick'])for(const n of['ctl'])$(n).addEventListener(ev,e=>e.preventDefault(),{passive:false});
 for(const id in CHARS){const b=document.createElement('button'),c=CHARS[id];if(c.of)continue;if(c.extra&&!$('exl')){const e=document.createElement('b'),r=document.createElement('div');e.id='exl';e.textContent='エクストラ';r.id='exr';$('picks').append(e,r)}b.id='pick-'+id;b.style.background=c.field;$(c.extra?'exr':'picks').append(b);b.onclick=()=>{const v=G[G.side];if(v!==id&&CHARS[v].of!==id)choose(id)}}
 $('pick-any').onclick=()=>{const l=Object.keys(CHARS).filter(k=>k!==G.me&&k!==G.foe);choose(l[Math.floor(Math.random()*l.length)])};
 for(const k in KNIVES){const b=document.createElement('button');b.id='kn_'+k;b.innerHTML=`<img class="th" alt=""><span>${KNIVES[k].name}</span>`;$('klist').append(b);b.onclick=()=>{G.kn[G.side]=k;try{localStorage.setItem('dl-knives',JSON.stringify(G.own))}catch(e){}kpick();Snd.start();Snd.play('flip',.5,1.1)}}
 $('kn-me').onclick=()=>knives(G.side);for(const s of['me','foe']){$('kt-'+s).onclick=()=>{G.side=s;kpick()}}$('kok').onclick=kclose;
 for(const s of['me','foe'])$('side-'+s).onclick=()=>{G.side=s;pick()};
 document.querySelectorAll('#lv button').forEach((b,i)=>b.onclick=()=>{G.lv=i;pick();try{localStorage.setItem('dl-lv',i)}catch(e){}});
 $('go').onclick=()=>{watch(G.pw===1||G.pw===2&&!!G.kcpu);begin()};document.querySelectorAll('#kc button').forEach((b,i)=>b.onclick=()=>{if(i<2){G.kc=i;if(i)guardLoad().then(()=>{if(G.pw===2&&G.kc&&document.body.dataset.view==='select'){setup();pick()}},()=>{});G.foe=kid(1);setup()}else G.kcpu=i-2;pick();Snd.start();Snd.play('tap',.5,1.3);try{localStorage.setItem('dl-kc',G.kc)}catch(e){}});$('hgo').onclick=()=>{Snd.start();select(0)};$('look').onclick=()=>{Snd.start();select(1)};$('kumi').onclick=()=>{Snd.start();select(2)};$('howto').onclick=()=>scr('help');$('hc').onclick=()=>scr('title');$('home-b').onclick=()=>{if(document.body.dataset.view==='rooms')roomsBack();else title()};$('mv').onclick=moves;$('mvc').onclick=()=>scr('select');$('wv').onclick=()=>{G.wv=1-(G.wv||0);G.look.y=G.look.p=0;watch(1)};$('ws').onclick=()=>{G.ws=((G.ws||0)+1)%WS.length;watch(1)};$('wq').onclick=()=>select();
 $('rank-b').onclick=ranking;$('rk-close').onclick=()=>scr('title');
 $('online-b').onclick=()=>{Snd.start();onlineOpen()};
 $('on-find').onclick=()=>{if(netPlayer())rooms('find')};$('on-make').onclick=()=>{if(netPlayer()){rooms('make');mkPick(mkLock)}};$('mk-open').onclick=()=>mkPick(0);$('mk-lock').onclick=()=>{mkPick(1);$('on-pass').focus()};
 $('on-create').onclick=netCreate;$('on-refresh').onclick=netRefresh;$('r-go').onclick=netJoin;$('on-cancel').onclick=()=>netLeave();
 for(const[n,f]of[['r-pass',netJoin],['on-pass',netCreate]])$(n).addEventListener('keydown',e=>{if(e.key==='Enter')f()});
 $('on-name').addEventListener('change',e=>{rkSaveName(e.target.value);e.target.value=rkName();$('on-note').textContent=''});
 document.querySelectorAll('#rk-c button').forEach((b,i)=>b.onclick=()=>rkShow(rkLv,i));document.querySelectorAll('#rk-lv button').forEach(b=>b.onclick=()=>rkShow(+b.dataset.lv));
 $('rk-name').addEventListener('change',e=>{rkSaveName(e.target.value);e.target.value=rkName()});
 $('rk-submit').onclick=async()=>{const k=rkC,l=rkLv,o=(k?REC2:REC)[l];if(!o)return;const nm=clean($('rk-name').value);if(!nm){$('rk-msg').textContent='先に名前を入れてください。';$('rk-name').focus();return}rkSaveName(nm);$('rk-msg').textContent='登録しています';try{const d=await rkSubmit(l,o.n,o.t,o.c||G.me,nm,k);if(rkC!==k||rkLv!==l)return;await rkShow(l,k);if(rkC!==k||rkLv!==l)return;$('rk-msg').textContent=`登録しました。${RKN[k]}${LV[l].name}ランキング ${d.rank}位です。`}catch(e){if(rkC!==k||rkLv!==l)return;$('rk-msg').textContent=e.message==='soon'?RK_SOON:'登録できませんでした。少し待ってからもう一度どうぞ。'}};
 $('next').onclick=()=>{const l=Object.keys(CHARS),t=()=>l.splice(Math.floor(Math.random()*l.length),1)[0],p=G.me,q=G.foe;do{l.length=0;l.push(...Object.keys(CHARS));G.me=t();G.foe=t()}while(G.me===p&&G.foe===q);begin()};$('again').onclick=()=>{if(G.online)netRematch();else begin()};$('back').onclick=()=>{if(G.online)netLeave();else if(NET.leftResult){NET.leftResult=false;onlineOpen()}else select()};$('quit').onclick=()=>{G.paused=false;if(Snd.ctx)Snd.ctx.resume();select()};$('rise').onclick=chose(rise);$('fend').onclick=chose(()=>{G.mode='result';result()});$('res').onclick=()=>pause(false);$('pz').onclick=()=>{if(G.online){if(confirm('対戦を退出しますか？'))netLeave()}else pause(true)};
 $('mute').onclick=()=>{Snd.mute(Snd.on);$('mute').textContent=Snd.on?'音を消す':'音を出す'};document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})}

// ===== カメラ =====
function camera(dt){let[a,b]=G.fs;const cv=G.R.cv,as=cv.width/cv.height,tall=as<1,low=!tall&&cv.clientHeight<=560;G.shake*=Math.exp(-dt*9);const s=G.shake,q=G.t*60;
 if(G.mode==='title'){const H=cv.clientHeight,W=cv.clientWidth,hm=document.body.dataset.view==='title',pn=$(hm?'home':document.body.dataset.view==='rooms'?'rpan':'menu').getBoundingClientRect(),hd=$(hm?'ttl':'bar').getBoundingClientRect();if(pn.height)G.fr={mt:tall?pn.top:H,wd:tall?1:pn.left/W,top:hd.bottom};const{mt,wd,top}=G.fr||{mt:H*.7,wd:1,top:H*.2},mid=(top+mt)/2,fov=tall?40:30,tn=Math.tan(fov*D/2),dist=Math.max(3.7/2/(tn*as*wd),1.98*H/Math.max(90,mt-top-(hm?12:4))/(2*tn)),az=(tall?6:4)+Math.sin(G.t*.35)*10,el=tall?6:5;return{eye:[dist*Math.cos(el*D)*Math.sin(az*D),.92+dist*Math.sin(el*D),dist*Math.cos(el*D)*Math.cos(az*D)],tgt:[0,.92,0],fov,oy:1-2*mid/H,ox:wd-1}}
 if(G.watch&&!G.wv){ // 観戦：二人を横から。離れるほど斜めに回りこんで、両方を画面に収める
  const L=G.look,d=distance(a,b),to=bearing(a,b),fov=tall?50:36,tn=Math.tan(fov*D/2)*Math.min(as,1.9),far=tall?7.4:7.8,ko=G.mode==='ko'&&!G.timeup,sn=clamp((2*far*tn-1.9)/Math.max(d,.1),.42,1),an=Math.asin(sn)/D;let c=G.wc;if(!c)c=G.wc={x:(a.x+b.x)/2,z:(a.z+b.z)/2,yaw:to-an-26,d:far+1.2,el:20};
  let yw=to-an,bt=999;for(const v of[to-an,to+an,to+180-an,to+180+an]){const e=Math.abs(wrap(v-c.yaw));if(e<bt-.01){bt=e;yw=v}}
  const D0=clamp((d*sn+2+(1-sn)*1.1)/(2*tn),tall?4.3:3.7,far+1.4),k=1-Math.exp(-dt*(G.mode==='intro'?1.6:2.4)),m=1-Math.exp(-dt*5);c.yaw=wrap(c.yaw+clamp(wrap(yw-c.yaw)*k,-75*dt,75*dt)+(ko?dt*9:0));c.d+=(D0-c.d)*m;c.el+=((ko?9:13)-c.el)*k;c.x+=((a.x+b.x)/2-c.x)*m;c.z+=((a.z+b.z)/2-c.z)*m;
  const Y=c.yaw+L.y,E=clamp(c.el+L.p,2,58),f=fwd(Y),h=c.d*Math.cos(E*D),j=[Math.sin(q*1.7)*s*.7,Math.cos(q*2.1)*s*.7,Math.sin(q*1.3)*s*.7];return{eye:add([c.x-f[0]*h,.98+c.d*Math.sin(E*D),c.z-f[1]*h],j),tgt:add([c.x,.95,c.z],mul(j,.7)),fov,oy:tall?.02:-.04,ox:0}}
 if(G.online&&G.local)[a,b]=[b,a];
 // 自分の背中ごしに相手を見る。近いほど横へずれて、刃の動きが体に隠れないようにする
 const L=G.look;if(!L.on){if(L.t>0)L.t-=dt;else{const k=Math.exp(-dt*3.2);L.y*=k;L.p*=k}}
 const d=distance(a,b),near=clamp((3.2-d)/2.2,0,1),sd=a.c.wp==='L'?1:-1,to=bearing(a,b);let yaw=to+sd*mix(tall?15:17,tall?46:42,near),el=mix(tall?15:11,tall?20:14,near),D0=mix(tall?3.7:3.3,tall?4.3:3.6,near),k=6.5,mid=clamp(d*.5,0,1.7);
 if(G.mode==='intro'){const u=clamp((G.tf-6)/105,0,1);yaw+=sd*(1-u*u*(3-2*u))*165;D0-=(1-u)*.7;mid*=u*u;k=40}else if(G.mode==='ko'&&!G.timeup){yaw=(G.koYaw??(G.koYaw=G.cam?G.cam.yaw:yaw))+sd*Math.min(60,G.tf*.55);el=10;D0=Math.max(tall?5.2:3.8,(d+1.5)*(tall?1.95:1));mid=d*.5;k=4}else G.koYaw=undefined;
 const u=fwd(to),g={x:a.x,z:a.z,tx:a.x+u[0]*mid,tz:a.z+u[1]*mid,el,d:D0};let c=G.cam;if(!c)c=G.cam={...g,yaw,ly:0,lp:0};
 const e=1-Math.exp(-dt*k),cap=G.mode==='intro'?999:260*dt;c.yaw=wrap(c.yaw+clamp(wrap(yaw-c.yaw)*e,-cap,cap));const p=1-Math.exp(-dt*9);for(const n of['x','z','tx','tz'])c[n]+=(g[n]-c[n])*p;c.el+=(g.el-c.el)*e;c.d+=(g.d-c.d)*e;
 const Y=c.yaw+L.y,E=clamp(c.el+L.p,2,58),f=fwd(Y),lk=clamp(Math.abs(L.y)/50,0,1),cx=mix(c.tx,c.x,lk),cz=mix(c.tz,c.z,lk),by=1.02,h=c.d*Math.cos(E*D),j=[Math.sin(q*1.7)*s,Math.cos(q*2.1)*s,Math.sin(q*1.3)*s];
 if(a.psn>1.5&&!G.paused&&!G.watch){const p=Math.min(1,(a.psn-1.5)/2.5);j[0]+=Math.sin(G.t*2.1)*.055*p;j[1]+=Math.sin(G.t*1.6+1)*.035*p;j[2]+=Math.cos(G.t*1.8)*.055*p}
 const eye=[c.x-f[0]*h,by+c.d*Math.sin(E*D),c.z-f[1]*h];return{eye:add(eye,j),tgt:add([cx,by-.06,cz],mul(j,.7)),fov:tall?52:40,oy:tall?.16:.02,ox:0}}

// ===== 毎フレーム =====
let last=0,acc=0;
function frameStep(dt){G.t+=dt;if(G.slowT>0){G.slowT-=dt*60;if(G.slowT<=0)G.slow=1}const sp=G.slow*(G.watch&&G.mode!=='title'?WS[G.ws||0][0]:1);if(!G.paused){if(NET.playing)netFrame(dt,sp);else{acc+=dt*60*sp;let n=0;while(acc>=1&&n++<5){acc-=1;if(G.mode==='title')G.fs.forEach(f=>{f.af++});else tick()}if(n>5)acc=0}}
 const vt=dt*sp*(G.stop>0?.14:1);if(!G.paused&&vt>0){for(const f of G.fs){f.flash=Math.max(0,f.flash-dt*7);f.target=f.pose(acc);if(f.free&&G.mode!=='title'){f.target=lerpPose(f.target,f.near,clamp((1.62-distance(f,other(f)))/.4,0,1));if(f.run>.02)f.target=lerpPose(f.target,f.po.run,clamp(f.run*1.2,0,1))}f.body.air=f.air;if(f.sp==='satsuki')tails(f);const fast=(f.mv?.asai||f.mv?.beam)&&f.st==='attack'?2.3:f.st==='attack'||f.st==='flowok'||f.st==='muok'||f.st==='hurt'?1.55:f.st==='down'||f.st==='dead'?1.1:1;{const k=NET.playing&&f.qx!==undefined&&Math.hypot(f.x-f.qx,f.z-f.qz)<.5?1-NET.al:0;f.body.update(vt,f.x-(k&&(f.x-f.qx)*k),f.yaw-(k&&wrap(f.yaw-f.qy)*k),f.target,fast,f.z-(k&&(f.z-f.qz)*k))}const cp=f.body.capsules(),m=Math.max(1,Math.min(3,Math.round(vt*120)));for(const c of f.jk?[...f.cloth,f.jk]:f.cloth){for(let q=0;q<m;q++)c.step(f.body,cp,vt/m);c.normals()}
   {const P=f.body.P,k=f.st==='attack'&&f.mv?.kick,s=(f.mn==='KN')!==(f.c.wp==='L')?'R':'L',gn=f.sp==='mio'&&f.mn==='Q2'&&f.body.mz,A=gn?f.body.mb:k?mul(add(f.mn==='KN'?P['th'+s]:P['sh'+s],mul(f.mn==='KN'?P['sh'+s]:P['ft'+s],3)),.25):f.body.b0,B=gn?f.body.mz:k?(f.mn==='KN'?P['sh'+s]:P['ft'+s]):f.beamL>.15?add(f.body.b1,mul(nz(sub(f.body.b1,f.body.b0)),f.beamL)):f.body.b1;if(f.tk!==k){f.tr=[];f.tk=k}f.tr.unshift([A.slice(),k?add(B,mul(sub(B,A),f.mn==='KN'?.5:1.3)):B.slice(),G.t])}if(f.tr.length>14)f.tr.pop();f.spd=f.tr.length>1?len(sub(f.tr[0][1],f.tr[1][1]))/vt:0}
  for(const f of G.fs)if(f.sp==='satera'){const on=f.st==='attack'&&f.mv.asai&&G.mode!=='title';f.gt2=(f.gt2||0)+vt;if(on&&f.gt2>(f.hide?.012:.030)){f.gt2=0;f.gh.unshift({Q:f.body.Q.slice(),t:0,l:f.hide||f.mn==='FX'?.34:.15});if(f.gh.length>9)f.gh.pop()}for(const g of f.gh)g.t+=vt;f.gh=f.gh.filter(g=>g.t<g.l)}
  for(const e of G.fx)e.t+=vt;G.fx=G.fx.filter(e=>e.t<.85);
  for(const s of G.shots)s.t+=vt;G.shots=G.shots.filter(s=>s.t<.11);
  for(const b of G.bits){b.t+=vt;b.v[1]-=b.g*vt;for(let k=0;k<3;k++)b.p[k]+=b.v[k]*vt;if(b.p[1]<.01){b.p[1]=.01;b.v=mul(b.v,.3)}b.a+=b.w*vt}G.bits=G.bits.filter(b=>b.t<b.l);for(const r of G.rip){r.r+=vt*1.0;r.a-=vt*.55}G.rip=G.rip.filter(r=>r.a>0)}
 const w=G.wipe;if(w){w.t+=dt*60*sp;w.r+=dt*sp*24*(.4+w.r*.25);if(w.t>w.hold)G.wipe=null}
 // 地の色の境目: 優勢な側が押し広げる
 const a=G.fs[G.local],b=G.fs[1-G.local],want=G.mode==='title'?0:(a.hp/a.max-b.hp/b.max)*EDGE*.8;G.split+=(want-G.split)*(1-Math.exp(-dt*3));G.R.split=G.split;if(!G.view.on){G.R.cl=hex(a.field);G.R.cr=hex(b.field)}
 G.R.wipe=w?[w.x,w.z,w.r,1]:[0,0,0,0];if(w)G.R.wc=w.col;G.R.rip.fill(0);G.rip.forEach((r,i)=>G.R.rip.set([r.x,r.z,r.r,clamp(r.a,0,1)],i*4));for(const f of G.fs)if(f.md===1&&!f.after&&f.yt<180&&G.mode==='fight'){G.R.rip.set([f.x,f.z,.6,.75],24);G.R.rip.set([f.x,f.z,Math.max(.02,.6+f.yt/60*.55),1],28)}G.R.edge=EDGE;
 if(G.msgT>0&&!G.paused){G.msgT-=dt*60;if(G.msgT<=0)$('banner').className=''}}
function smoothTrail(f){if(f.hide){f.tr=[];return null}if(f.drop&&!f.mv?.kick||f.st!=='attack'&&f.st!=='flowok'||f.shk>.6)return null;const p=f.tr.slice(0,9);if(p.length<3)return null;const out=[],w=[],cr=(a,b,c,d,t)=>[0,1,2].map(i=>.5*((2*b[i])+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t*t+(-a[i]+3*b[i]-3*c[i]+d[i])*t*t*t));for(let i=0;i<p.length-1;i++){const a=p[Math.max(0,i-1)],b=p[i],c=p[i+1],d=p[Math.min(p.length-1,i+2)],v=clamp((len(sub(b[1],c[1]))*60-2.5)/3.5,0,1);for(let k=0;k<3;k++){out.push([cr(a[0],b[0],c[0],d[0],k/3),cr(a[1],b[1],c[1],d[1],k/3)]);w.push(v)}}return{pts:out,w,col:f.trc}}
/** 組み手の相手の番号・笠・前立て */
function marks(f,items){const c=f.c;if(!c.mob||f.hide)return;const at=(n)=>{const M=f.body.M[n],p=f.body.P[n];return new Float32Array([M[0],M[1],M[2],p[0],M[3],M[4],M[5],p[1],M[6],M[7],M[8],p[2]])},fl=f.flash*.6;if(c.no)items.push({k:'num'+c.no,pal:f.pm,flash:fl,mat:at('chest')});if(c.kz)items.push({k:'kasa',pal:f.pal,flash:fl,mat:at('head')});if(c.cr)items.push({k:'crest',pal:f.pal,flash:fl,mat:at('head')})}
/** 刀と鞘と眼鏡 */
function blades(f,items){const c=f.c;if(!c.saya||f.hide)return;const S=sayaMat(f.body,f.sm),fl=f.flash*.6;items.push({k:c.saya,pal:f.pal,flash:fl,mat:S});if(!f.drop)items.push({k:f.kn,pal:f.pal,flash:fl,mat:sheathe(handMat(f.body,f.km),S,f.shk*f.shk*(3-2*f.shk))});if(f.sp==='saya'||f.sp==='satsuki'&&f.ts){const M=f.body.M.head,p=f.body.P.head;items.push({k:f.sp==='saya'?'megane':'eyes4',pal:f.pm,flash:fl,mat:new Float32Array([M[0],M[1],M[2],p[0],M[3],M[4],M[5],p[1],M[6],M[7],M[8],p[2]])})}}
function drawAll(dt){const rb=G.fs.map(smoothTrail).filter(Boolean),bits=G.bits.map(b=>({p:b.p,a:b.a,s:b.s*(1-(b.t/b.l)**2),col:b.col}));const items=[];for(const s of G.shots){const v=sub(s.b,s.a),k=Math.min(1,s.t/.05),R=G.R.right||[0,0,1],pts=[],w=[];for(let i=0;i<=5;i++){const p=add(s.a,mul(v,mix(1,Math.max(0,k*.8),i/5)));pts.push([sub(p,mul(add(R,[0,.6,0]),.030)),p]);w.push(1)}rb.push({pts,w,col:hex('#fff6cf')})}for(const q of G.thr)if(q.st==='fly'&&q.u){const L=Math.min(1.5,q.t*TV),n=6,R=G.R.right||[0,0,1],pts=[],w=[];for(let i=0;i<=n;i++){const p=sub([q.x,q.y,q.z],mul([q.u[0],q.vy/TV,q.u[1]],L*i/n));pts.push([sub(p,mul(add(R,[0,.6,0]),.034)),p]);w.push(1)}rb.push({pts,w,col:hex('#f4f7fd')})}
 if(G.view.on){const v=G.view,k=G.kn[G.side],f=G.fs[G.side==='me'?0:1];if(!v.drag){v.v+=(1.1-v.v)*(1-Math.exp(-dt*2));v.r+=v.v*dt}const c=Math.cos(v.r),s=Math.sin(v.r),h=.14,T=[Math.cos(h),Math.sin(h),0],B=[Math.sin(h),-Math.cos(h),0],ex=add(mul(B,c),[0,0,s]),ez=add(mul(B,-s),[0,0,c]),m=(KNIVES[k].tip-(KNIVES[k].fix?.2:.11))/2;G.R.draw(knifeCam(),[],[],[],[{k,pal:f.pal,mat:matOf(ex,T,ez,sub([0,1.1,0],mul(T,m)))}]);return}
 if(G.lit)items.push({k:G.lit.kn,pal:G.lit.pal,mat:dropMat({drop:G.lit.p,kn:G.lit.kn})});if(G.kc&&G.kumi&&GD.ready&&G.R.vd>9)for(const m of HATA)items.push({k:'hata',pal:G.fs[0].pal,mat:m});
 for(const f of G.fs){f.no=f.drop||f.kn!=='mob'||f.c.nk===1?1:0;if(f.c.rf&&!f.hide)items.push({k:'rifle',pal:f.pal,flash:f.flash*.6,mat:rifleMat(f,f.gm)});if(f.drop)items.push({k:f.kn,pal:f.pal,mat:dropMat(f)});else if(f.kn!=='mob'&&!f.hide&&!f.c.saya)items.push({k:f.kn,pal:f.pal,flash:f.flash*.6,mat:f.c.ks?big(handMat(f.body,f.km)):handMat(f.body,f.km)})}
 for(const f of G.fs){blades(f,items);marks(f,items)}
 for(const f of G.fs)if(f.sp==='mio'&&!f.hide)items.push({k:'gun',pal:f.pal,flash:f.flash*.6,mat:gunMat(f.body,f.gm)});
 for(const f of G.fs)if(f.sp==='koto'){const n=G.mode==='title'?3:Math.min(3,Math.floor(f.ex2+.02));for(let k=0;k<n;k++)items.push({k:'koto',pal:f.pal,flash:f.flash*.6,mat:fanMat(f.body,k===0?0:k===1?1:-1)})}
 for(const q of G.thr)if(q.u)items.push({k:'koto',pal:q.own.pal,mat:thrMat(q)});
 for(const f of G.fs)if(f.dice)for(const q of f.dice.q)items.push({k:'die',pal:f.pal,mat:dieMat(q,f.dice.t)});
 G.R.draw(camera(dt),G.fs,rb,bits,items,puffs());if(G.R.gone&&performance.now()-G.R.gone>9000)$('gl-wait').textContent='3Dの表示が戻りません。ページを読み込み直してください';hud();marker();noiseHud()}
/** パジェンのナイフは、刀ほどに大きい */
function big(m){for(const i of[0,4,8]){m[i]*=1.35;m[i+1]*=1.7;m[i+2]*=1.35}return m}
/** 霧と炎の粒を並べる */
const FC=['#c23a2a','#a82a22','#d65a3c'].map(hex),EC=['#fff1b8','#ffc04a','#f0742a','#a8321f','#4b3a38'].map(hex);
function puffs(){const L=[],t=G.t;for(const q of G.fog){const k=clamp(q.d,0,1);L.push({p:[q.x,.012,q.z],s:q.r*1.08,c:FC[1],a:-.62*k-.10*(k>.05),flat:1});q.s.forEach((s,i)=>L.push({p:[q.x+s[0]*q.r*.62+Math.sin(t*.7+s[4])*.05,.22+s[1]*(q.R>.8?1.15:.95)+Math.sin(t*.9+s[4]*2)*.05,q.z+s[2]*q.r*.62],s:q.r*s[3]*(q.R>.8?.92:1),c:FC[i%3],a:-(.30+.42*k)*Math.min(1,k*3)}))}
 for(const e of G.fx){e.s.forEach((s,i)=>{const u=clamp((e.t-s[4])/.62,0,1);if(u<=0||u>=1)return;const g=1-Math.pow(1-u,3),c=u*4,j=Math.min(3,Math.floor(c)),f=c-j,C=EC[j].map((v,m)=>mix(v,EC[j+1][m],f));L.push({p:[e.x+s[0]*e.r*(.35+.75*g),.25+s[1]*(.5+.75*g)*e.r,e.z+s[2]*e.r*(.35+.75*g)],s:e.r*s[3]*(.25+.62*g),c:C,a:.92*(1-Math.pow(u,2.6))})});if(e.t<.07)L.push({p:[e.x,.6,e.z],s:e.r*1.5,c:EC[0],a:-1})}if(G.kumi&&G.kc||G.fs[1].c.sp==='pajen'||G.fs[1].sp==='moi')lights(L);return L}
/** 賽子：放物線で落ち、二度はねて、出た目を上にして止まる */
const rot=(a,t)=>{const[x,y,z]=a,c=Math.cos(t),s=Math.sin(t),k=1-c;return[c+x*x*k,x*y*k-z*s,x*z*k+y*s,y*x*k+z*s,c+y*y*k,y*z*k-x*s,z*x*k-y*s,z*y*k+x*s,c+z*z*k]};
const UP={1:[[1,0,0],0],6:[[1,0,0],Math.PI],2:[[1,0,0],-Math.PI/2],5:[[1,0,0],Math.PI/2],3:[[0,0,1],Math.PI/2],4:[[0,0,1],-Math.PI/2]};
function dieMat(q,t){const S=.115,u=Math.min(1,t/34),e=1-Math.pow(1-u,1.7),x=mix(q.x0,q.x,e),z=mix(q.z0,q.z,e),h=S/2,b=(a,c,k)=>{const v=(t-a)/(c-a);return v>0&&v<1?4*k*v*(1-v):0},y=t<14?mix(q.y0,h,(t/14)**2)+.10*4*(t/14)*(1-t/14):h+b(14,24,.16)+b(24,32,.05),M=mm(rot(q.ax,q.sp*Math.pow(1-u,1.6)),mm(rot([0,1,0],q.yaw),rot(...UP[q.v])))
 ,k=S*5,o=t>105?Math.max(0,1-(t-105)/20):1;return new Float32Array([M[0]*k*o,M[1]*k*o,M[2]*k*o,x,M[3]*k*o,M[4]*k*o,M[5]*k*o,y,M[6]*k*o,M[7]*k*o,M[8]*k*o,z])}
/** 弾かれたナイフ：回りながら飛んで、切っ先から地面に刺さる */
function dropMat(f){const p=f.drop,u=Math.min(1,p.t/26),dx=p.x-p.x0,dz=p.z-p.z0,l=Math.hypot(dx,dz)+1e-6,d=[dx/l,0,dz/l],a=(-74-1080*(1-u))*D,b=[d[0]*Math.cos(a),Math.sin(a),d[2]*Math.cos(a)],x=[-d[0]*Math.sin(a),Math.cos(a),-d[2]*Math.sin(a)],z=cross(x,b),e=KNIVES[f.kn].tip-.05,P=[mix(p.x0,p.x-d[0]*Math.cos(74*D)*e,u),mix(1.1,Math.sin(74*D)*e,u)+3.6*u*(1-u),mix(p.z0,p.z-d[2]*Math.cos(74*D)*e,u)];return matOf(x,b,z,P)}
/** ナイフを選ぶ画面のカメラ */
function knifeCam(){const cv=G.R.cv,as=cv.clientWidth/Math.max(1,cv.clientHeight),W=cv.clientWidth,H=cv.clientHeight,q=$('kpan').getBoundingClientRect(),side=q.left>W*.3,top=$('kname').offsetTop+$('kname').offsetHeight,w=side?q.left/W:1,cy=side?.55:(top+q.top)/2/H,fov=30,t=Math.tan(fov*D/2);const lg=KNIVES[G.kn[G.side]].fix?1.02:.60,d=Math.max(lg/2/(t*as*w),side?.8:.20/2/(t*Math.max(.12,(q.top-top)/H)));return{eye:[0,1.1+d*.10,d],tgt:[0,1.1,0],fov,oy:1-2*cy,ox:side?w-1:0}}
/** 弾かれた自分のナイフの方向 */
function marker(){const e=$('kn'),p=G.fs[G.local].drop;if(!p||p.t<20||G.mode!=='fight'||G.watch){e.hidden=true;return}const m=G.R.vp,cv=G.R.cv,W=cv.clientWidth,H=cv.clientHeight,at=(x,y,z)=>[0,1,3].map(i=>m[i]*x+m[4+i]*y+m[8+i]*z+m[12+i]);let[x,y,w]=at(p.x,.42,p.z);if(w<.05){x=-x*9;y=-9;w=1}const X=(x/w*.5+.5)*W,Y=(.5-y/w*.5)*H,cx=clamp(X,34,W-34),cy=clamp(Y,150,H*.62);e.hidden=false;e.firstElementChild.textContent=G.fs[G.local].c.saya?'刀':'ナイフ';e.style.transform=`translate(${cx-34}px,${cy-34}px)`;const o=X!==cx||Y!==cy;e.lastElementChild.style.transform=`rotate(${o?Math.atan2(Y-cy,X-cx)/D:90}deg)`}
function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000||.016,dt=Math.min(.05,raw);last=t;NET.raw=Math.min(.13,raw);frameStep(dt);drawAll(dt);tune(raw)}
/** 画質の自動調整。下げても速くならない（省電力で30コマに抑えられている）なら、元の画質へ戻す */
const Q={n:0,s:0,was:0,dpr:0,cap:.0193};
function tune(dt){if(document.hidden||dt>.15){Q.n=Q.s=0;return}Q.n++;Q.s+=dt;if(Q.n<60)return;const a=Q.s/Q.n,R=G.R;Q.n=Q.s=0;if(Q.was){if(a>Q.was*.9){R.dpr=Q.dpr;Q.cap=Math.max(Q.cap,Q.was)}Q.was=0;return}if(a>Q.cap*1.25&&R.dpr>1){Q.was=a;Q.dpr=R.dpr;R.dpr=Math.max(1,R.dpr-.5)}}
/** 起動。guard.js の最後から呼ぶ */
function boot(){try{G.R=new Renderer($('cv'));G.R.onswap=cv=>bindCv?.(cv);G.R.onlost=()=>{Q.n=Q.s=Q.was=0;$('gl-wait').textContent='画面を描き直しています';$('gl-wait').hidden=false};G.R.onback=()=>{$('gl-wait').hidden=true};try{const l=+localStorage.getItem('dl-lv');if(l>=0&&l<LV.length&&localStorage.getItem('dl-lv')!==null)G.lv=l;loadKnives(JSON.parse(localStorage.getItem('dl-knives')||'{}'));G.kc=localStorage.getItem('dl-kc')==='1'?1:0}catch(e){}
 const h=window.claude?.hot;h?.snapshot?.(()=>({me:G.me,foe:G.kf||G.foe,lv:G.lv,own:G.own}));const start=d=>{if(d&&CHARS[d.me])G.me=d.me;if(d&&CHARS[d.foe])G.foe=d.foe;if(G.foe===G.me)G.foe=G.me==='parajei'?'kinabei':'parajei';if(d&&LV[d.lv])G.lv=d.lv;if(d)loadKnives(d.own);title();if(!window.TEST)requestAnimationFrame(loop)};h?.ready?h.ready(start):start(h?.data)}
catch(e){$('err').hidden=false;console.error(e)}}
