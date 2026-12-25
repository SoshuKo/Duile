"""サイトのアイコンを描く。icon.png(180) icon-32.png icon-192.png icon-1024.png"""
import math,os,sys
import cairocffi as C
OUT=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
h=lambda s:tuple(int(s[i:i+2],16)/255 for i in(0,2,4))
INK,PAPER,SHADE,OCH,TEAL,RED,BLUE=map(h,('252924','f7f1e4','cbbfa6','dcb877','93b7b0','b8452d','2f5f73'))
def blade(c):
    # 柄元(0,0)から上へ伸びる刃。右が刃、左が峰
    c.move_to(-58,0);c.line_to(-58,-430);c.curve_to(-56,-520,-24,-590,34,-640);c.curve_to(62,-560,66,-480,62,-400);c.line_to(62,0);c.close_path()
def knife(c,side,wrap,small):
    c.save();c.translate(512,500);c.scale(side,1);c.rotate(math.radians(42));c.translate(0,190);c.scale(1.12 if small else 1,1)
    blade(c);c.set_source_rgb(*INK);c.set_line_width(64 if small else 40);c.set_line_join(C.LINE_JOIN_MITER);c.set_miter_limit(6);c.stroke()   # 輪郭
    blade(c);c.set_source_rgb(*PAPER);c.fill()
    c.save();blade(c);c.clip();c.move_to(8,10);c.line_to(8,-470);c.curve_to(10,-540,18,-600,34,-650);c.line_to(-90,-650);c.line_to(-90,10);c.close_path();c.set_source_rgb(*SHADE);c.fill();c.restore()
    c.set_source_rgb(*INK);c.rectangle(-112,-6,224,50);c.fill()          # 鍔
    def grip():c.move_to(-54,40);c.line_to(54,40);c.line_to(60,280);c.line_to(-60,280);c.close_path()
    grip();c.fill();grip();c.clip();c.set_source_rgb(*wrap);c.rectangle(-70,186,140,58 if small else 48);c.fill()
    c.restore()
def draw(n):
    s=C.ImageSurface(C.FORMAT_RGB24,n,n);c=C.Context(s);c.scale(n/1024,n/1024);small=n<64
    c.set_source_rgb(*OCH);c.paint();c.rectangle(512,0,512,1024);c.set_source_rgb(*TEAL);c.fill()
    k=1.12 if small else 1.02;c.translate(512,512);c.scale(k,k);c.translate(-512,-530)
    knife(c,-1,BLUE,small);knife(c,1,RED,small)
    s.write_to_png(os.path.join(OUT,'icon.png' if n==180 else f'icon-{n}.png'))
for n in(32,180,192,1024):draw(n)
