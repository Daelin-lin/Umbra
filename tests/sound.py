"""Verifica la salida de Web Audio. Con --samples guarda extractos Opus en la carpeta indicada."""

import base64
import json
import os
import sys
from pathlib import Path

from local_server import serve
from playwright.sync_api import sync_playwright

TRACKS = [
    ("Menu", 1),
    ("Home", 0),
    ("Forest", 0),
    ("Forest", 3),
    ("Sanctuary", 2),
    ("prestada", 1),
    ("regreso", 3),
    ("ultimo", 0),
]
server = serve()
output = (
    Path(sys.argv[sys.argv.index("--samples") + 1]) if "--samples" in sys.argv else None
)
if output:
    output.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(channel=os.getenv("BROWSER", "chrome"))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/?start=Home")
    page.wait_for_function("()=>window.UMBRA?.scene.isActive('Home')")
    page.evaluate("""async()=>{
        const module=await import(location.origin+'/src/systems/AudioSystem.js');
        window.sound=module.AudioSystem;
    }""")
    assert page.evaluate("!sound.ready")
    page.keyboard.press("Shift")
    page.wait_for_function("()=>sound.ready && sound.ctx.state==='running'")
    assert page.evaluate("sound.theme==='Home'")
    page.evaluate("""()=>{
        UMBRA.loop.sleep();
        const ctx=sound.ctx;
        window.original=ctx;
        window.meter=ctx.createAnalyser();
        meter.fftSize=4096;
        sound.master.connect(meter);
        window.peak=()=>{
            const wave=new Float32Array(meter.fftSize);
            meter.getFloatTimeDomainData(wave);
            return wave.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
        };
    }""")
    page.wait_for_function("()=>peak()>0.001")
    page.keyboard.press("Shift")
    assert page.evaluate("sound.ctx===original")
    page.evaluate("sound.setEnabled(false)")
    page.wait_for_timeout(350)
    assert page.evaluate("peak()<0.00001 && sound.timer===null")
    page.evaluate("sound.setEnabled(true);sound.mix(true)")
    page.wait_for_timeout(350)
    assert page.evaluate("sound.music.gain.value<0.4")
    page.evaluate("sound.mix(false);sound.cycleMusic();sound.cycleMusic()")
    page.wait_for_timeout(600)
    assert page.evaluate("sound.musicMode===2 && sound.enabled")
    page.evaluate("sound.sfx('pick')")
    page.wait_for_timeout(55)
    assert page.evaluate("peak()>0.003")
    page.evaluate("sound.cycleMusic()")
    for theme, level in TRACKS:
        stats = page.evaluate(
            """async ([theme,level,save])=>{
            const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
            const chunks=[];
            let recorder,destination;
            if(save){
                sound.setEnabled(false);
                await wait(3000);
                destination=sound.ctx.createMediaStreamDestination();
                sound.master.connect(destination);
                recorder=new MediaRecorder(destination.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:128000});
                recorder.ondataavailable=e=>chunks.push(e.data);
                recorder.start();
            }
            sound.setScene(theme,level);
            if(save) sound.setEnabled(true);
            const start=sound.ctx.currentTime;
            const duration=save?11:1.25;
            if(save) sound.master.gain.setTargetAtTime(0,start+duration-0.6,0.09);
            let max=0,closing=false;
            while(sound.ctx.currentTime-start<duration){
                if(save && !closing && sound.ctx.currentTime-start>7 && ['prestada','regreso','ultimo'].includes(theme)){
                    sound.coda();
                    closing=true;
                }
                max=Math.max(max,peak());
                await wait(40);
            }
            if(save){
                const done=new Promise(resolve=>recorder.onstop=resolve);
                recorder.stop();
                await done;
                sound.master.disconnect(destination);
                destination.stream.getTracks().forEach(track=>track.stop());
                const reader=new FileReader();
                window.recorded=await new Promise(resolve=>{
                    reader.onload=()=>resolve(reader.result.split(',')[1]);
                    reader.readAsDataURL(new Blob(chunks));
                });
            }
            return {theme,level,max,steps:sound.index};
        }""",
            [theme, level, bool(output)],
        )
        assert 0.001 < stats["max"] < 1 and stats["steps"] >= 2, stats
        if output:
            (output / f"{theme}{level}.webm").write_bytes(
                base64.b64decode(page.evaluate("recorded"))
            )
        print(json.dumps(stats), flush=True)
    assert not errors, errors
    page.evaluate("sound.dispose()")
    assert page.evaluate("!sound.ready && !sound.timer")
    browser.close()
server.shutdown()
