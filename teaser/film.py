import sys,base64,io,subprocess,os,time
from playwright.sync_api import sync_playwright
mode=sys.argv[1]; seed=sys.argv[2]; stills=[float(x) for x in sys.argv[3:]]
N=int(38.9*30)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096']); pg=b.new_page(viewport={'width':1920,'height':1080}); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    pg.add_init_script(open('init.js').read().replace('SEED',seed)); pg.goto('file:///home/claude/m/tz/jeu.html'); pg.wait_for_function('ready'); pg.evaluate("document.fonts.load('40px \"Jersey 10\"')")
    pg.add_script_tag(content=open('film.js').read()); pg.evaluate("audio()")
    want={round(x*30) for x in stills}
    if mode=='film': ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','mjpeg','-framerate','30','-i','-','-c:v','libx264','-preset','medium','-crf','17','-pix_fmt','yuv420p','-color_range','tv','v_tmp.mp4'],stdin=subprocess.PIPE)
    t=time.time()
    for f in range(N):
        near=mode=='film' or any(0<=w-f<=3 for w in want)
        d=pg.evaluate("([s,o])=>{SKIP=s;avance(0);if(o){image(1920,1080);return OUT.toDataURL('image/jpeg',.94)}}",[0 if near else 1, mode=='film' or f in want])
        if d:
            j=base64.b64decode(d.split(',')[1])
            if mode=='film': ff.stdin.write(j)
            else: open('st_%04d.jpg'%f,'wb').write(j)
        if f%150==0: print(f,round(time.time()-t),flush=True)
    if mode=='film':
        ff.stdin.close(); assert ff.wait()==0; os.rename('v_tmp.mp4','v.mp4')
    print(er[:3],pg.evaluate("bilanT()"),flush=True)
    a=pg.evaluate("""async()=>{const B=await OCX.startRendering(),n=B.length,o=new Int16Array(n*2);let pk=0;for(let c=0;c<2;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++){pk=Math.max(pk,Math.abs(d[i]))}}const k=pk>.97?.97/pk:1;for(let c=0;c<2;c++){const d=B.getChannelData(c);for(let i=0;i<n;i++)o[i*2+c]=d[i]*k*32767}window.WV=new Uint8Array(o.buffer);return[pk,WV.length]}"""); print('audio',a)
    with open('a.raw','wb') as g:
        for i in range(0,a[1],3000000): g.write(base64.b64decode(pg.evaluate("i=>{const u=WV.subarray(i,i+3000000);let s='';for(let k=0;k<u.length;k+=32768)s+=String.fromCharCode.apply(null,u.subarray(k,k+32768));return btoa(s)}",i)))
    subprocess.run('ffmpeg -y -loglevel error -f s16le -ar 44100 -ac 2 -i a.raw a.wav',shell=True,check=True)
