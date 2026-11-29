---
layout: page
title: Alaska Avalanche Forecast Layers for CalTopo
description: The latest avalanche forecasts for Alaska as CalTopo map layers, with danger rating and avalanche problem shading for each advisory zone.
tool: avy
image:
  path: /assets/images/avy-layers.png
  width: 525
  height: 393
js_includes:
  - https://unpkg.com/leaflet@1.9.4/dist/leaflet.js
  - avy.js
css_includes:
 - https://unpkg.com/leaflet@1.9.4/dist/leaflet.css
---

<!-- Looking out for you... -->

<section class="tw-max-w-measure tw-mx-auto tw-leading-normal ns:tw-text-base tw-text-sm tw-px-2 tw-my-4" style="text-align: justify;">
    The latest avalanche forecasts as CalTopo map layers. Each advisory zone gets danger rating and avalanche problem shading, pulled automatically from the local forecast center. Open a zone in CalTopo with one click, or copy the DEM shading rules into your own map. This is a planning aid, not a replacement for reading the full forecast.
</section>

<p id="settings-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red focus-visible:tw-text-light-red tw-text-black/70 tw-cursor-pointer" role="button" tabindex="0" aria-expanded="false" aria-controls="settings">Show Instructions</p>
<section id="settings" class="tw-overflow-hidden" style="display:none;">
    <div class="tw-my-2 tw-px-2 tw-mx-auto">
        <div class="tw-float-none tw-text-sm tw-text-center">
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://training.caltopo.com/all_users/base-layers/custom2#dem">Digital Elevation Model (DEM)</a> shading lets you create custom shading schemes based on elevation, slope, aspect and tree cover.</p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">These layers are built on relatively low resolution elevation data, so small terrain features and exact slope angles won't always show up. For higher definition terrain analysis (lidar-based), check out <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://www.aspectavy.com/">AspectAvy</a> (not affiliated).</p>
            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><strong>Avalanche Report</strong></p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">
                The selected elevation bands are not meant to be exact, but represent a characteristic of the terrain which varies locally.
            </p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">
                The highest band, <b>ATL</b> (<i>Above Tree Line</i>), typically includes alpine areas beginning as the treeline transitions into open slopes extending to ridges and peaks.
            </p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">
                The middle band, <b>NTL</b> (<i>Near Tree Line</i>), is typically a narrow transition zone between dense forests and treeless alpine areas.
            </p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">
                The lowest band, <b>BTL</b> (<i>Below Tree Line</i>), typically extends from valley floors or snowline to near treeline.
            </p>
            <hr class="tw-max-w-64 tw-my-2 tw-opacity-60 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto"><b>Usage</b></p>
            <p class="tw-max-w-measure tw-leading-normal tw-mx-auto">
                You'll find that <b>Terrain Modeling</b> in the left pane will show layers that can be turned on and edited. The right pane will show <b>Custom Layers</b> that can be toggled on or off.
            </p>
        </div>
    </div>
</section>

<div>
    <div class="tw-mt-8 tw-px-2 tw-text-center">
        <span class="avy-picker">
            <label for="zoneSel">Zone</label>
            <select class="avy-select" id="zoneSel">
                
                <option value="CNFAIC-2818" title="Chugach State Park" selected="">Chugach State Park</option>
                
                <option value="CNFAIC-2817" title="Seward and Lost Lake" >Seward and Lost Lake</option>
                
                <option value="CNFAIC-2816" title="Summit Lake" >Summit Lake</option>
                
                <option value="CNFAIC-2815" title="Turnagain Pass and Girdwood" >Turnagain Pass and Girdwood</option>
                
                <option value="CAAC-2165" title="Douglas Island" >Douglas Island</option>
                
                <option value="CAAC-2164" title="Juneau" >Juneau</option>
                
                <option value="CAC-1421" title="Cordova" >Cordova</option>
                
                <option value="EARAC-3002" title="North (Castner-Canwell) Eastern Alaska Range" >North (Castner-Canwell) Eastern Alaska Range</option>
                
                <option value="EARAC-3003" title="South (Summit) Eastern Alaska Range" >South (Summit) Eastern Alaska Range</option>
                
                <option value="HAC-3049" title="Chilkat Pass" >Chilkat Pass</option>
                
                <option value="HAC-3047" title="Lutak" >Lutak</option>
                
                <option value="HAC-3048" title="Transitional" >Transitional</option>
                
                <option value="HPAC-2152" title="Hatcher Pass" >Hatcher Pass</option>
                
                <option value="VAC-1611" title="Continental" >Continental</option>
                
                <option value="VAC-1610" title="Intermountain" >Intermountain</option>
                
                <option value="VAC-1609" title="Maritime" >Maritime</option>
                
            </select>
        </span>
        <span class="avy-picker">
            <label for="regionSel">Region</label>
            <select class="avy-select" id="regionSel">
                <option value="/avy/">All Regions</option>
                <optgroup label="US">
                    
                    
                    <option value="/avy/#region-ak" selected="">Alaska</option>
                    
                    
                    
                    <option value="/avy/#region-az">Arizona</option>
                    
                    
                    
                    <option value="/avy/#region-ca">California</option>
                    
                    
                    
                    <option value="/avy/#region-co">Colorado</option>
                    
                    
                    
                    <option value="/avy/#region-id">Idaho</option>
                    
                    
                    
                    <option value="/avy/#region-mt">Montana</option>
                    
                    
                    
                    <option value="/avy/#region-nh">New Hampshire</option>
                    
                    
                    
                    <option value="/avy/#region-nm">New Mexico</option>
                    
                    
                    
                    <option value="/avy/#region-ny">New York</option>
                    
                    
                    
                    <option value="/avy/#region-or">Oregon</option>
                    
                    
                    
                    <option value="/avy/#region-ut">Utah</option>
                    
                    
                    
                    <option value="/avy/#region-wa">Washington</option>
                    
                    
                    
                    <option value="/avy/#region-wy">Wyoming</option>
                    
                    
                </optgroup>
                <optgroup label="Canada">
                    <option value="/avy/#region-canada">Canada</option>
                </optgroup>
            </select>
        </span>
    </div>
