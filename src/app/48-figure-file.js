/* ============ A figure as a file for the iPhone's own 3D viewer ============ */
// FIGFILE.make(V, tall, stop) turns a figure (48-figure.js) into a USDZ file: a zip without packing in which every file starts at a multiple of 64 bytes, with the shape written as text and its colours as a small picture. It is made on the phone, and the same companion always gives the same file. tall: its height in meters, TALL unless you say otherwise. It stands with its feet at 0, on a table of its own: the viewer adds the light, the shadow and the camera.
// FIGFILE.can(): this phone opens such a file from a link. The way it is opened is in 48-figure-show.js.
const FIGFILE = (()=>{
  const TALL = .12, CELL = 4, enc = s => new TextEncoder().encode(s), le = (v,n) => Array.from({ length:n }, (_,i)=>(v>>>(8*i))&255), be = v => le(v,4).reverse();
  const TABLE = new Uint32Array(256).map((_,n)=>{ for(let k=0;k<8;k++) n = n&1 ? 0xedb88320^(n>>>1) : n>>>1; return n; }), crc = b => { let c = 0xffffffff; for(let i=0;i<b.length;i++) c = TABLE[(c^b[i])&255]^(c>>>8); return (c^0xffffffff)>>>0; };
  const join = L => { const all = new Uint8Array(L.reduce((n,b)=>n+b.length,0)); let at = 0; for(const b of L){ all.set(b, at); at += b.length; } return all; };
  // A picture in which every colour is a small square, side squares in a row. Written by hand, not by a canvas: some phones blur what a canvas gives back.
  function png(colors, side, on){
    const W = side*CELL, row = W*3+1, raw = new Uint8Array(row*W); for(let y=0;y<W;y++) for(let x=0;x<W;x++){ const i = Math.floor(y/CELL)*side+Math.floor(x/CELL), n = colors[i] && on(i) ? parseInt(colors[i].slice(1),16) : 0; raw.set([n>>16, n>>8&255, n&255], y*row+1+x*3); }
    let a = 1, b = 0; for(const v of raw){ a = (a+v)%65521; b = (b+a)%65521; } const body = [new Uint8Array([0x78,1])]; for(let i=0;i<raw.length;i+=65535){ const part = raw.subarray(i,i+65535); body.push(new Uint8Array([i+65535>=raw.length ? 1 : 0, ...le(part.length,2), ...le(~part.length&65535,2)]), part); } body.push(new Uint8Array([...le(b,2).reverse(), ...le(a,2).reverse()]));
    const piece = (name, data) => { const x = join([enc(name), data]); return join([new Uint8Array(be(data.length)), x, new Uint8Array(be(crc(x)))]); };
    return join([new Uint8Array([137,80,78,71,13,10,26,10]), piece('IHDR', new Uint8Array([...be(W),...be(W),8,2,0,0,0])), piece('IDAT', join(body)), piece('IEND', new Uint8Array(0))]); }
  function zip(files){
    const body = [], dir = []; let at = 0;
    for(const [name, data] of files){ const nm = enc(name), pad = (64-(at+30+nm.length+4)%64)%64, extra = [...le(0x1986,2),...le(pad,2),...Array(pad).fill(0)], core = [...le(10,2),0,0,0,0,0,0,...le(0x21,2),...le(crc(data),4),...le(data.length,4),...le(data.length,4),...le(nm.length,2)];
      dir.push([80,75,1,2,...le(10,2),...core,0,0,0,0,0,0,0,0,0,0,0,0,...le(at,4),...nm]); const head = [80,75,3,4,...core,...le(extra.length,2),...nm,...extra]; body.push(new Uint8Array(head), data); at += head.length+data.length; }
    const list = dir.flat(); return join([...body, new Uint8Array([...list, 80,75,5,6,0,0,0,0,...le(files.length,2),...le(files.length,2),...le(list.length,4),...le(at,4),0,0])]); }
  function* text(V, tall){
    const { quads, lo, hi } = yield* FIG3D.skin(V, true), side = V.colors.length>256 ? 32 : 16, foot = hi[1], n = v => String(+v.toFixed(4)), X = n(-V.cx), Z = n(-V.cz), size = +(tall/(foot-lo[1])).toFixed(7), at = [], to = [], uv = [], ids = []; let i = 0;
    // Corners are whole blocks; the two steps above the shape put it in the middle and make it as tall as asked.
    for(const q of quads){ const C = FIG3D.corners(q); if(q.s>0) C.reverse(); const d = [0,0,0]; d[q.a] = q.a===1 ? -q.s : q.s; const N = `(${d})`, U = `(${n((q.v%side+.5)/side)},${n(1-(Math.floor(q.v/side)+.5)/side)})`; for(const [x,y,z] of C){ at.push(`(${x},${foot-y},${z})`); to.push(N); uv.push(U); ids.push(i++); } if(!(i%2000)) yield; }
    const picture = name => `            def Shader "${name}"
            {
                uniform token info:id = "UsdUVTexture"
                asset inputs:file = @textures/${name.toLowerCase()}.png@
                float4 inputs:fallback = (0, 0, 0, 1)
                token inputs:sourceColorSpace = "sRGB"
                float2 inputs:st.connect = </Figure/Look/Paint/Place.outputs:result>
                token inputs:wrapS = "clamp"
                token inputs:wrapT = "clamp"
                float3 outputs:rgb
            }
`, lit = V.lit.size>0;
    return { side, faces:quads.length, text:`#usda 1.0
(
    defaultPrim = "Figure"
    metersPerUnit = 1
    upAxis = "Y"
)

def Xform "Figure" (
    assetInfo = {
        string name = "Figure"
    }
    kind = "component"
)
{
    def Xform "Stand"
    {
        float3 xformOp:scale = (${size}, ${size}, ${size})
        float3 xformOp:translate = (${X}, 0, ${Z})
        uniform token[] xformOpOrder = ["xformOp:scale", "xformOp:translate"]

        def Mesh "Body" (
            prepend apiSchemas = ["MaterialBindingAPI"]
        )
        {
            uniform bool doubleSided = 1
            float3[] extent = [(${lo[0]}, 0, ${lo[2]}), (${hi[0]}, ${foot-lo[1]}, ${hi[2]})]
            int[] faceVertexCounts = [${quads.map(()=>4)}]
            int[] faceVertexIndices = [${ids}]
            rel material:binding = </Figure/Look/Paint>
            normal3f[] normals = [${to}] (
                interpolation = "vertex"
            )
            point3f[] points = [${at}]
            texCoord2f[] primvars:st = [${uv}] (
                interpolation = "vertex"
            )
            uniform token subdivisionScheme = "none"
        }
    }

    def Scope "Look"
    {
        def Material "Paint"
        {
            token outputs:surface.connect = </Figure/Look/Paint/Surface.outputs:surface>

            def Shader "Surface"
            {
                uniform token info:id = "UsdPreviewSurface"
                color3f inputs:diffuseColor.connect = </Figure/Look/Paint/Colors.outputs:rgb>${lit ? `
                color3f inputs:emissiveColor.connect = </Figure/Look/Paint/Glow.outputs:rgb>` : ''}
                float inputs:metallic = 0
                float inputs:roughness = 0.9
                token outputs:surface
            }

            def Shader "Place"
            {
                uniform token info:id = "UsdPrimvarReader_float2"
                string inputs:varname = "st"
                float2 outputs:result
            }

${picture('Colors')}${lit ? '\n'+picture('Glow') : ''}        }
    }
}
` }; }
  async function make(V, tall=TALL, stop){ const T = await FIG3D.inPauses(text(V, tall), stop); if(!T) return null; const files = [['figure.usda', enc(T.text)], ['textures/colors.png', png(V.colors, T.side, ()=>true)]]; if(V.lit.size) files.push(['textures/glow.png', png(V.colors, T.side, i=>V.lit.has(i))]); return { bytes:zip(files), faces:T.faces }; }
  const can = () => { try{ return document.createElement('a').relList.supports('ar'); }catch(e){ return false; } };
  return { make, can, TALL, TYPE:'model/vnd.usdz+zip' };
})();
