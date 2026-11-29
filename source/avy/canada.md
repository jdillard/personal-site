---
layout: page
title: Canada Avalanche Forecast Layers for CalTopo
description: The latest avalanche forecasts for Canada as CalTopo map layers, with danger rating and avalanche problem shading for each advisory zone.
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
                
                <option value="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1" title="North Shore, Sasquatch, Sky Pilot, Tetrahedron" selected="">North Shore +3 more</option>
                
                <option value="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f" title="Badshot-Battle, Blue River, Central Selkirk, Clemina, Esplanade, Goat, Gold, Jordan, North Monashee, North Selkirk, Premier, Robson" >Badshot-Battle +11 more</option>
                
                <option value="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d" title="Brandywine, Garibaldi, Homathko, Powell River, Spearhead, Tantalus" >Brandywine +5 more</option>
                
                <option value="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea" title="Bow Valley, Highwood Pass, North 40, Spray - KLakes" >Bow Valley +3 more</option>
                
                <option value="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85" title="Waterton" >Waterton</option>
                
                <option value="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553" title="Clearwater, North Okanagan, Quesnel, Shuswap" >Clearwater +3 more</option>
                
                <option value="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62" title="Coquihalla, Harrison-Fraser, Manning, Skagit" >Coquihalla +3 more</option>
                
                <option value="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503" title="East Purcell, Moyie, St. Mary" >East Purcell, Moyie +1 more</option>
                
                <option value="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013" title="East Kakwa, Kakwa, McBride, McGregor, Pine Pass, Renshaw, Sugarbowl, Tumbler" >East Kakwa, Kakwa +6 more</option>
                
                <option value="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8" title="Kispiox, Microwave-Sinclair, North Bulkley, South Bulkley, Telkwa" >Kispiox +4 more</option>
                
                <option value="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891" title="East Island, North Island, South Island, West Island" >East Island +3 more</option>
                
                <option value="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60" title="Bonnington, Grohman, Kokanee, Kootenay Pass, Norns, Retallack, Rossland, South Okanagan, Valhalla, Whatshan, Ymir" >Bonnington, Grohman +9 more</option>
                
                <option value="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea" title="Crawford, Dogtooth, West Purcell" >Crawford, Dogtooth +1 more</option>
                
                <option value="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a" title="Glacier" >Glacier</option>
                
                <option value="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4" title="Tutshi, Wheaton, White Pass East, White Pass West" >Tutshi, Wheaton +2 more</option>
                
                <option value="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da" title="Birkenhead, Duffey, South Chilcotin, Stein, Taseko" >Birkenhead, Duffey +3 more</option>
                
                <option value="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609" title="Boundary, Ningunsaw" >Boundary, Ningunsaw</option>
                
                <option value="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040" title="Howson, Kitimat, Nass, Rupert, Seven Sisters, Shames, Stewart" >Howson, Kitimat +5 more</option>
                
                <option value="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16" title="Akamina, Bull, Crowsnest North, Crowsnest South, Elkford East, Elkford West, Flathead, Lizard" >Akamina, Bull +6 more</option>
                
                <option value="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762" title="Chic-Chocs" >Chic-Chocs</option>
                
                <option value="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf" title="Banff, East Side 93N, Field, Kootenay, Lake Louise, Little Yoho, LLSA, Sunshine, West Side 93N" >Banff, East Side 93N +7 more</option>
                
                <option value="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e" title="Brazeau, Churchill, Cirrus-Wilson, Fryatt, Icefields, Maligne, Marmot, Miette Lake, Pyramid" >Brazeau, Churchill +7 more</option>
                
                <option value="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d" title="Corner Brook, Gros Morne, Northern Peninsula" >Corner Brook +2 more</option>
                
                <option value="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5" title="Haines Pass" >Haines Pass</option>
                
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
                    
                    
                    
                    <option value="/avy/#region-wa">Washington</option>
                    
                    
                    
                    <option value="/avy/#region-wy">Wyoming</option>
                    
                    
                </optgroup>
                <optgroup label="Canada">
                    <option value="/avy/#region-canada" selected="">Canada</option>
                </optgroup>
            </select>
        </span>
    </div>
</div>

