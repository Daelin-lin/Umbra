import os

from local_server import serve
from playwright.sync_api import sync_playwright

server = serve()
with sync_playwright() as p:
    b = p.chromium.launch(channel=os.getenv("BROWSER", "chrome"))
    page = b.new_page(viewport={"width": 960, "height": 540})
    errors = []
    page.on(
        "response",
        lambda r: (
            errors.append(r.url)
            if r.status >= 400 and not r.url.endswith("/favicon.ico")
            else None
        ),
    )
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on(
        "console",
        lambda e: (
            errors.append(e.text) if e.type == "error" and "404" not in e.text else None
        ),
    )
    url = f"http://127.0.0.1:{server.server_port}/"

    def wait_until(expression, arg=None, timeout=8000):
        for _ in range(timeout // 50):
            if page.evaluate(expression, arg):
                return
            page.wait_for_timeout(50)
        raise AssertionError((expression, errors))

    def visit(suffix, scene):
        page.goto(url + suffix)
        wait_until("key=>window.UMBRA?.scene?.isActive(key)", arg=scene, timeout=8000)
        page.wait_for_timeout(800)
        page.evaluate("""async()=>{
            const module=await import(location.origin+'/src/systems/AudioSystem.js');
            window.sound=module.AudioSystem;
        }""")

    visit("", "Menu")
    print(
        page.evaluate(
            "[Phaser.VERSION,document.querySelector('canvas').width, performance.getEntriesByType('resource').length]"
        )
    )
    assert page.locator("canvas").evaluate("el=>el.width===480 && el.height===270")
    page.keyboard.press("Enter")
    page.wait_for_timeout(900)
    print(page.evaluate("UMBRA.scene.getScenes(true).map(s=>s.scene.key)"))
    assert page.evaluate("UMBRA.scene.isActive('Slots')")
    page.keyboard.press("ArrowUp")
    wait_until("UMBRA.scene.getScene('Slots').sel===2")
    page.wait_for_timeout(200)
    page.keyboard.press("s")
    wait_until("UMBRA.scene.getScene('Slots').sel===0")
    page.evaluate("""()=>{
        const ui=UMBRA.scene.getScene('UI');
        ui.say({w:'nira',t:'Hola'}).then(()=>ui.choose('Prueba',[{label:'A'},{label:'B',disabled:true},{label:'C'}],{cancel:true})).then(i=>window.choice=i)
    }""")
    wait_until("UMBRA.scene.getScene('UI').mode==='dialogue'")
    assert page.evaluate("UMBRA.scene.getScene('UI').dName.text") == "Nira"
    wait_until("!UMBRA.scene.getScene('UI').typing")
    page.keyboard.press("Enter")
    wait_until("UMBRA.scene.getScene('UI').mode==='choice'")
    page.keyboard.press("ArrowDown")
    page.wait_for_timeout(100)
    page.keyboard.press("Enter")
    wait_until("window.choice===2")
    page.evaluate(
        "()=>{UMBRA.scene.getScene('UI').info('Panel',['Texto']).then(()=>window.infoClosed=true)}"
    )
    page.keyboard.press("Enter")
    wait_until("window.infoClosed===true")
    page.evaluate(
        "()=>{UMBRA.scene.getScene('UI').openJournal().then(()=>window.journalClosed=true)}"
    )
    page.keyboard.press("Escape")
    wait_until("window.journalClosed===true")

    visit("?start=Home", "Home")
    wait_until("UMBRA_STATE.world.ui.mode==='dialogue'")
    assert page.evaluate("""()=>{
        const children=UMBRA_STATE.world.children.list;
        const fire=children.find(c=>c.texture?.key==='hearth');
        const sparks=children.find(c=>c.maxParticles===8);
        window.firstFrame=fire.frame.name;
        return fire.anims.isPlaying && fire.anims.currentAnim.frames.length===8
            && sparks.getAliveParticleCount()>0 && sparks.getAliveParticleCount()<=8;
    }""")
    wait_until(
        "UMBRA_STATE.world.children.list.find(c=>c.texture?.key==='hearth').frame.name!==window.firstFrame"
    )
    assert page.evaluate("""()=>{
        const p=UMBRA_STATE.world.player, b=p.body;
        return p.width===36 && p.height===51 && b.width===8 && b.height===5
            && b.offset.x===14 && b.offset.y===46 && Math.abs(b.bottom-p.y)<0.01;
    }""")
    # Comprobar los cuadros reales, incluidas las zonas de apoyo y la estabilidad del rostro.
    page.evaluate("""()=>{
        for(const key of ['brother_gen', ...[0,1,2,3,4].map(n=>'protagonist_m'+n)]){
            const tex=UMBRA.textures.get(key);
            const ctx=tex.getSourceImage().getContext('2d');
            for(const dir of ['left','right']){
                const clip=UMBRA.anims.get(key+'_walk_'+dir);
                if(clip.frames.length!==8) throw Error('Ciclo lateral incompleto')
                const faces=new Set(), steps=new Set();
                for(const {frame:f} of clip.frames){
                    const {cutX:x,cutY:y,width:w,height:h}=f;
                    const pixels=ctx.getImageData(x,y,w,h).data;
                    const top=Math.floor(pixels.findIndex((v,i)=>i%4===3 && v>0)/(4*w));
                    const contact=pixels.slice(-4*w).some((v,i)=>i%4===3 && v>0);
                    if(!contact || top<0 || top>3) throw Error('Apoyo o altura incorrectos')
                    faces.add(ctx.getImageData(x+Math.floor(w/3),y+top,Math.floor(w/3),Math.floor(h/3)).data.join())
                    steps.add(pixels.slice(-4*w*8).join())
                }
                if(faces.size!==1 || steps.size!==8) throw Error(key+' '+dir+' caras '+faces.size+' pasos '+steps.size)
            }
        }
    }""")
    page.keyboard.press("t")
    wait_until("sound.ready && sound.dialogue && sound.theme==='Home'")
    wait_until("UMBRA_STATE.world.ui.instant && !UMBRA_STATE.world.ui.typing")
    assert page.evaluate(
        "UMBRA_STATE.world.ui.dText.text===UMBRA_STATE.world.ui.fullText"
    )
    for _ in range(35):
        if page.evaluate("UMBRA_STATE.flag('homeIntro')"):
            break
        page.keyboard.press("Enter")
        page.wait_for_timeout(65)
    wait_until("!UMBRA_STATE.world.inputBlocked()")
    assert page.evaluate("UMBRA_STATE.world.ui.hintT.text.includes('carta')")
    assert page.evaluate("!sound.dialogue")
    page.keyboard.press("m")
    wait_until("!sound.enabled && sound.timer===null")
    page.keyboard.press("m")
    wait_until("sound.enabled && sound.timer!==null")
    page.keyboard.press("Escape")
    wait_until("UMBRA_STATE.world.ui.mode==='choice'")
    for _ in range(5):
        page.keyboard.press("ArrowDown")
    page.keyboard.press("Enter")
    wait_until("!UMBRA_STATE.world.ui.guided && UMBRA_STATE.world.ui.mode==='choice'")
    page.keyboard.press("Escape")
    wait_until("!UMBRA_STATE.world.inputBlocked()")
    assert page.evaluate("UMBRA_STATE.world.ui.hintT.text.includes('Explora')")
    page.evaluate(
        "async()=>{UMBRA_STATE.activeSlot=1; await UMBRA_STATE.world.goto('Forest',10)}"
    )
    slot = page.evaluate("JSON.parse(localStorage.umbra_slot_1)")
    print(slot["scene"], slot["chapter"], slot["pos"], errors)
    assert (
        not errors
        and slot["scene"] == "Forest"
        and slot["chapter"] == 2
        and slot["pos"] is None
    )

    visit("", "Menu")
    page.evaluate("UMBRA.scene.getScene('Menu').loadSlot(1)")
    wait_until("UMBRA_STATE.world?.scene.key==='Forest'")
    page.evaluate(
        "()=>{const w=UMBRA_STATE.world;w.enc=true;w.leaving=true;w.scene.restart({fromLoad:true})}"
    )
    wait_until("UMBRA_STATE.world?.enc===false && !UMBRA_STATE.world.leaving")
    page.evaluate("""()=>{
        const s=UMBRA_STATE;
        Object.assign(s.data.flags,{forestIntro:true,pact:true,pactMet:true});
        s.data.pos={x:666,y:226};
        s.data.bond=2;
        s.data.corruption=4;
        s.world.scene.restart({fromLoad:true});
    }""")
    wait_until(
        "UMBRA_STATE.world?.player?.x===666 && UMBRA_STATE.world.ui.hintT.text.includes('espinas')"
    )
    assert page.evaluate("""()=>{
        const w=UMBRA_STATE.world;
        return w.player.y===226 && w.scene.key==='Forest' && UMBRA_STATE.data.chapter===2
            && w.prompt.text.includes('[E]') && w.prompt.text.includes('[Q]');
    }""")
    assert page.evaluate("!UMBRA_STATE.world.ui.children.getByName('chapter-title')")
    page.keyboard.press("q")
    wait_until("UMBRA_STATE.world.ui.mode==='choice'")
    for _ in range(6):
        assert page.evaluate("""()=>{
            const box=UMBRA_STATE.world.ui.box;
            const texts=box.list.filter(t=>t.type==='Text');
            return texts.some(t=>t.text.includes('límite')) && texts.some(t=>t.text.includes('vínculo -1'))
                && texts.every(t=>box.y+t.y>=0 && box.y+t.y+t.height<=188 && box.x+t.x+t.width<=480);
        }""")
        page.keyboard.press("ArrowDown")
    page.keyboard.press("Escape")
    wait_until("!UMBRA_STATE.world.inputBlocked()")
    assert page.evaluate(
        "UMBRA_STATE.kept().length===6 && UMBRA_STATE.corruption===4 && !UMBRA_STATE.flag('barrierOpen')"
    )
    assert page.evaluate("!UMBRA_STATE.world.ui.children.getByName('chapter-title')")
    assert page.evaluate("""()=>{
        const w=UMBRA_STATE.world;
        const glow=w.atmo.backlight;
        return glow.alpha>0 && glow.x===w.player.x && glow.y===w.player.y-w.player.height/2;
    }""")
    # Comparar la nueva capa con la profundidad original en ambos extremos del mapa.
    page.evaluate("""() => {
        const w=UMBRA_STATE.world;
        w.ui.hint('Prueba');
        if(!w.ui.hintT.visible || !w.ui.hintBg.visible) throw Error('Aviso oculto');
        w.ui.hint(null);
        if(w.ui.hintT.visible || w.ui.hintBg.visible) throw Error('Aviso vacío visible');
        w.scene.setVisible(false, 'UI');
        w.cameras.main.stopFollow().resetFX();
        w.scene.pause();
    }""")
    wait_until("UMBRA.scene.isPaused('Forest')")
    assert page.evaluate("""async () => {
        const w=UMBRA_STATE.world;
        if(w.eyes.length!==14) return false;
        const layer=w.eyes[0].depth;
        const visible=new Set([...w.eyes,...w.trees,w.bgB]);
        for(const child of w.children.list) child.visible=visible.has(child);
        w.bgB.setAlpha(1);
        const capture=()=>new Promise(resolve=>{
            UMBRA.events.once('postrender',()=>resolve(UMBRA.canvas.toDataURL()));
        });
        for(const scroll of [0,240,480]){
            w.cameras.main.setScroll(scroll,0);
            for(const eye of w.eyes) eye.setAlpha(0);
            const dark=await capture();
            for(const alpha of [0.7,1]){
                w.eyes.forEach((eye,i)=>eye.setAlpha(alpha).setDepth(w.trees[i>>1].depth+1));
                const original=await capture();
                for(const eye of w.eyes) eye.setDepth(layer);
                if(original===dark || original!==await capture()) return false;
            }
        }
        return true;
    }""")
    visit("?start=desconocida", "Menu")
    page.evaluate("localStorage.clear()")
    for ending, choices in [
        ("prestada", [1, 0, 0]),
        ("regreso", [2]),
        ("ultimo", [0, 0]),
    ]:
        visit("", "Menu")
        page.keyboard.press("Shift")
        wait_until("sound.ready && sound.theme==='Menu'")
        page.evaluate("""()=>{
            const ui=UMBRA.scene.getScene('UI')
            const ending=UMBRA.scene.getScene('Ending')
            const fx=ending.fx.bind(ending)
            ending.fx=async name=>{
                await fx(name)
                for(const actor of ending.tab) {
                    const key=actor.texture?.key
                    if(key==='brother_gen' && actor.displayHeight!==42) throw Error('Escala de Teo')
                    if((key?.startsWith('protagonist_m') || key==='entity_s4') && actor.displayHeight!==51)
                        throw Error('Escala de Nira o su doble')
                }
                if(name!=='home') return
                const sprites=ending.tab.filter(o=>o.groundShadow)
                if(!sprites.length || sprites.some(o=>o.x!==o.groundShadow.x)) throw Error('Sombra desfasada')
                if(!ending.tab.some(o=>o.texture?.key==='hearth')) throw Error('Falta la chimenea')
            }
            const sleep=ending.sleep.bind(ending)
            ending.sleep=ms=>sleep(ms/8)
            ui.say=ui.banner=async()=>{}
            ui.choose=async(_,options)=>{
                if(UMBRA.scene.isActive("Ending")){
                    const menu=options.findIndex(o=>o.label==='Volver al menú')
                    if(menu<0) throw Error("Sin salida al menú")
                    const icons=ending.tab.filter(o=>o.texture?.key.startsWith('icon_'))
                    const gold=icons.filter(o=>o.texture.key.endsWith('_gold'))
                    if(icons.length!==6 || gold.length!==UMBRA_STATE.kept().length) throw Error('Recuerdos incorrectos')
                    if(ending.children.list.some(o=>o.texture?.key==='hearth')) throw Error('Chimenea residual')
                    const texts=ending.tab.filter(o=>o.type==='Text')
                    if(texts.some(o=>o.width>480)) throw Error('Texto final recortado')
                    if(sound.theme!==ending.endId) throw Error('Tema de final incorrecto')
                    window.reachedCard=true
                    return menu
                }
                const i=window.answers.shift()
                if(!options[i] || options[i].disabled) throw Error('Opción inválida '+i)
                return i
            }
            UMBRA.scene.getScene('Menu').scene.start('Home')
        }""")

        def run_scene(name, answers, body):
            wait_until(
                "name=>UMBRA_STATE.world?.scene.key===name", arg=name, timeout=6000
            )
            assert page.evaluate(
                "key=>sound.theme===key && sound.level===UMBRA_STATE.atmoLevel()",
                arg=name,
            )
            page.evaluate(
                "async answers=>{window.answers=answers;const w=UMBRA_STATE.world;w.sleep=async()=>{};"
                + body
                + ";if(answers.length)throw Error('Sobran respuestas')}",
                answers,
            )

        if ending == "prestada":
            wait_until(
                "UMBRA_STATE.world?.scene.key==='Home' && !UMBRA_STATE.world.locked"
            )
            page.evaluate("""async()=>{
                const ui=UMBRA.scene.getScene("UI")
                window.answers=[4,4,7,7,7,0]
                await ui.openPause()
                if(window.answers.length || ui.paused || sound.musicMode!==0 || !sound.enabled) throw Error("Pausa")
            }""")
        true_route = ending == "ultimo"
        run_scene(
            "Home",
            [0, 1, 3, 0] if true_route else [0],
            ("await w.talkTeo();await w.photo();" if true_route else "")
            + "await w.letter();await w.window();await w.door()",
        )
        run_scene(
            "Forest",
            [1, 0, 0] if true_route else [0, 0],
            """
            await w.encounter()
            function placeAt(x){
                const b=w.player.body;
                b.reset(x,226)
                // Phaser aplica el desplazamiento de los pies al sincronizar el cuerpo.
                b.updateFromGameObject()
                if(b.bottom!==226 || b.left!==x-4) throw Error('Posición de los pies')
            }
            placeAt(700)
            if(!w.physics.overlap(w.player,w.walls)) throw Error('Muro sin colisión')
            placeAt(660)
            await w.castMagic()
            if(!UMBRA_STATE.flag('barrierOpen')) throw Error('Barrera')
            placeAt(700)
            if(w.physics.overlap(w.player,w.walls)) throw Error('Colisión residual')
            await w.leave()
        """,
        )
        run_scene(
            "Sanctuary",
            [0] + choices,
            ("await w.mirror(1);await w.mirror(2);" if true_route else "")
            + """
            if(!w.children.list.some(o=>o.maxParticles===10)) throw Error('Faltan partículas de las runas')
            w.player.setPosition(240,180)
            await w.castMagic()
            if(!UMBRA_STATE.flag('sealOpen')) throw Error('Sello')
            await w.finale()
        """,
        )
        wait_until("UMBRA.scene.isActive('Ending')", timeout=6000)
        wait_until("window.reachedCard && UMBRA.scene.isActive('Menu')", timeout=13000)
        assert page.evaluate("UMBRA.scene.getScene('Ending').endId") == ending
        assert page.evaluate("sound.theme==='Menu' && sound.timer!==null")
        print(ending, "OK")
    # Salir antes del temporizador obliga a preparar el arte durante el cierre.
    page.add_init_script("""
        requestAnimationFrame(function enter(){
            if(!window.UMBRA?.scene?.isActive('Menu')) return requestAnimationFrame(enter);
            const menu=UMBRA.scene.getScene('Menu');
            menu.time.paused=true;
            menu.scene.start('Home');
        });
    """)
    visit("", "Home")
    assert page.evaluate("""() => {
        const game=UMBRA;
        return game.config.pixelArt && game.config.roundPixels &&
            ['bg_home','bg_forest_a','bg_sanct','entity_s0'].every(k=>game.textures.exists(k))
            && UMBRA_STATE.world.player.texture.key!=='__MISSING';
    }""")
    assert not errors, errors
    b.close()
server.shutdown()
