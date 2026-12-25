import json,re,os,threading,http.server,functools,urllib.parse
from playwright.sync_api import sync_playwright
from PIL import Image
F=os.environ.get('FACE',os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/zdroj/cerny')
S='sg' if 'sedy' in F else 's'
strip=lambda s:re.sub(r'^export ','',re.sub(r"^import .*$",'',s,flags=re.M),flags=re.M)
js='\n'.join('{'+'' if 0 else strip(open(f'{F}/watchface/{n}.js').read()) for n in('jmeniny',))
m=strip(open(F+'/watchface/mesic.js').read()); i=strip(open(F+'/watchface/index.js').read())
js+="\nconst {faze,pristiUplnek}=(()=>{"+m+"\nreturn {faze,pristiUplnek}})();\n"+i
class H(http.server.SimpleHTTPRequestHandler):
    def do_GET(s):
        p=s.path.split('?')[0]
        b=js.encode() if p=='/bundle.js' else open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nahled.html'),'rb').read() if p=='/' else None
        if b is None:
            q=F+p
            if not os.path.exists(q): s.send_error(404); return
            b=open(q,'rb').read()
        s.send_response(200); s.send_header('Content-Type','text/javascript' if p.endswith('js') else 'text/html; charset=utf-8' if p=='/' else 'application/octet-stream' if p.endswith('ttf') else 'image/png'); s.end_headers(); s.wfile.write(b)
    def log_message(*a): pass
sv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=sv.serve_forever,daemon=True).start()
fc=lambda c,hi,lo,sr=(8,0),ss=(16,4):{"cityName":c,"forecastData":{"count":1,"data":[{"high":hi,"low":lo,"index":0}]},"tideData":{"count":1,"data":[{"sunrise":{"hour":sr[0],"minute":sr[1]},"sunset":{"hour":ss[0],"minute":ss[1]}}]}}
B=dict(cas=[2026,12,25,10,9],hybrid=64,teplota=2,ikona=0,kroky=4830,tep=72,baterie=86,budik="06:30",pocasi=fc('Praha',4,-1))
C={'zaklad':{},'bat10':dict(baterie=10),'bat11':dict(baterie=11),'bat3':dict(baterie=3,hybrid=20),'malo':dict(hybrid=18,cas=[2027,1,21,9,5],baterie=7,tep=148,kroky=12345,teplota=-12,ikona=6,pocasi=fc('Brandýs nad Labem',-8,-15,(7,49),(16,39))),
'leto':dict(cas=[2027,7,19,20,48],posun=120,teplota=31,ikona=3,hybrid=100,budik=None,kroky=0,pocasi=fc('Praha',34,19,(5,11),(21,2))),
'svatek':dict(cas=[2027,11,17,23,40],hybrid=25,ikona=28,teplota=0,tep=190),'aod':dict(aod=1),'aod2':dict(aod=1,cas=[2027,1,21,9,5],teplota=-12),
'nic':dict(noBio=1,hybrid=None,teplota=None,ikona=25,tep=0,budik=None,pocasi=None,baterie=100,kroky=20),'jedna':dict(hybrid=1,cas=[2027,3,29,0,0],posun=120,baterie=1)}
C.update({'odpojeno':dict(odpojeno=1),'odpojeno2':dict(odpojeno=1,teplota=-12,ikona=6,hybrid=18,pocasi=fc('Brandýs nad Labem',-8,-15)),'siroky':dict(cas=[2027,12,10,20,48]),'siroky2':dict(cas=[2027,12,10,23,0])})
if __name__=='__main__':
    os.makedirs('/tmp/fw/'+S,exist_ok=True)
    with sync_playwright() as p:
        br=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); ims=[]
        for n,o in C.items():
            pg=br.new_page(viewport={'width':480,'height':480}); lg=[]; pg.on('console',lambda m,l=lg:l.append(m.text)); pg.on('pageerror',lambda e,l=lg:l.append(str(e)))
            pg.goto(f'http://127.0.0.1:{sv.server_port}/#'+urllib.parse.quote(json.dumps({**B,**o})))
            r=pg.evaluate('kresli()'); print(n,r,lg); pg.screenshot(path=f'/tmp/fw/{S}/{n}.png'); ims.append(Image.open(f'/tmp/fw/{S}/{n}.png').convert('RGB')); pg.close()
        br.close()
    sh=Image.new('RGB',(1920,1920)); [sh.paste(im,(480*(k%4),480*(k//4))) for k,im in enumerate(ims)]; sh.save('/tmp/fw/stavy.png')