</div>

<div class="tw-text-center tw-mt-8">
    
    
    <div id="CNFAIC-2818-title" class="avy-zone-link" data-id="CNFAIC-2818">
        <a id="CNFAIC-2818-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=61.13604383034411,-149.52527091453126&z=12&b=mbt&a=sc_a0-0e0-1000fc939598pa0-0e1001-2500fcfff200pa0-0e2501-20310fcf7941e&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-1000fc939598pa0-0e1001-2500fcfff200pa0-0e2501-20310fcf7941e%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22d1abc1ca-0f0b-45ed-b2dd-ca3c990dfbf6%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a158-158e1001-2500fcA200FFpa158-158e2501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    
    
    <div id="CNFAIC-2816-title" class="avy-zone-link tw-hidden" data-id="CNFAIC-2816">
        <a id="CNFAIC-2816-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=60.55407429514248,-149.44049689015318&z=12&b=mbt&a=sc_a0-0e0-1000fcfff200pa0-0e1001-2500fcfff200pa0-0e2501-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-1000fcfff200pa0-0e1001-2500fcfff200pa0-0e2501-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%2274dfa184-194f-4d8f-8251-a3feeff4c7d3%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Glide%20Avalanches%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a158-158e0-1000fcA200FFpa158-158e1001-2500fcA200FFpa158-158e2501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="CNFAIC-2815-title" class="avy-zone-link tw-hidden" data-id="CNFAIC-2815">
        <a id="CNFAIC-2815-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=60.80709718428284,-149.08385980360435&z=12&b=mbt&a=sc_a0-0e0-1000fcfff200pa0-0e1001-2500fcfff200pa0-0e2501-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-1000fcfff200pa0-0e1001-2500fcfff200pa0-0e2501-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%224607079e-edb4-475e-beae-5d2c5cffed8f%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Glide%20Avalanches%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a158-158e0-1000fcA200FFpa158-158e1001-2500fcA200FFpa158-158e2501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22f0b28643-0f18-4470-804e-fc4d13792a68%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a158-158e2501-20310fc0000FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    <div id="HPAC-2152-title" class="avy-zone-link tw-hidden" data-id="HPAC-2152">
        <a id="HPAC-2152-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=61.76835763061106,-149.2457324108388&z=12&b=mbt&a=sc_a0-0e0-2500fc50b848pa0-0e2501-3500fcfff200pa0-0e3501-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-2500fc50b848pa0-0e2501-3500fcfff200pa0-0e3501-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%2250e8a0da-0ebc-42a4-a3f2-51b20832b421%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-293e2501-3500fcA200FFpa293-293e3501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    
    
    
    
    
</div>

