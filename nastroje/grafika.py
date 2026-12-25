import cairocffi as cairo, math, os, re, subprocess, json
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
from PIL import Image
import numpy as np
OUT=os.environ.get('FACE',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/zdroj/cerny')+'/assets/balance2/'; SEDA='sedy' in OUT; T='/tmp/fw/'; os.makedirs(T,exist_ok=True)
VF=os.environ.get('ROBOTO') or '/usr/share/fonts/truetype/google-fonts/ofl/roboto/Roboto[wdth,wght].ttf'
RES=os.environ['IKONY'].rstrip('/')+'/' # slozka res/drawable projektu HodinyPocasi
def font(w):
    p=f'{T}R{w}.ttf'
    if not os.path.exists(p):
        f=TTFont(VF); instantiateVariableFont(f,{'wght':w,'wdth':100},inplace=True); f.save(p)
    return p
from PIL import ImageFont, ImageDraw
def F(w,s): return ImageFont.truetype(font(w),s)
def adv(w,s,ch): return F(w,1000).getlength(ch)*s/1000
# --- pisma pro texty (ceska sada)
chars=''.join(chr(c) for c in range(32,127))+'°−–·…áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽäöüßÄÖÜąćęłńśźżĄĆĘŁŃŚŹŻľĺŕôĽĹŔÔőűŐŰàâçèêëîïñòùûøåæ'
for w,n in((400,'text'),(500,'silne')):
    f=TTFont(font(w)); o=subset.Options(); o.name_IDs=['*']; o.layout_features=['kern','mark','mkmk','ccmp']; s=subset.Subsetter(o); s.populate(text=chars); s.subset(f); f.save(OUT+f'fonts/{n}.ttf')
# --- pismena jako obrazky: vyska H, ucari na H-3
def glyphs(prefix,w,size,items,color=(255,255,255)):
    H=math.ceil(size*.74)+6; f=F(w,size); r={}
    for name,ch in items.items():
        W=max(4,round(adv(w,size,ch))); a=Image.new('L',(W,H),0)
        ImageDraw.Draw(a).text((0,H-3),ch,font=f,fill=255,anchor='ls')
        im=Image.new('RGBA',(W,H),color+(0,)); im.putalpha(a); im.save(f'{OUT}{prefix}_{name}.png'); r[name]=W
    return {'h':H,'base':H-3,'w':r}
D={str(i):str(i) for i in range(10)}
M={}
M['cas']=glyphs('cas',400,114,{**D,'dvojtecka':':'})
M['noc']=glyphs('noc',400,114,{**D,'dvojtecka':':'},(200,208,218))
M['teplota']=glyphs('teplota',300,58,{**D,'minus':'−','stupen':'°','neni':'--'})
M['nocteplota']=glyphs('nocteplota',400,28,{**D,'minus':'−','stupen':'°','neni':'--'},(169,184,201))
M['hybrid']=glyphs('hybrid',500,26,{**D,'neni':'--'})
M['kroky']=glyphs('kroky',500,22,{**D,'neni':'--'})
M['tep']=glyphs('tep',500,28,{**D,'neni':'--'})
M['baterie']=glyphs('baterie',500,23,{**D,'procento':'%','neni':'--'})
M['budik']=glyphs('budik',400,26,{**D,'dvojtecka':':'})
g=glyphs('budik',400,26,{'neni':'--:--'},(158,172,190) if SEDA else (110,124,142)); M['budik']['w'].update(g['w'])
M['datum']={c:round(adv(500,26,c),2) for c in '0123456789. '}
M['dny']=[round(adv(500,26,d),2) for d in ['pondělí','úterý','středa','čtvrtek','pátek','sobota','neděle']]
# --- SVG ikony z widgetu
def vd(name):
    x=open(RES+name+'.xml').read(); out=[]; defs=[]
    for m in re.finditer(r'<path(.*?)(/>|</path>)',x,re.S):
        b=m.group(0); g=lambda k:(re.search(k+r'="([^"]+)"',b) or [None,None])[1]
        fill=g('android:fillColor') or 'none'
        if '<gradient' in b:
            i=len(defs); defs.append(f'<linearGradient id="g{i}" gradientUnits="userSpaceOnUse" x1="{g("startX")}" y1="{g("startY")}" x2="{g("endX")}" y2="{g("endY")}"><stop offset="0" stop-color="{g("startColor")}"/><stop offset="1" stop-color="{g("endColor")}"/></linearGradient>'); fill=f'url(#g{i})'
        if len(fill)==9: fill='#'+fill[3:]
        st=g('strokeColor'); s=f' stroke="{st}" stroke-width="{g("strokeWidth")}" stroke-linecap="round" stroke-linejoin="round"' if st else ''
        out.append(f'<path d="{g("pathData")}" fill="{fill}"{s}/>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs>{"".join(defs)}</defs>{"".join(out)}</svg>'
def svg(src,size,name):
    p=T+'x.svg'; open(p,'w').write(src); subprocess.run(['rsvg-convert','-w',str(size),'-h',str(size),p,'-o',name],check=True)
for n in ['sun','partly_day','partly_night','moon','cloud','drizzle','rain','snow','sleet','fog','storm']: svg(vd('w_'+n),66,f'{OUT}w_{n}.png')
BOLT='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28"><path d="M16.5,2 L5.5,16 L12.5,16 L10.8,26 L22.5,11.8 L15.2,11.8 z" fill="%s"/></svg>'
svg(BOLT%'#C9A6FF',24,OUT+'blesk.png'); svg(BOLT%'#FF9166',24,OUT+'blesk_malo.png')
AL='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><path d="M10,26 a14,14 0 1 1 28,0 a14,14 0 1 1 -28,0 z M24,18 L24,26 L29,30 M5,13 L13,6 M43,13 L35,6" fill="none" stroke="%s" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
svg(AL%'#C3CDDA',24,OUT+'zvonek.png'); svg(AL%('#9EACBE' if SEDA else '#6E7C8E'),24,OUT+'zvonek_neni.png')
SHOE='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M2,16 L2,6 C4.5,8.5 7.5,8 9,5 L14.5,11 C17,13 22,12.5 22,17 L22,19.5 L2,19.5 z" fill="#6FDCAB"/></svg>'
HEART='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12,20.5 C5,15.5 2.5,12 2.5,8.5 A4.8,4.8 0 0 1 12,6.8 A4.8,4.8 0 0 1 21.5,8.5 C21.5,12 19,15.5 12,20.5 z" fill="#FF8D7A"/></svg>'
BAT='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="2" y="7" width="17" height="10" rx="2.5" fill="none" stroke="#8FD0FF" stroke-width="2"/><rect x="4.5" y="9.5" width="10" height="5" fill="#8FD0FF"/><path d="M21.8,10.5 L21.8,13.5" stroke="#8FD0FF" stroke-width="2" stroke-linecap="round"/></svg>'
# --- kresleni
def hx(h): return tuple(int(h[i:i+2],16)/255 for i in(1,3,5))
def surf(w,h): s=cairo.ImageSurface(cairo.FORMAT_ARGB32,w,h); return s,cairo.Context(s)
def toimg(s):
    s.flush(); w,h=s.get_width(),s.get_height(); a=np.frombuffer(bytes(s.get_data()),np.uint8).reshape(h,s.get_stride(),-1).reshape(h,w,4).astype(np.float32)
    al=a[...,3:4]; rgb=np.where(al>0,a[...,:3]*255/np.maximum(al,1),0)
    return Image.fromarray(np.concatenate([rgb[...,::-1],al],-1).round().clip(0,255).astype(np.uint8),'RGBA')
def arc(c,cx,cy,r,a,b,lw,col,cap=cairo.LINE_CAP_ROUND): # uhly od 12 h po smeru
    c.new_path(); c.set_line_width(lw); c.set_line_cap(cap); c.set_source_rgb(*hx(col)); c.arc(cx,cy,r,math.radians(a-90),math.radians(b-90)); c.stroke()
def disc(c,cx,cy,r,col): c.new_path(); c.set_source_rgb(*hx(col)); c.arc(cx,cy,r,0,7); c.fill()
def paste(c,src,size,x,y):
    n=T+'p.png'; svg(src,size*1,n); s=cairo.ImageSurface.create_from_png(n); c.set_source_surface(s,x,y); c.paint()
# V tmave casti je jen modra: displej pri nejnizsim jasu jinak odstiny zkresli do zelena.
def barva(y): return (70,86,105) if SEDA else (0,0,0) # ciste cerna, prechod by ve tme delal pruh
grad=np.zeros((480,480,3),np.uint8)
for y in range(480): grad[y]=np.round(barva(y))
yy,xx=np.mgrid[0:480,0:480]; ven=np.hypot(xx+.5-240,yy+.5-240)>241
z=np.dstack([grad,np.where(ven,0,255).astype(np.uint8)]); z[ven]=0; bg=Image.fromarray(grad)
s,c=surf(480,480)
paste(c,vd('w_sunrise'),38,43,172)
STEP=(144,394,86,7); HR=(240,420,92,8); BT=(336,394,86,7)
for (cx,cy,Di,w),f in((STEP,'#142b23'),(HR,'#331e1d'),(BT,'#172a3a')): disc(c,cx,cy,Di/2-w-3,f)
r=HR[2]/2-HR[3]/2-.5; L=280/5
for k,col in enumerate(['#6b3b36','#8f4b43','#b45f53','#db7767','#FF8D7A']): arc(c,HR[0],HR[1],r,-140+k*L+(2.5 if k else 0),-140+(k+1)*L-(2.5 if k<4 else 0),HR[3],col,cairo.LINE_CAP_BUTT)
paste(c,SHOE,24,132,370); paste(c,HEART,26,227,392); paste(c,BAT,24,324,370)
prv=toimg(s); prv.crop((40,168,84,214)).save(OUT+'slunce.png'); prv.crop((104,352,376,468)).save(OUT+'ukazatele.png')
M['tepR']=r
# tecka tepu
s,c=surf(16,16); disc(c,8,8,7.2,'#10161f'); disc(c,8,8,5.2,'#ffffff'); toimg(s).save(OUT+'tecka.png')
# baterie 24 tecek
for k in range(25):
    s,c=surf(86,86); rr=86/2-7/2-.5
    for i in range(24):
        a=math.radians(i*15); disc(c,43+rr*math.sin(a),43-rr*math.cos(a),3.5,'#8FD0FF' if i<k else ('#2A3A4C' if SEDA else '#2c4c66'))
    toimg(s).save(f'{OUT}bat_{k}.png')
# mesic: faze 0..29 (0 nov, 15 uplnek)
for k in range(30):
    s,c=surf(38,38); q=17.5; disc(c,19,19,q,'#39445A'); ph=k/30*2*math.pi; lit=(1-math.cos(ph))/2; x=q*abs(1-2*lit)
    c.save(); 
    if k>15: c.translate(38,0); c.scale(-1,1)
    if lit>.004:
        c.new_path(); c.arc(19,19,q,-math.pi/2,math.pi/2)
        c.save(); c.translate(19,19); c.scale(max(x,.01)/q,1)
        (c.arc if lit>.5 else c.arc_negative)(0,0,q,math.pi/2,-math.pi/2 if lit<=.5 else 3*math.pi/2)
        c.restore(); c.close_path(); c.set_source_rgb(*hx('#F6E3A1')); c.fill()
    c.restore(); toimg(s).save(f'{OUT}mesic_{k}.png')
# maly HybridCharge: oranzova cast oblouku 1..25, jen mezikruzi
X0,Y0,W,H=8,116,60,250; 
yy,xx=np.mgrid[Y0:Y0+H,X0:X0+W]; d=np.hypot(xx+.5-240,yy+.5-240); mask=((d>214)&(d<230))
for v in range(1,26):
    s,c=surf(480,480); bg.save(T+'bg.png'); si=cairo.ImageSurface.create_from_png(T+'bg.png'); c.set_source_surface(si,0,0); c.paint()
    arc(c,240,240,222,-120,120,10,'#2A3646' if SEDA else '#486078'); arc(c,240,240,222,-120,-120+2.4*v,10,'#FF9166')
    im=np.asarray(toimg(s).crop((X0,Y0,X0+W,Y0+H))).copy(); im[...,3]=np.where(mask,255,0); im[~mask]=0
    Image.fromarray(im,'RGBA').save(f'{OUT}malo_{v}.png')
Image.new('RGBA',(W,H),(0,0,0,0)).save(OUT+'malo_ne.png')
Image.new('RGBA',(40,40),(0,0,0,0)).save(OUT+'pruhledne.png')
print(json.dumps(M,ensure_ascii=False)) # sirky pisma pro index.js
# slaba baterie: cely ukazatel cerveny vcetne ikony, prekryje modry podklad v pozadi
BATL=BAT.replace('#8FD0FF','#FF5A52').replace('width="10" height="5"','width="3.2" height="5"')
for k in range(3):
    s,c=surf(86,86); rr=86/2-7/2-.5; disc(c,43,43,33.6,'#3d1417')
    for i in range(24):
        a=math.radians(i*15); disc(c,43+rr*math.sin(a),43-rr*math.cos(a),3.5,'#FF5A52' if i<k else '#6b2529')
    paste(c,BATL,24,31,19); toimg(s).save(f'{OUT}bat_malo_{k}.png')
# odpojeny telefon: telefon preskrtnuty carou, ukaze se jen bez spojeni
PH='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><defs><mask id="m"><rect width="32" height="32" fill="#fff"/><path d="M4,5 L28,29" stroke="#000" stroke-width="7.5" stroke-linecap="round"/></mask></defs><g mask="url(#m)"><rect x="9" y="3" width="14" height="26" rx="3.5" fill="none" stroke="#FF6A5E" stroke-width="2.8"/><path d="M14.5,24.6 L17.5,24.6" stroke="#FF6A5E" stroke-width="2.4" stroke-linecap="round"/></g><path d="M4,4 L28,28" stroke="#FF6A5E" stroke-width="2.8" stroke-linecap="round"/></svg>'
svg(PH,32,OUT+'odpojeno.png')
