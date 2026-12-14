import http.server as http
import json
import sys
import threading
from functools import partial
from pathlib import Path
from statistics import median

from local_server import Handler, serve
from playwright.sync_api import sync_playwright

server = serve()


def frames(page, port):
    page.add_init_script("""
        requestAnimationFrame(function check(){
            if (!window.UMBRA?.scene?.isActive('Menu')) return requestAnimationFrame(check);
            window.menuMs = performance.now();
            window.menuRequests = performance.getEntriesByType('resource').length;
        });
    """)
    page.goto(f"http://127.0.0.1:{port}/")
    page.wait_for_function("() => window.menuMs > 0")
    if "--audio" in sys.argv:
        page.keyboard.press("Shift")
        assert page.evaluate("""async()=>{
            const {AudioSystem}=await import(location.origin+'/src/systems/AudioSystem.js');
            return AudioSystem.ready && AudioSystem.enabled;
        }""")
    page.wait_for_timeout(1100)
    page.evaluate("""()=>{
        UMBRA_STATE.setFlag('forestIntro');
        UMBRA_STATE.setFlag('pactMet');
        UMBRA_STATE.setFlag('pact');
        UMBRA_STATE.data.corruption=5;
        UMBRA.scene.getScene('Menu').scene.start('Forest');
    }""")
    page.wait_for_function("() => window.UMBRA_STATE.world?.atmo?.mimics.length===2")
    page.wait_for_timeout(1200)
    if "--slow" in sys.argv:
        page.context.new_cdp_session(page).send(
            "Emulation.setCPUThrottlingRate", {"rate": 20}
        )
    # Instrumentar solo en una ejecución separada para no sesgar la medición de FPS.
    if "--webgl" in sys.argv:
        page.evaluate("""()=>{
            const gl=UMBRA.renderer.gl;
            window.drawCalls={};
            for(const name of ['bufferSubData','blendFunc','drawArrays','drawElements']){
                const original=gl[name].bind(gl);
                drawCalls[name]=0;
                gl[name]=(...args)=>{
                    drawCalls[name]++;
                    return original(...args);
                };
            }
        }""")
    return page.evaluate("""()=>new Promise(resolve=>{
        const w=UMBRA_STATE.world, start=performance.now(), times=[];
        const x=w.player.x;
        if(window.drawCalls) for(const name in drawCalls) drawCalls[name]=0;
        let last=start, cpu=0, before, sorts=0;
        function begin(){
            before=performance.now();
        }
        UMBRA.events.on('prestep',begin);
        const queue=w.children.queueDepthSort.bind(w.children);
        w.children.queueDepthSort=()=>{sorts++;queue()};
        w.keys.D.isDown=true;
        function sample(){
            const now=performance.now();
            if(before!==undefined) cpu+=now-before;
            times.push(now-last);
            last=now;
            if(now-start<4000) return;
            UMBRA.events.off('postrender',sample);
            UMBRA.events.off('prestep',begin);
            w.children.queueDepthSort=queue;
            times.sort((a,b)=>a-b);
            resolve({menuMs,menuRequests,frames:times.length,calls:window.drawCalls,renderer:UMBRA.renderer.type,
                fps:times.length*1000/(now-start),p95:times[Math.ceil(times.length*.95)-1],
                distance:w.player.x-x,stepMs:cpu/times.length,depthRequests:sorts});
        }
        UMBRA.events.on('postrender',sample);
    })""")


with sync_playwright() as p:
    browser = p.chromium.launch(channel="chrome")
    ports = {"current": server.server_port}
    if "--baseline" in sys.argv:
        root = Path(sys.argv[sys.argv.index("--baseline") + 1]).resolve()
        assert (root / "index.html").is_file()
        baseline = http.ThreadingHTTPServer(
            ("127.0.0.1", 0), partial(Handler, directory=str(root))
        )
        threading.Thread(target=baseline.serve_forever, daemon=True).start()
        ports["baseline"] = baseline.server_port
    if "--frames" in sys.argv:
        for trial in range(1 if "--webgl" in sys.argv else 4):
            order = list(ports) if trial % 2 else list(reversed(ports))
            for version in order:
                page = browser.new_page(viewport={"width": 960, "height": 540})
                result = frames(page, ports[version])
                assert result["distance"] > 0
                print(json.dumps(dict(version=version, **result)), flush=True)
                page.close()
    else:
        for trial in range(3):
            page = browser.new_page(viewport={"width": 960, "height": 540})
            session = page.context.new_cdp_session(page)
            page.goto(f"http://127.0.0.1:{server.server_port}/?start=Forest")
            page.wait_for_function("() => window.UMBRA_STATE?.world?.atmo")
            stats = page.evaluate("""() => {
            const coldMs = performance.now();
            UMBRA.loop.sleep();
            const world = UMBRA_STATE.world;
            const sky = world.atmo;
            sky.updateShades(3);
            sky.whisperAt = Infinity;
            window.runBatch = (count, moving) => {
                const start = performance.now();
                for (let i=0; i<count; i++) {
                    world.player.x = moving ? 240 + i % 160 : 360;
                    world.player.y = 216;
                    world.updateShadows();
                    world.updateInteract(false);
                    sky.update(i*16,16);
                }
                return performance.now()-start;
            };
            runBatch(500,true);
            runBatch(500,false);
            return {coldMs,resources:performance.getEntriesByType("resource").length};
        }""")
            for mode in ["idle", "moving"]:
                samples = []
                for _ in range(5):
                    session.send("HeapProfiler.collectGarbage")
                    samples.append(
                        page.evaluate(
                            "moving => runBatch(2000,moving)", mode == "moving"
                        )
                    )
                stats[mode] = median(samples)
            session.send("HeapProfiler.collectGarbage")
            stats["heap"] = session.send("Runtime.getHeapUsage")["usedSize"]
            stats["trail"] = page.evaluate("""() => {
            const sky = UMBRA_STATE.world.atmo;
            const samples = () => sky.history ?? sky.mimics.flatMap(m => m.trail);
            const seen = new Set(samples());
            const retained = seen.size;
            for (let i=0; i<2000; i++) {
                sky.update(i*16,16);
                for (const sample of samples()) seen.add(sample);
            }
            return { retained, created: seen.size - retained };
        }""")
            print(json.dumps(stats), flush=True)
            page.close()
    browser.close()