<div class="tw-flex tw-flex-col ns:tw-flex-row tw-mt-8">
    <div id="regional_zones" class="tw-px-4 tw-w-full ns:tw-w-1/2">
        
        <div id="CNFAIC-2818-report" class="avy-zone" data-id="CNFAIC-2818" data-color="#f7941e" data-published="Saturday, November 28, 2026 7:00AM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e2501-20310f f7941e&#10;a0-0e1001-2500f fff200&#10;a0-0e0-1000f 939598" onclick="clickFunc(this, 'danger-tooltip-CNFAIC-2818'); return false;" onmouseout="outFunc('danger-tooltip-CNFAIC-2818')" onblur="outFunc('danger-tooltip-CNFAIC-2818')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-CNFAIC-2818" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2818">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (above 2501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (1001' to 2500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (below 1000')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            <div class="avy-layer">
            <h3 class="avy-layer-title">Avalanche Problems</h3>
            <dl class="tw-text-sm tw-m-0">
                
                <div class="avy-problem">
                    <dt>
                        <strong>Wind Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a158-158e2501-20310f A200FF&#10;a158-158e1001-2500f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-CNFAIC-2818'); return false;" onmouseout="outFunc('problem-1-tooltip-CNFAIC-2818')" onblur="outFunc('problem-1-tooltip-CNFAIC-2818')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-CNFAIC-2818" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2818">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 2501')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (1001' to 2500')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 7:00AM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="http://www.cnfaic.org/">Chugach National Forest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.cnfaic.org/forecast/#/chugach-state-park/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CNFAIC-2817-report" class="avy-zone tw-hidden" data-id="CNFAIC-2817" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://www.cnfaic.org/forecast/#/seward-and-lost-lake/">CNFAIC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="http://www.cnfaic.org/">Chugach National Forest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.cnfaic.org/forecast/#/seward-and-lost-lake/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CNFAIC-2816-report" class="avy-zone tw-hidden" data-id="CNFAIC-2816" data-color="#fff200" data-published="Saturday, November 28, 2026 7:00AM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e2501-20310f fff200&#10;a0-0e1001-2500f fff200&#10;a0-0e0-1000f fff200" onclick="clickFunc(this, 'danger-tooltip-CNFAIC-2816'); return false;" onmouseout="outFunc('danger-tooltip-CNFAIC-2816')" onblur="outFunc('danger-tooltip-CNFAIC-2816')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-CNFAIC-2816" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2816">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 2501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (1001' to 2500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (below 1000')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            <div class="avy-layer">
            <h3 class="avy-layer-title">Avalanche Problems</h3>
            <dl class="tw-text-sm tw-m-0">
                
                <div class="avy-problem">
                    <dt>
                        <strong>Glide Avalanches</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a158-158e2501-20310f A200FF&#10;a158-158e1001-2500f A200FF&#10;a158-158e0-1000f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-CNFAIC-2816'); return false;" onmouseout="outFunc('problem-1-tooltip-CNFAIC-2816')" onblur="outFunc('problem-1-tooltip-CNFAIC-2816')" href="#" role="button" aria-label="Copy Glide Avalanches rules"><span class="tooltiptext" id="problem-1-tooltip-CNFAIC-2816" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2816">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 2501')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (1001' to 2500')</span>
                            </li>
                        
                            <li class="tw-py-1 btl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (below 1000')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 7:00AM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="http://www.cnfaic.org/">Chugach National Forest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.cnfaic.org/forecast/#/summit-lake/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CNFAIC-2815-report" class="avy-zone tw-hidden" data-id="CNFAIC-2815" data-color="#fff200" data-published="Saturday, November 28, 2026 7:00AM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e2501-20310f fff200&#10;a0-0e1001-2500f fff200&#10;a0-0e0-1000f fff200" onclick="clickFunc(this, 'danger-tooltip-CNFAIC-2815'); return false;" onmouseout="outFunc('danger-tooltip-CNFAIC-2815')" onblur="outFunc('danger-tooltip-CNFAIC-2815')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-CNFAIC-2815" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2815">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 2501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (1001' to 2500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (below 1000')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            <div class="avy-layer">
            <h3 class="avy-layer-title">Avalanche Problems</h3>
            <dl class="tw-text-sm tw-m-0">
                
                <div class="avy-problem">
                    <dt>
                        <strong>Glide Avalanches</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a158-158e2501-20310f A200FF&#10;a158-158e1001-2500f A200FF&#10;a158-158e0-1000f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-CNFAIC-2815'); return false;" onmouseout="outFunc('problem-1-tooltip-CNFAIC-2815')" onblur="outFunc('problem-1-tooltip-CNFAIC-2815')" href="#" role="button" aria-label="Copy Glide Avalanches rules"><span class="tooltiptext" id="problem-1-tooltip-CNFAIC-2815" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2815">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 2501')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (1001' to 2500')</span>
                            </li>
                        
                            <li class="tw-py-1 btl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (below 1000')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
                <div class="avy-problem">
                    <dt>
                        <strong>Wind Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a158-158e2501-20310f 0000FF" onclick="clickFunc(this, 'problem-2-tooltip-CNFAIC-2815'); return false;" onmouseout="outFunc('problem-2-tooltip-CNFAIC-2815')" onblur="outFunc('problem-2-tooltip-CNFAIC-2815')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-2-tooltip-CNFAIC-2815" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-CNFAIC-2815">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#0000FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#0000FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#0000FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#0000FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#0000FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#0000FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#0000FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#0000FF"/></svg> <span class="desc">All aspects (above 2501')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use these <span class="tw-sr-only">problem </span>layers</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 7:00AM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="http://www.cnfaic.org/">Chugach National Forest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.cnfaic.org/forecast/#/turnagain-pass-and-girdwood/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CAAC-2165-report" class="avy-zone tw-hidden" data-id="CAAC-2165" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://www.coastalakavalanche.org/forecast/#/douglas-island/">CAAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.coastalakavalanche.org/">Coastal Alaska Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.coastalakavalanche.org/forecast/#/douglas-island/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CAAC-2164-report" class="avy-zone tw-hidden" data-id="CAAC-2164" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://www.coastalakavalanche.org/forecast/#/juneau-mainland/">CAAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.coastalakavalanche.org/">Coastal Alaska Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.coastalakavalanche.org/forecast/#/juneau-mainland/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="CAC-1421-report" class="avy-zone tw-hidden" data-id="CAC-1421" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/cordova/">CAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/cordova/">Cordova Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/cordova/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="EARAC-3002-report" class="avy-zone tw-hidden" data-id="EARAC-3002" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">EARAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">Eastern Alaska Range Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="EARAC-3003-report" class="avy-zone tw-hidden" data-id="EARAC-3003" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">EARAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">Eastern Alaska Range Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/eastern-ak-range/#/view/observations">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="HAC-3049-report" class="avy-zone tw-hidden" data-id="HAC-3049" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/haines-forecast/#/chilkat-pass">HAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-hac/">Haines Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-forecast/#/chilkat-pass">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="HAC-3047-report" class="avy-zone tw-hidden" data-id="HAC-3047" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/haines-forecast/#/lutak">HAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-hac/">Haines Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-forecast/#/lutak">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="HAC-3048-report" class="avy-zone tw-hidden" data-id="HAC-3048" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/haines-forecast/#/transitional">HAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-hac/">Haines Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/haines-forecast/#/transitional">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="HPAC-2152-report" class="avy-zone tw-hidden" data-id="HPAC-2152" data-color="#fff200" data-published="Saturday, November 28, 2026 7:00AM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e3501-20310f fff200&#10;a0-0e2501-3500f fff200&#10;a0-0e0-2500f 50b848" onclick="clickFunc(this, 'danger-tooltip-HPAC-2152'); return false;" onmouseout="outFunc('danger-tooltip-HPAC-2152')" onblur="outFunc('danger-tooltip-HPAC-2152')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-HPAC-2152" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-HPAC-2152">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 3501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (2501' to 3500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 2500')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            <div class="avy-layer">
            <h3 class="avy-layer-title">Avalanche Problems</h3>
            <dl class="tw-text-sm tw-m-0">
                
                <div class="avy-problem">
                    <dt>
                        <strong>Wind Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-293e3501-20310f A200FF&#10;a293-293e2501-3500f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-HPAC-2152'); return false;" onmouseout="outFunc('problem-1-tooltip-HPAC-2152')" onblur="outFunc('problem-1-tooltip-HPAC-2152')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-HPAC-2152" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-HPAC-2152">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 3501')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (2501' to 3500')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 7:00AM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://hpavalanche.org">Hatcher Pass Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://hpavalanche.org/forecast/#/hatcher-pass/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="VAC-1611-report" class="avy-zone tw-hidden" data-id="VAC-1611" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/valdez-forecast/#/continental/">VAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez/">Valdez Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez-forecast/#/continental/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="VAC-1610-report" class="avy-zone tw-hidden" data-id="VAC-1610" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/valdez-forecast/#/intermountain/">VAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez/">Valdez Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez-forecast/#/intermountain/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="VAC-1609-report" class="avy-zone tw-hidden" data-id="VAC-1609" data-color="#939598" data-published="False">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://alaskasnow.org/valdez-forecast/#/maritime/">VAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez/">Valdez Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://alaskasnow.org/valdez-forecast/#/maritime/">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
    </div>
    <div class="tw-px-4 tw-w-full ns:tw-w-1/2 tw-mt-8 ns:tw-mt-0">
        <div class="avy-map-card avy-map-framed">
            <h3 class="avy-layer-title">Alaska Forecast Zones</h3>
            <span class="avy-map-tip">Click a zone to view</span>
            <div class="avy-map" id="map"></div>
            
            
        </div>
    </div>
</div>

<hr id="hr-0" class="tw-max-w-64 tw-my-8 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">


{% include feedback.html %}


<p id="issues-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red focus-visible:tw-text-light-red tw-text-black/70 tw-cursor-pointer" role="button" tabindex="0" aria-expanded="false" aria-controls="issues">Show Known Issues</p>
<section id="issues" class="tw-overflow-hidden tw-text-center tw-text-sm" aria-live="polite">
</section>