<div class="tw-text-center tw-mt-8">
    
    
    <div id="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1-title" class="avy-zone-link" data-id="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1">
        <a id="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.503127466206045,-122.74131543869079&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f-title" class="avy-zone-link tw-hidden" data-id="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f">
        <a id="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=51.54556672460684,-118.59921203137101&z=12&b=mbt&a=sc_a0-0e0-5600fc50b848pa0-0e5601-6900fcf7941epa0-0e6901-20310fcf7941e&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-5600fc50b848pa0-0e5601-6900fcf7941epa0-0e6901-20310fcf7941e%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%224267b9cc-d3de-4a3d-bf80-f17b37249e15%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Persistent%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a339-339e6901-20310fcA200FFpa339-339e5601-6900fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d-title" class="avy-zone-link tw-hidden" data-id="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d">
        <a id="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=50.37423086114513,-123.82517839380104&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6200fcf7941epa0-0e6201-20310fcf7941e&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6200fcf7941epa0-0e6201-20310fcf7941e%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%229fba8fb5-b237-4c8c-a033-1a1fbcb78ec2%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Persistent%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a113-113e4901-6200fcA200FFpa113-113e6201-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea-title" class="avy-zone-link tw-hidden" data-id="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea">
        <a id="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=50.78856882104437,-115.1958225555043&z=12&b=mbt&a=sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-26%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%226a5ed44a-1926-4c9d-aba8-cad9cfbc8373%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-26%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a23-248e7501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85-title" class="avy-zone-link tw-hidden" data-id="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85">
        <a id="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.08129207544112,-113.93284710370706&z=12&b=mbt&a=sc_a0-0e0-6200fc939598pa0-0e6201-7200fc939598pa0-0e7201-20310fc939598&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-10-08%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-6200fc939598pa0-0e6201-7200fc939598pa0-0e7201-20310fc939598%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553-title" class="avy-zone-link tw-hidden" data-id="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553">
        <a id="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=51.78012692480538,-120.19894397513676&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6600fc50b848pa0-0e6601-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6600fc50b848pa0-0e6601-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22cb29d71f-208b-404a-b06b-d83d5c91d1ff%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a339-113e6601-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62-title" class="avy-zone-link tw-hidden" data-id="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62">
        <a id="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.46741504532889,-121.2247926704341&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%229f3c504e-01e4-49da-b44d-2f0c686e1c95%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a248-113e6201-20310fcA200FFpa248-113e4901-6200fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503-title" class="avy-zone-link tw-hidden" data-id="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503">
        <a id="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.77060863070983,-116.09045573659483&z=12&b=mbt&a=sc_a0-0e0-5600fc50b848pa0-0e5601-6900fc50b848pa0-0e6901-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-5600fc50b848pa0-0e5601-6900fc50b848pa0-0e6901-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22557b96da-130e-4179-8987-539be7296620%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-158e5601-6900fcA200FFpa293-158e6901-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013-title" class="avy-zone-link tw-hidden" data-id="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013">
        <a id="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=54.46408211400717,-121.41271451846092&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6600fc50b848pa0-0e6601-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6600fc50b848pa0-0e6601-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22ae2b09c0-9dd6-45d5-96fa-db884af6134c%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a339-113e6601-20310fcA200FFpa339-113e4901-6600fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8-title" class="avy-zone-link tw-hidden" data-id="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8">
        <a id="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=55.398710510145705,-127.40925309116507&z=12&b=mbt&a=sc_a0-0e0-4300fc50b848pa0-0e4301-5600fcfff200pa0-0e5601-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4300fc50b848pa0-0e4301-5600fcfff200pa0-0e5601-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%224fcdbaaa-9fd8-4602-92ea-cf0b0d3b900b%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a339-339e4301-5600fcA200FFpa339-339e5601-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891-title" class="avy-zone-link tw-hidden" data-id="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891">
        <a id="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.66861554427248,-125.7486505757722&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6200fc50b848pa0-0e6201-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22657e674e-191e-40e7-ac78-7e8c623b66df%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-158e6201-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60-title" class="avy-zone-link tw-hidden" data-id="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60">
        <a id="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.60459937261922,-118.1819501416253&z=12&b=mbt&a=sc_a0-0e0-5600fc50b848pa0-0e5601-6900fc50b848pa0-0e6901-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-5600fc50b848pa0-0e5601-6900fc50b848pa0-0e6901-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22f38ecfff-4e9c-497e-9754-dbbb3f03c4ad%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-158e5601-6900fcA200FFpa293-158e6901-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea-title" class="avy-zone-link tw-hidden" data-id="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea">
        <a id="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=50.48492399902504,-116.82643283131647&z=12&b=mbt&a=sc_a0-0e0-5600fc50b848pa0-0e5601-6900fcfff200pa0-0e6901-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-5600fc50b848pa0-0e5601-6900fcfff200pa0-0e6901-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%222105bc4b-1824-4920-a904-5df47c391819%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a158-158e6901-20310fcA200FFpa158-158e5601-6900fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a-title" class="avy-zone-link tw-hidden" data-id="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a">
        <a id="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=51.26859075131051,-117.52435368057834&z=12&b=mbt&a=sc_a0-0e0-5600fc939598pa0-0e5601-6900fcfff200pa0-0e6901-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-5600fc939598pa0-0e5601-6900fcfff200pa0-0e6901-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22ea926ba6-c4ce-42ca-96c4-b65c5c8e8898%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Persistent%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a248-248e5601-6900fcA200FFpa248-248e6901-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4-title" class="avy-zone-link tw-hidden" data-id="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4">
        <a id="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=60.00417780780808,-135.1428861670814&z=12&b=mbt&a=sc_a0-0e0-4300fc939598pa0-0e4301-5600fc50b848pa0-0e5601-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4300fc939598pa0-0e4301-5600fc50b848pa0-0e5601-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22e7890d28-9900-42e9-90e2-347d263ffad8%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-158e4301-5600fcA200FFpa293-158e5601-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da-title" class="avy-zone-link tw-hidden" data-id="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da">
        <a id="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=50.72333375827345,-122.79132066685739&z=12&b=mbt&a=sc_a0-0e0-4900fc50b848pa0-0e4901-6200fcfff200pa0-0e6201-20310fcf7941e&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4900fc50b848pa0-0e4901-6200fcfff200pa0-0e6201-20310fcf7941e%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%226e015039-081a-4327-b32b-4a3711351d7d%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Persistent%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a68-68e4901-6200fcA200FFpa68-68e6201-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609-title" class="avy-zone-link tw-hidden" data-id="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609">
        <a id="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=57.07685282147797,-129.95365245316722&z=12&b=mbt&a=sc_a0-0e0-4300fc50b848pa0-0e4301-5600fc50b848pa0-0e5601-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4300fc50b848pa0-0e4301-5600fc50b848pa0-0e5601-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%2261befb05-03c7-4fa6-a796-59b9fcd729c6%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a203-113e4301-5600fcA200FFpa203-113e5601-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040-title" class="avy-zone-link tw-hidden" data-id="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040">
        <a id="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=54.83767860974483,-129.13848857930356&z=12&b=mbt&a=sc_a0-0e0-4300fc50b848pa0-0e4301-5600fcfff200pa0-0e5601-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4300fc50b848pa0-0e4301-5600fcfff200pa0-0e5601-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%2290345347-651d-41a3-bcf1-57dfe4023239%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a248-113e5601-20310fcA200FFpa248-113e4301-5600fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16-title" class="avy-zone-link tw-hidden" data-id="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16">
        <a id="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.677551300395436,-114.88444885982769&z=12&b=mbt&a=sc_a0-0e0-6200fc50b848pa0-0e6201-7200fc50b848pa0-0e7201-20310fc50b848&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-6200fc50b848pa0-0e6201-7200fc50b848pa0-0e7201-20310fc50b848%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%226722f07c-9679-4e8b-8051-dc3cd73d578e%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a293-158e7201-20310fcA200FFpa293-158e6201-7200fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762-title" class="avy-zone-link tw-hidden" data-id="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762">
        <a id="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=48.90968671256848,-66.08685907369768&z=12&b=mbt&a=sc_a0-0e0-2600fc939598pa0-0e2601-3300fc939598pa0-0e3301-20310fc939598&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-05%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-2600fc939598pa0-0e2601-3300fc939598pa0-0e3301-20310fc939598%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf-title" class="avy-zone-link tw-hidden" data-id="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf">
        <a id="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=51.382373463285056,-116.16044043836781&z=12&b=mbt&a=sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fcfff200&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fcfff200%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%2C%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22d474feb3-740e-4197-a15c-a0800584ea90%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-29%20Wind%20Slab%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a248-203e7501-20310fcA200FF%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e-title" class="avy-zone-link tw-hidden" data-id="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e">
        <a id="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=52.55611523237941,-117.62626152142234&z=12&b=mbt&a=sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fc939598&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-10-03%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-6600fc939598pa0-0e6601-7500fc939598pa0-0e7501-20310fc939598%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d-title" class="avy-zone-link tw-hidden" data-id="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d">
        <a id="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=49.827739704176054,-57.33055405402596&z=12&b=mbt&a=sc_a0-0e0-1300fc939598pa0-0e1301-2000fc939598pa0-0e2001-20310fc939598&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-26%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-1300fc939598pa0-0e1301-2000fc939598pa0-0e2001-20310fc939598%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
    
    <div id="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5-title" class="avy-zone-link tw-hidden" data-id="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5">
        <a id="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5-url" class="avy-button" target="_blank" rel="noopener" href="https://caltopo.com/map.html#ll=59.79371165198136,-136.63255032559098&z=12&b=mbt&a=sc_a0-0e0-4300fc939598pa0-0e4301-5600fc939598pa0-0e5601-20310fc939598&cl=%7B%0A%20%20%20%20%22cfglayers%22%3A%20%5B%0A%20%20%20%20%20%20%20%20%0A%20%20%20%20%20%20%20%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%22type%22%3A%20%22Feature%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22id%22%3A%20%22fbfd2235-dc90-4f6f-bead-4826d4983f82%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22geometry%22%3A%20null%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%22properties%22%3A%20%7B%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22title%22%3A%20%222026-11-26%20Avalanche%20Danger%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22alias%22%3A%20%22sc_a0-0e0-4300fc939598pa0-0e4301-5600fc939598pa0-0e5601-20310fc939598%22%2C%0A%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%20%22class%22%3A%20%22ConfiguredLayer%22%0A%20%20%20%20%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%20%20%20%20%7D%0A%20%20%20%20%5D%0A%7D">Open in CalTopo <span aria-hidden="true">↗</span></a>
    </div>
    
    
