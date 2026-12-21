import {test,expect} from '@playwright/test';

const ownerLine='الجزائر تحبكم فلا تتخلو عنها';
for(const [lang,prefix] of [['ar',''],['fr','/fr']]){
  test(`${lang}: owner line appears once with fixed Arabic direction`,async({page})=>{
    await page.goto(`${prefix}/`);
    const line=page.locator('[data-owner-line]');
    await expect(line).toHaveCount(1);
    await expect(line).toHaveText(ownerLine);
    await expect(line).toHaveAttribute('lang','ar');
    await expect(line).toHaveAttribute('dir','rtl');
    await expect(line).toHaveCSS('color','rgb(255, 255, 255)');
  });

  test(`${lang}: map zoom controls, keyboard, wheel, pan and bounds`,async({page})=>{
    await page.goto(`${prefix}/`);
    const viewport=page.locator('[data-map-zoom-viewport]');
    const controls=page.locator('[data-map-zoom-controls]');
    const zoomIn=page.locator('[data-map-zoom-in]');
    const zoomOut=page.locator('[data-map-zoom-out]');
    const value=page.locator('[data-map-zoom-value]');
    await expect(controls).toBeVisible();
    await controls.locator('xpath=ancestor::astro-island').evaluate(async island=>{if(island.hasAttribute('ssr'))await new Promise(resolve=>island.addEventListener('astro:hydrate',resolve,{once:true}));});
    await expect(value).toHaveText('100%');
    await expect(zoomOut).toBeDisabled();
    const contained=await controls.evaluate(element=>{
      const inner=element.getBoundingClientRect(),outer=element.parentElement?.querySelector('[data-map-zoom-viewport]')?.getBoundingClientRect();
      if(!outer)return false;
      return inner.left>=outer.left-1&&inner.top>=outer.top-1&&inner.right<=outer.right+1&&inner.bottom<=outer.bottom+1;
    });
    expect(contained).toBe(true);

    for(let index=0;index<9;index++){if(await zoomIn.isDisabled())break;await zoomIn.click();}
    await expect(value).toHaveText('500%');
    await expect(zoomIn).toBeDisabled();
    for(let index=0;index<12;index++){if(await zoomOut.isDisabled())break;await zoomOut.click();}
    await expect(value).toHaveText('100%');
    await expect(zoomOut).toBeDisabled();

    await viewport.focus();
    await page.keyboard.press('=');
    await expect(value).toHaveText('150%');
    await page.keyboard.press('-');
    await expect(value).toHaveText('100%');
    await page.mouse.move(120,120);
    const box=await viewport.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);
    await page.mouse.wheel(0,-100);
    await expect(value).toHaveText('120%');
    const before=await viewport.getAttribute('data-translate-x');
    await page.mouse.move(box!.x+box!.width/2,box!.y+box!.height/2);
    await page.mouse.down();
    await page.mouse.move(box!.x+box!.width/2-35,box!.y+box!.height/2-25,{steps:4});
    await page.mouse.up();
    await expect.poll(()=>viewport.getAttribute('data-translate-x')).not.toBe(before);
    await viewport.focus();
    await page.keyboard.press('0');
    await expect(value).toHaveText('100%');
    await expect(viewport).toHaveAttribute('data-scale','1');

    const mapBox=await viewport.boundingBox();
    expect(mapBox).not.toBeNull();
    const centerX=mapBox!.x+mapBox!.width/2,centerY=mapBox!.y+mapBox!.height/2;
    await viewport.evaluate((element,point)=>{
      const send=(type:string,pointerId:number,x:number,y:number)=>element.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId,pointerType:'touch',clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1}));
      send('pointerdown',11,point.x-20,point.y);send('pointerdown',12,point.x+20,point.y);send('pointermove',12,point.x+52,point.y+8);send('pointerup',12,point.x+52,point.y+8);send('pointerup',11,point.x-20,point.y);
    },{x:centerX,y:centerY});
    await expect.poll(async()=>Number(await viewport.getAttribute('data-scale'))).toBeGreaterThan(1);
    await expect(page.locator('[data-map-zoom-announcement]')).toContainText(lang==='fr'?'Zoom':'التكبير');
    await page.emulateMedia({reducedMotion:'reduce'});
    await zoomIn.click();
    await expect.poll(async()=>Number.parseFloat(await viewport.locator('.map-zoom-content').evaluate(element=>getComputedStyle(element).transitionDuration))).toBeLessThan(0.0001);
  });

  test(`${lang}: navigation starts with the map at its default scale`,async({page})=>{
    await page.goto(`${prefix}/`);
    const zoomIn=page.locator('[data-map-zoom-in]');
    await zoomIn.locator('xpath=ancestor::astro-island').evaluate(async island=>{if(island.hasAttribute('ssr'))await new Promise(resolve=>island.addEventListener('astro:hydrate',resolve,{once:true}));});
    await zoomIn.click();
    await expect(page.locator('[data-map-zoom-value]')).toHaveText('150%');
    await page.goto(`${prefix}/wilaya/31/`);
    await expect(page.locator('[data-map-zoom-viewport]')).toHaveAttribute('data-scale','1');
    await expect(page.locator('[data-map-zoom-value]')).toHaveText('100%');
  });
}
