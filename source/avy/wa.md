---
layout: page
title: Washington Avalanche Forecast Layers for CalTopo
description: The latest avalanche forecasts for Washington as CalTopo map layers, with danger rating and avalanche problem shading for each advisory zone.
tool: avy
image:
  path: /assets/images/avy-layers.png
  width: 175
  height: 131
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
                
                <option value="NWAC-3030" title="East Slopes Central" selected="">East Slopes Central</option>
                
                <option value="NWAC-3029" title="East Slopes North" >East Slopes North</option>
                
                <option value="NWAC-3031" title="East Slopes South" >East Slopes South</option>
                
                <option value="NWAC-3020" title="Olympics" >Olympics</option>
                
                <option value="NWAC-3028" title="Snoqualmie Pass" >Snoqualmie Pass</option>
                
                <option value="NWAC-3024" title="Stevens Pass" >Stevens Pass</option>
                
                <option value="NWAC-3022" title="West Slopes Central" >West Slopes Central</option>
                
                <option value="NWAC-3021" title="West Slopes North" >West Slopes North</option>
                
                <option value="NWAC-3023" title="West Slopes South" >West Slopes South</option>
                
            </select>
        </span>
        <span class="avy-picker">
            <label for="regionSel">Region</label>
            <select class="avy-select" id="regionSel">
                <option value="/avy/">All Regions</option>
                <optgroup label="US">
                    
                    
                    <option value="/avy/#region-ak">Alaska</option>
                    
                    
                    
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
                    
                    
                    
                    <option value="/avy/#region-wa" selected="">Washington</option>
                    
                    
                    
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
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
    
</div>

<div class="tw-flex tw-flex-col ns:tw-flex-row tw-mt-8">
    <div id="regional_zones" class="tw-px-4 tw-w-full ns:tw-w-1/2">
        
        <div id="NWAC-3030-report" class="avy-zone" data-id="NWAC-3030" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/east-slopes-central">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/east-slopes-central">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3029-report" class="avy-zone tw-hidden" data-id="NWAC-3029" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/east-slopes-north">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/east-slopes-north">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3031-report" class="avy-zone tw-hidden" data-id="NWAC-3031" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/east-slopes-south">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/east-slopes-south">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3020-report" class="avy-zone tw-hidden" data-id="NWAC-3020" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/olympics">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/olympics">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3028-report" class="avy-zone tw-hidden" data-id="NWAC-3028" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/snoqualmie-pass">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/snoqualmie-pass">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3024-report" class="avy-zone tw-hidden" data-id="NWAC-3024" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/stevens-pass">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/stevens-pass">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3022-report" class="avy-zone tw-hidden" data-id="NWAC-3022" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/west-slopes-central">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/west-slopes-central">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3021-report" class="avy-zone tw-hidden" data-id="NWAC-3021" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/west-slopes-north">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/west-slopes-north">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="NWAC-3023-report" class="avy-zone tw-hidden" data-id="NWAC-3023" data-color="#939598" data-published="Friday, November 27, 2026 6:00PM">
            
            
            
            <div class="tw-py-8 tw-px-2 tw-text-center tw-border tw-border-solid tw-border-moon-gray">Report not available. See <a class="tw-no-underline fancy-link tw-relative tw-text-light-red" href="https://nwac.us/forecasts/avalanche/west-slopes-south">NWAC</a> for more information.</div>
            
            

            
            

            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-8 tw-text-center tw-text-black/60">
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://www.nwac.us/">Northwest Avalanche Center</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://nwac.us/forecasts/avalanche/west-slopes-south">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
    </div>
    <div class="tw-px-4 tw-w-full ns:tw-w-1/2 tw-mt-8 ns:tw-mt-0">
        <div class="avy-map-card avy-map-framed">
            <h3 class="avy-layer-title">Washington Forecast Zones</h3>
            <span class="avy-map-tip">Click a zone to view</span>
            <div class="avy-map" id="map"></div>
            <details id="zone-areas" class="avy-howto tw-hidden"><summary>Areas in this zone</summary><div class="avy-howto-body"><p><b>This zone covers:</b> <span id="zone-areas-list"></span></p></div></details>
        </div>
    </div>
</div>

<hr id="hr-0" class="tw-max-w-64 tw-my-8 tw-opacity-70 tw-border-0 tw-border-t tw-border-solid tw-border-light-red tw-text-light-red tw-bg-light-red">


{% include feedback.html %}


<p id="issues-toggle" class="tw-max-w-64 tw-font-bold tw-mx-auto tw-text-center hover:tw-text-light-red focus-visible:tw-text-light-red tw-text-black/70 tw-cursor-pointer" role="button" tabindex="0" aria-expanded="false" aria-controls="issues">Show Known Issues</p>
<section id="issues" class="tw-overflow-hidden tw-text-center tw-text-sm" aria-live="polite">
</section>