</div>

<div class="tw-flex tw-flex-col ns:tw-flex-row tw-mt-8">
    <div id="regional_zones" class="tw-px-4 tw-w-full ns:tw-w-1/2">
        
        <div id="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1-report" class="avy-zone" data-id="2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6201-20310f 50b848&#10;a0-0e4901-6200f 50b848&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1'); return false;" onmouseout="outFunc('danger-tooltip-2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1')" onblur="outFunc('danger-tooltip-2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 6201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4901' to 6200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/bcc8185c-68c5-4c30-8f49-c6a5d57b219a_2c9088bd3656cc50dde613e8988aa032bb054cfb3c2601e1a9e050b8dc2169b1">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f-report" class="avy-zone tw-hidden" data-id="cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f" data-color="#f7941e" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6901-20310f f7941e&#10;a0-0e5601-6900f f7941e&#10;a0-0e0-5600f 50b848" onclick="clickFunc(this, 'danger-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f'); return false;" onmouseout="outFunc('danger-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f')" onblur="outFunc('danger-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (above 6901')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (5601' to 6900')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 5600')</span>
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
                        <strong>Persistent Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a339-339e5601-6900f A200FF&#10;a339-339e6901-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f'); return false;" onmouseout="outFunc('problem-1-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f')" onblur="outFunc('problem-1-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f')" href="#" role="button" aria-label="Copy Persistent Slab rules"><span class="tooltiptext" id="problem-1-tooltip-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (5601' to 6900')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 6901')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/58b06a97-af47-4e9d-bc8a-da14adb51cfa_cc0488b77181621ea6539a8aae5058a9d7f9228455cdb06fd04fc3da767c171f">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d-report" class="avy-zone tw-hidden" data-id="6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d" data-color="#f7941e" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6201-20310f f7941e&#10;a0-0e4901-6200f f7941e&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d'); return false;" onmouseout="outFunc('danger-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d')" onblur="outFunc('danger-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (above 6201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (4901' to 6200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <strong>Persistent Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a113-113e6201-20310f A200FF&#10;a113-113e4901-6200f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d'); return false;" onmouseout="outFunc('problem-1-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d')" onblur="outFunc('problem-1-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d')" href="#" role="button" aria-label="Copy Persistent Slab rules"><span class="tooltiptext" id="problem-1-tooltip-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 6201')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (4901' to 6200')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/f08874f5-e74c-4ca8-85f8-66d3899565a4_6832021ccd53924459d6723ac8ec1fb45577deff7f5fef50b2c8ebd0b66e671d">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea-report" class="avy-zone tw-hidden" data-id="d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea" data-color="#50b848" data-subregions="true" data-published="Wednesday, November 25, 2026 5:30PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e7501-20310f 50b848&#10;a0-0e6601-7500f 939598&#10;a0-0e0-6600f 939598" onclick="clickFunc(this, 'danger-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea'); return false;" onmouseout="outFunc('danger-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea')" onblur="outFunc('danger-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 7501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (6601' to 7500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (below 6600')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a23-248e7501-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea'); return false;" onmouseout="outFunc('problem-1-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea')" onblur="outFunc('problem-1-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#e6e6e6"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#e6e6e6"/></svg> <span class="desc">NE to SW aspects (above 7501')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Wednesday, November 25, 2026 5:30PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/79e6aad0-f4d5-4702-a379-7fb79e42d8e0_d15dff296f550c29a26e3203191d60ed0a36eeda9361320a324047b0850d77ea">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85-report" class="avy-zone tw-hidden" data-id="010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85" data-color="#939598" data-published="Wednesday, October 07, 2026 1:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e7201-20310f 939598&#10;a0-0e6201-7200f 939598&#10;a0-0e0-6200f 939598" onclick="clickFunc(this, 'danger-tooltip-010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85'); return false;" onmouseout="outFunc('danger-tooltip-010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85')" onblur="outFunc('danger-tooltip-010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (above 7201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (6201' to 7200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (below 6200')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Wednesday, October 07, 2026 1:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/cf50334f-3c6b-478b-b02f-dd9ecb233074_010016cb778a7962e0174e68d5a278372db93924e19e450052de07b95eb72c85">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553-report" class="avy-zone tw-hidden" data-id="fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6601-20310f 50b848&#10;a0-0e4901-6600f 50b848&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553'); return false;" onmouseout="outFunc('danger-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553')" onblur="outFunc('danger-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 6601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4901' to 6600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a339-113e6601-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553'); return false;" onmouseout="outFunc('problem-1-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553')" onblur="outFunc('problem-1-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#e6e6e6"/></svg> <span class="desc">N to E aspects (above 6601')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/1d53db80-3914-49e8-858d-c2f0d4c5d907_fd81d6f6be094ef894f6931c9e0097fc137deae7a10c62aaff8ea96a3b133553">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62-report" class="avy-zone tw-hidden" data-id="a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6201-20310f fff200&#10;a0-0e4901-6200f 50b848&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62'); return false;" onmouseout="outFunc('danger-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62')" onblur="outFunc('danger-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 6201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4901' to 6200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a248-113e4901-6200f A200FF&#10;a248-113e6201-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62'); return false;" onmouseout="outFunc('problem-1-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62')" onblur="outFunc('problem-1-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">W to E aspects (4901' to 6200')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">W to E aspects (above 6201')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/531fbe4e-e374-4212-b8bd-b03e1a4460c7_a6eaa6fc749af511729c647e3225934acf3cc711efdc09d2e673515f4fa2ca62">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503-report" class="avy-zone tw-hidden" data-id="8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 5:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6901-20310f 50b848&#10;a0-0e5601-6900f 50b848&#10;a0-0e0-5600f 50b848" onclick="clickFunc(this, 'danger-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503'); return false;" onmouseout="outFunc('danger-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503')" onblur="outFunc('danger-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 6901')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (5601' to 6900')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 5600')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-158e6901-20310f A200FF&#10;a293-158e5601-6900f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503'); return false;" onmouseout="outFunc('problem-1-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503')" onblur="outFunc('problem-1-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (above 6901')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (5601' to 6900')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 5:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/3272ed49-478e-44cf-b91c-a539f325e231_8de4d102d8a7804678d14bac12fa85e0dc463dcb5eb587110b350fb9195f1503">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013-report" class="avy-zone tw-hidden" data-id="479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6601-20310f 50b848&#10;a0-0e4901-6600f 50b848&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013'); return false;" onmouseout="outFunc('danger-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013')" onblur="outFunc('danger-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 6601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4901' to 6600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a339-113e4901-6600f A200FF&#10;a339-113e6601-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013'); return false;" onmouseout="outFunc('problem-1-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013')" onblur="outFunc('problem-1-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#e6e6e6"/></svg> <span class="desc">N to E aspects (4901' to 6600')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#e6e6e6"/></svg> <span class="desc">N to E aspects (above 6601')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/c29920a6-78bb-4086-900c-5731772873c4_479dbbc0268615ac524cb3eb49c702499df9df1dd24684b3d0054699f5e11013">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8-report" class="avy-zone tw-hidden" data-id="606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e5601-20310f fff200&#10;a0-0e4301-5600f fff200&#10;a0-0e0-4300f 50b848" onclick="clickFunc(this, 'danger-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8'); return false;" onmouseout="outFunc('danger-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8')" onblur="outFunc('danger-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 5601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (4301' to 5600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4300')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a339-339e5601-20310f A200FF&#10;a339-339e4301-5600f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8'); return false;" onmouseout="outFunc('problem-1-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8')" onblur="outFunc('problem-1-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 5601')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (4301' to 5600')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/937d1e07-c87e-4133-92d9-dc0b5a926fd8_606fafaa115bdaaef3975229af906dc7298843c42d7c1c5ed0196825d2827ee8">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891-report" class="avy-zone tw-hidden" data-id="76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6201-20310f 50b848&#10;a0-0e4901-6200f 50b848&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891'); return false;" onmouseout="outFunc('danger-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891')" onblur="outFunc('danger-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 6201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4901' to 6200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-158e6201-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891'); return false;" onmouseout="outFunc('problem-1-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891')" onblur="outFunc('problem-1-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (above 6201')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/107c2308-b5fa-4807-b17e-f7ee953c5cda_76677f8b456f0efafa1e5d686775434cdc162b64d79f557880b8eefa6ed09891">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60-report" class="avy-zone tw-hidden" data-id="0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6901-20310f fff200&#10;a0-0e5601-6900f 50b848&#10;a0-0e0-5600f 50b848" onclick="clickFunc(this, 'danger-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60'); return false;" onmouseout="outFunc('danger-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60')" onblur="outFunc('danger-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 6901')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (5601' to 6900')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 5600')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-158e6901-20310f A200FF&#10;a293-158e5601-6900f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60'); return false;" onmouseout="outFunc('problem-1-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60')" onblur="outFunc('problem-1-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (above 6901')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (5601' to 6900')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/225db17a-413e-4142-95b0-0973ccb8227e_0f23c8baa694da6047b905917ff75428ec8d4422697c6a7d6c297ac5ddeb4e60">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea-report" class="avy-zone tw-hidden" data-id="0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6901-20310f fff200&#10;a0-0e5601-6900f fff200&#10;a0-0e0-5600f 50b848" onclick="clickFunc(this, 'danger-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea'); return false;" onmouseout="outFunc('danger-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea')" onblur="outFunc('danger-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 6901')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (5601' to 6900')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 5600')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a158-158e5601-6900f A200FF&#10;a158-158e6901-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea'); return false;" onmouseout="outFunc('problem-1-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea')" onblur="outFunc('problem-1-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (5601' to 6900')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 6901')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/c17cd607-cb28-4739-b976-e55e6d707e84_0ad95550933b2bf6c7470d4f13d5da2c3cfe4b9629b5bbe56522cde4d26ed5ea">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a-report" class="avy-zone tw-hidden" data-id="b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a" data-color="#fff200" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6901-20310f fff200&#10;a0-0e5601-6900f fff200&#10;a0-0e0-5600f 939598" onclick="clickFunc(this, 'danger-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a'); return false;" onmouseout="outFunc('danger-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a')" onblur="outFunc('danger-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 6901')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (5601' to 6900')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (below 5600')</span>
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
                        <strong>Persistent Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a248-248e6901-20310f A200FF&#10;a248-248e5601-6900f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a'); return false;" onmouseout="outFunc('problem-1-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a')" onblur="outFunc('problem-1-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a')" href="#" role="button" aria-label="Copy Persistent Slab rules"><span class="tooltiptext" id="problem-1-tooltip-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 6901')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (5601' to 6900')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/659bbe02-85dd-4a82-9ab4-713e674624eb_b2a14eb464567902bcdf5b0cf1efe870416fee4de1d80d5b1f6d9cbc1b3bd73a">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4-report" class="avy-zone tw-hidden" data-id="2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e5601-20310f fff200&#10;a0-0e4301-5600f 50b848&#10;a0-0e0-4300f 939598" onclick="clickFunc(this, 'danger-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4'); return false;" onmouseout="outFunc('danger-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4')" onblur="outFunc('danger-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 5601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4301' to 5600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (below 4300')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-158e5601-20310f A200FF&#10;a293-158e4301-5600f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4'); return false;" onmouseout="outFunc('problem-1-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4')" onblur="outFunc('problem-1-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (above 5601')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (4301' to 5600')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/08584997-baa0-4eed-a233-4b9d659a9400_2e2d70ec8c53844ea6a0c0d527884ad3d7f76cb269418a8df28a77bd8bc982b4">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da-report" class="avy-zone tw-hidden" data-id="14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da" data-color="#f7941e" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e6201-20310f f7941e&#10;a0-0e4901-6200f fff200&#10;a0-0e0-4900f 50b848" onclick="clickFunc(this, 'danger-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da'); return false;" onmouseout="outFunc('danger-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da')" onblur="outFunc('danger-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#f7941e"
                            
                            ></div> <span class="desc">Considerable (above 6201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (4901' to 6200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4900')</span>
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
                        <strong>Persistent Slab</strong>
                    </dt>
                    <dd class="tw-ml-0">
                        <div class="tooltip avy-copy"><a data-clipboard-text="a68-68e6201-20310f A200FF&#10;a68-68e4901-6200f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da'); return false;" onmouseout="outFunc('problem-1-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da')" onblur="outFunc('problem-1-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da')" href="#" role="button" aria-label="Copy Persistent Slab rules"><span class="tooltiptext" id="problem-1-tooltip-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (above 6201')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">All aspects (4901' to 6200')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/7e61da8b-2736-46b6-af3a-3cfb2f21c20c_14cb3ee8b3d2e2aa8f879077e43aaa6dd865c462104e7f5d161cfc9ba24927da">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609-report" class="avy-zone tw-hidden" data-id="9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e5601-20310f fff200&#10;a0-0e4301-5600f 50b848&#10;a0-0e0-4300f 50b848" onclick="clickFunc(this, 'danger-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609'); return false;" onmouseout="outFunc('danger-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609')" onblur="outFunc('danger-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 5601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (4301' to 5600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4300')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a203-113e5601-20310f A200FF&#10;a203-113e4301-5600f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609'); return false;" onmouseout="outFunc('problem-1-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609')" onblur="outFunc('problem-1-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">SW to E aspects (above 5601')</span>
                            </li>
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#A200FF"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">SW to E aspects (4301' to 5600')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/6f86d75b-d7d7-49d5-acfd-3b85f2b04e93_9476288b73b38d428c40abcdac4a2bc9efcee359e23c201ff05a5b0b45346609">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040-report" class="avy-zone tw-hidden" data-id="0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e5601-20310f fff200&#10;a0-0e4301-5600f fff200&#10;a0-0e0-4300f 50b848" onclick="clickFunc(this, 'danger-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040'); return false;" onmouseout="outFunc('danger-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040')" onblur="outFunc('danger-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 5601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (4301' to 5600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 4300')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a248-113e4301-5600f A200FF&#10;a248-113e5601-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040'); return false;" onmouseout="outFunc('problem-1-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040')" onblur="outFunc('problem-1-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">W to E aspects (4301' to 5600')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#e6e6e6"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">W to E aspects (above 5601')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/ed450e87-2c90-4a2a-8d5c-f4269e4e127e_0ff9e2064580287ebbe6fa690c22577987bfe22d155bcb23730ab01b596e5040">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16-report" class="avy-zone tw-hidden" data-id="22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16" data-color="#50b848" data-subregions="true" data-published="Saturday, November 28, 2026 5:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e7201-20310f 50b848&#10;a0-0e6201-7200f 50b848&#10;a0-0e0-6200f 50b848" onclick="clickFunc(this, 'danger-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16'); return false;" onmouseout="outFunc('danger-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16')" onblur="outFunc('danger-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (above 7201')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (6201' to 7200')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#50b848"
                            
                            ></div> <span class="desc">Low (below 6200')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a293-158e6201-7200f A200FF&#10;a293-158e7201-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16'); return false;" onmouseout="outFunc('problem-1-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16')" onblur="outFunc('problem-1-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16">
                        
                            <li class="tw-py-1 ntl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (6201' to 7200')</span>
                            </li>
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#e6e6e6"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#e6e6e6"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">NW to SE aspects (above 7201')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 5:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/7a374477-f689-4ebe-bcfd-a0b4b6a71704_22f8effd952a627fef02a5c8a7d562795ca1143e8c0a28fa68d13ede54a73d16">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762-report" class="avy-zone tw-hidden" data-id="03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762" data-color="#939598" data-published="Wednesday, November 04, 2026 8:15AM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e3301-20310f 939598&#10;a0-0e2601-3300f 939598&#10;a0-0e0-2600f 939598" onclick="clickFunc(this, 'danger-tooltip-03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762'); return false;" onmouseout="outFunc('danger-tooltip-03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762')" onblur="outFunc('danger-tooltip-03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No forecast (above 3301')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No forecast (2601' to 3300')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No forecast (below 2600')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Wednesday, November 04, 2026 8:15AM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/f0c31cb6-b22b-41d2-8b8d-e3e95bf35bc0_03eb3e06c31ffda095ce133e8c6974197efdccd29c7723d078ef27742ff6a762">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf-report" class="avy-zone tw-hidden" data-id="afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf" data-color="#fff200" data-subregions="true" data-published="Saturday, November 28, 2026 5:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e7501-20310f fff200&#10;a0-0e6601-7500f 939598&#10;a0-0e0-6600f 939598" onclick="clickFunc(this, 'danger-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf'); return false;" onmouseout="outFunc('danger-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf')" onblur="outFunc('danger-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#fff200"
                            
                            ></div> <span class="desc">Moderate (above 7501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (6601' to 7500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (below 6600')</span>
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
                        <div class="tooltip avy-copy"><a data-clipboard-text="a248-203e7501-20310f A200FF" onclick="clickFunc(this, 'problem-1-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf'); return false;" onmouseout="outFunc('problem-1-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf')" onblur="outFunc('problem-1-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf')" href="#" role="button" aria-label="Copy Wind Slab rules"><span class="tooltiptext" id="problem-1-tooltip-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                        <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf">
                        
                            <li class="tw-py-1 atl">
                                <svg class="avy-rose tw-float-left tw-mr-2" style="clear: both;" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 10L6.36 1.22A9.5 9.5 0 0 1 13.64 1.22Z" fill="#A200FF"/><path d="M10 10L13.64 1.22A9.5 9.5 0 0 1 18.78 6.36Z" fill="#A200FF"/><path d="M10 10L18.78 6.36A9.5 9.5 0 0 1 18.78 13.64Z" fill="#A200FF"/><path d="M10 10L18.78 13.64A9.5 9.5 0 0 1 13.64 18.78Z" fill="#A200FF"/><path d="M10 10L13.64 18.78A9.5 9.5 0 0 1 6.36 18.78Z" fill="#A200FF"/><path d="M10 10L6.36 18.78A9.5 9.5 0 0 1 1.22 13.64Z" fill="#e6e6e6"/><path d="M10 10L1.22 13.64A9.5 9.5 0 0 1 1.22 6.36Z" fill="#A200FF"/><path d="M10 10L1.22 6.36A9.5 9.5 0 0 1 6.36 1.22Z" fill="#A200FF"/></svg> <span class="desc">W to S aspects (above 7501')</span>
                            </li>
                        
                        </ul>
                    </dd>
                </div>
                
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">problem </span>layer</summary><div class="avy-howto-body"><p>Problem aspects and elevations show where the forecaster expects each problem to be most widespread or most sensitive, not hard boundaries. A problem can also exist on neighboring aspects and elevations, and unshaded slopes aren't free of it.</p><p>Gullies, ridges and convex rolls face many directions within one slope, so one slope can fall partly inside and partly outside the shading. A slope outside the shading can still be threatened by a shaded slope above it. Read the forecast's problem description for likelihood, size and distribution.</p></div></details>
            </div>
            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Saturday, November 28, 2026 5:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/b4feee50-ed49-4d26-89aa-2137a6f5017f_afe9ffd14c0637d10e2530857f8e7a8cba0277f33351d3b31c8f37f4111c6ecf">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e-report" class="avy-zone tw-hidden" data-id="426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e" data-color="#939598" data-subregions="true" data-published="Friday, October 02, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e7501-20310f 939598&#10;a0-0e6601-7500f 939598&#10;a0-0e0-6600f 939598" onclick="clickFunc(this, 'danger-tooltip-426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e'); return false;" onmouseout="outFunc('danger-tooltip-426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e')" onblur="outFunc('danger-tooltip-426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (above 7501')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (6601' to 7500')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (below 6600')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Friday, October 02, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/7de2860d-58a5-4cbd-94a4-519c762b1b79_426b4bc4f761f2890921214b32ed3bf9f5de086f39b6f755296daf3a3048587e">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d-report" class="avy-zone tw-hidden" data-id="2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d" data-color="#939598" data-subregions="true" data-published="Wednesday, November 25, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e2001-20310f 939598&#10;a0-0e1301-2000f 939598&#10;a0-0e0-1300f 939598" onclick="clickFunc(this, 'danger-tooltip-2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d'); return false;" onmouseout="outFunc('danger-tooltip-2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d')" onblur="outFunc('danger-tooltip-2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (above 2001')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (1301' to 2000')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">Early season (below 1300')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-light-red tw-bg-washed-red tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Low confidence elevation bands.</b>
                No published elevation bands were found for this zone, so these are a rough estimate.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Wednesday, November 25, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/4464334b-791f-45e9-aef0-b17a74368874_2b27cc579bf40b0d3360a5ffe527102213d07f32526775c4e2f0af58e02f8d3d">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
        <div id="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5-report" class="avy-zone tw-hidden" data-id="ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5" data-color="#939598" data-published="Wednesday, November 25, 2026 4:00PM">
            
            <section class="avy-layers" aria-label="CalTopo layers">
            
            
            <div class="avy-layer">
            <dl class="tw-text-sm tw-m-0">
                <dt>
                    <strong>Avalanche Danger</strong>
                </dt>
                <dd class="tw-ml-0">
                    <div class="tooltip avy-copy"><a data-clipboard-text="a0-0e5601-20310f 939598&#10;a0-0e4301-5600f 939598&#10;a0-0e0-4300f 939598" onclick="clickFunc(this, 'danger-tooltip-ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5'); return false;" onmouseout="outFunc('danger-tooltip-ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5')" onblur="outFunc('danger-tooltip-ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5')" href="#" role="button" aria-label="Copy danger rules"><span class="tooltiptext" id="danger-tooltip-ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5" aria-live="polite">Copy rules</span><img style="width: 15px;" src="/assets/images/svg/copy-icon.svg" alt=""></a></div>
                    <ul class="tw-list-none tw-pl-0 tw-mt-1 tw-mb-0 tw-font-mono tw-text-xs rules-ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5">
                    
                        <li class="tw-py-1 atl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (above 5601')</span>
                        </li>
                    
                        <li class="tw-py-1 ntl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (4301' to 5600')</span>
                        </li>
                    
                        <li class="tw-py-1 btl">
                            <div style="clear: both;" class="dynamic-color tw-float-left tw-mr-2 tw-h-4 tw-w-4"
                            
                                data-color1="#939598"
                            
                            ></div> <span class="desc">No rating (below 4300')</span>
                        </li>
                    
                    </ul>
                </dd>
            </dl>
            <details class="avy-howto"><summary>How to use this <span class="tw-sr-only">danger </span>layer</summary><div class="avy-howto-body"><p>Danger ratings are regional. Each rating covers a whole elevation band across the forecast zone, not any single slope, and danger varies within a band. Treeline shifts with aspect, terrain and local weather, so band edges aren't lines.</p><p>A Low or Moderate rating doesn't mean every slope is safe: isolated dangerous slopes can exist at any level. Use the rating to set expectations for the day, not to pick slopes.</p></div></details>
            </div>
            

            
            
            </section>
            

            
            <div class="tw-text-sm tw-text-black/70 tw-border-0 tw-border-l-4 tw-border-solid tw-border-gold tw-bg-washed-yellow tw-p-2 tw-rounded tw-my-4 tw-leading-normal" role="note">
                <b>Medium confidence elevation bands.</b>
                Avalanche Canada doesn't publish numeric elevation bands, so these are derived from elevations mentioned in its past forecasts.
                Adjust them in CalTopo by editing the layer.
            </div>
            
            
            <div class="tw-bg-near-white tw-rounded tw-px-4 tw-py-2 tw-mt-4 tw-text-center tw-text-black/60">
            
            <p class="tw-text-xs ns:tw-text-sm tw-font-mono tw-mt-1 tw-mb-2">
                <strong>Issued at:</strong> Wednesday, November 25, 2026 4:00PM
            </p>
            
            
            <p class="tw-text-sm tw-my-1 tw-max-w-measure tw-mx-auto">
                Forecast data from <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/">Avalanche Canada</a>. This site is not affiliated with or endorsed by them. Read the <a class="tw-no-underline fancy-link tw-relative tw-text-dark-gray tw-font-bold" href="https://avalanche.ca/forecasts/498d6b29-f5d7-4628-8a89-b8ac75ba94e0_ff27f89a78600ce8622e02e807bc89b31d7f1876832b9dc0ceab5b43cab072e5">full forecast</a> before heading out.
            </p>
            
            </div>
            
        </div>
        
    </div>
    <div class="tw-px-4 tw-w-full ns:tw-w-1/2 tw-mt-8 ns:tw-mt-0">
        <div class="avy-map-card avy-map-framed">
            <h3 class="avy-layer-title">Canada Forecast Zones</h3>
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