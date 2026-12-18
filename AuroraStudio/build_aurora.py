"""Aurora / original electric crossover, metres, +X forward. Run in Blender background."""
import bpy, bmesh, os, math, sys, json
from math import sin,cos,pi,sqrt,exp
from mathutils import Vector
from pathlib import Path
out=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system="METRIC"
sc.unit_settings.scale_length=1.0
def material(name, color, metal=0, rough=.4, glow=0, coat=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    rgba=(*color,1.)
    m.diffuse_color=rgba
    p.inputs['Base Color'].default_value=rgba
    p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    p.inputs['Coat Weight'].default_value=coat
    p.inputs['Coat Roughness'].default_value=.14
    if glow:
        p.inputs['Emission Color'].default_value=rgba
        p.inputs['Emission Strength'].default_value=glow
    return m
blue=material("AuroraPaint",(.012,.125,.46),.61,.24,coat=.65)
glass=material("SolarGlass",(.009,.021,.041),.79,.184,coat=.35)
black=material("BlackCeramic",(.008,.011,.016),.28,.27)
trim=material("Basalt",(.023,.031,.044),.45,.39)
seal=material("Gasket",(.004,.005,.008),0,.7)
alloy=material("PolishedAlloy",(.58,.653,.744),.83,.185)
gun=material("Titanium",(.108,.127,.154),.78,.26)
rubber=material("Tread",(.012,.014,.018),0,.62)
driving=material("Daylight",(.63,.88,1.),.1,.16,3.)
rear=material("Ruby",(.95,.006,.011),.25,.24,2.)
accent=material("Caliper",(1,.107,.008),.42,.23)
meshlist=[]
def mesh(name, mat, points, faces, smooth=True, closed=True):
    me=bpy.data.meshes.new(name)
    me.from_pydata(points,[],faces)
    me.update()
    if closed:
        bm=bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(me)
        bm.free()
    me.materials.append(mat)
    for f in me.polygons:f.use_smooth=smooth
    ob=bpy.data.objects.new(name,me)
    sc.collection.objects.link(ob)
    meshlist.append(ob)
    return ob
def strip(name,mat,rows,loop=False,caps=False,rev=False,smooth=True):
    n=len(rows[0])
    faces=[]
    for i in range(len(rows)-1):
        for j in range(n if loop else n-1):
            a=i*n+j;b=i*n+(j+1)%n
            faces.append((a,b,b+n,a+n) if rev else (a,a+n,b+n,b))
    if caps:
        faces += [tuple(range(n)),tuple(range(len(rows)*n-1,(len(rows)-1)*n-1,-1))]
    return mesh(name,mat,[p for row in rows for p in row],faces,smooth,caps)
def unit(t):return max(0,min(1,t))
def ramp(t):
    t=unit(t)
    return t*t*(3-2*t)
def mix(a,b,t):return a+(b-a)*t
def seq(a,b,n):return [mix(a,b,i/n) for i in range(n+1)]
def curve(name,m,pts,r,n=6,wrap=False):
    # Parallel-transport the cross sections along the curve.
    path=[Vector(p) for p in pts]
    frames=[]
    old=None
    for i,p in enumerate(path):
        t=(path[(i+1)%len(path) if wrap else min(len(path)-1,i+1)]-path[i-1 if wrap else max(0,i-1)]).normalized()
        if old is None:old=Vector((0,0,1) if abs(t.z)<.9 else (0,1,0))
        b=t.cross(old).normalized()
        a=b.cross(t)
        old=a
        frames.append([p+(cos(v)*a+sin(v)*b)*r for v in seq(0,2*pi,n)[:-1]])
    if wrap:
        rows=frames
        faces=[(i*n+j,((i+1)%len(rows))*n+j,((i+1)%len(rows))*n+(j+1)%n,i*n+(j+1)%n) for i in range(len(rows)) for j in range(n)]
        return mesh(name,m,[p for row in rows for p in row],faces)
    return strip(name,m,frames,True,True)
def box(name,m,center,size,bevel=0,rot=(0,0,0)):
    x,y,z=[v*.5 for v in size]
    pts=[(a*x,b*y,c*z) for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
    ob=mesh(name,m,pts,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],False)
    ob.location=center
    ob.rotation_euler=rot
    if bevel:
        mod=ob.modifiers.new("Rolled edge","BEVEL");mod.width=bevel;mod.segments=3;mod.harden_normals=True
    return ob
def interp(table,x):
    # Hermite interpolation with flat extrema for automotive highlight lines.
    for i in range(len(table)-1):
        a,ya=table[i];b,yb=table[i+1]
        if x<=b:
            def slope(j):
                if j==0 or j==len(table)-1:return (yb-ya)/(b-a)
                x0,y0=table[j-1];x1,y1=table[j];x2,y2=table[j+1]
                return 0 if (y2-y1)*(y1-y0)<=0 else (y2-y0)/(x2-x0)
            u=unit((x-a)/(b-a))
            return mix(ya,yb,ramp(u))+(b-a)*u*(1-u)*((1-u)*slope(i)-u*slope(i+1))
    return table[-1][1]
# Body panels. Wheel wells follow the edge of the sheet metal.
L=2.39
axles=(-1.484,1.49)
def crown(x):return interp([(-L,1.097),(-2.22,1.146),(-1.54,1.166),(-.48,1.085),(.45,1.055),(1.36,1.04),(1.73,1.007),(2.22,.922),(L,.837)],x)
def breadth(x):return interp([(-L,.878),(-2.08,.965),(-1.54,.991),(-.75,.943),(.25,.928),(1.05,.956),(1.54,.984),(2.13,.938),(L,.852)],x)
def bend(x,y):
    return x-(1 if x>0 else -1)*(.177 if x>0 else .134)*abs(y)**3*ramp((abs(x)-1.83)/.56)
def arch(x):
    delta=min(abs(x-a) for a in axles)
    if delta>=.469:return .205
    if delta>.445:return .205+(.469-delta)/.024*.195
    return .4+sqrt(max(0,.445**2-delta**2))
def side(x,z):
    shoulder=crown(x)-.075
    flare=.019*exp(-((z-arch(x)-.04)/.088)**2)*ramp((arch(x)-.21)/.21)
    return breadth(x)-.041*ramp((.63-z)/.36)-.026*exp(-((z-.64)/.16)**2)+flare-.062*ramp((z-shoulder)/.074)
xs=seq(-L,L,44)
for a in axles:
    xs.extend([a+u for u in (-.469,-.458,.458,.469)])
    xs.extend([a+.445*cos(t) for t in seq(0,pi,28)])
xs=sorted(set(round(x,6) for x in xs))
def edge(x,s,z,d=0):return (bend(x,side(x,z)),s*(side(x,z)+d),z)
def top(x,y):
    return crown(x)+.006+.019*(1-y*y)-.016*ramp((abs(y)-.62)/.31)+.027*exp(-((abs(y)-.695)/.127)**2)*ramp((x-.62)/.91)
for s in (-1,1):
    rows=[]
    for x in xs:
        low=arch(x)
        h=crown(x)
        row=[edge(x,s,mix(low,h-.088,t)) for t in (0,.061,.20,.35,.54,.72,.875,1)]
        row += [edge(x,s,h-d) for d in (.065,.042,.026,.011,.005)]
        row += [(bend(x,y),s*y,top(x,y)) for y in (.862*breadth(x),.775*breadth(x),.68*breadth(x),.54,.42,.2,0)]
        rows.append(row)
    strip("Sculpted body",blue,rows,rev=s>0)
    strip("Undertray",seal,[[edge(x,s,arch(x)),(bend(x,.68),s*.68,arch(x)-.009),(bend(x,.646),s*.646,.191),(x,0,.191)] for x in xs],rev=s<0)
    for a in axles:
        xx=[x for x in xs if abs(x-a)<.470]
        strip("Wheel arch cladding",trim,[[edge(x,s,arch(x)+dz,offset) for dz,offset in [(0,0),(-.008,.006),(.006,.013),(.024,.012),(.035,.002)]] for x in xx],rev=s>0)
    for a,b in [(-1.015,1.021)]:
        strip("Rocker",black,[[edge(x,s,.214,.002),edge(x,s,.247,.015),edge(x,s,.292,.014),edge(x,s,.325,.002)] for x in seq(a,b,20)],rev=s>0)
    curve("Sill blade",gun,[edge(x,s,.299+.020*x,.019) for x in seq(-1.01,1.014,22)],.014)
    for x in [-1.005,-.336,1.015]:
        curve("Door shutline",seal,[edge(x+.042*sin((z-.35)*4)+(.115*ramp((z-.7)/.4) if x<-.9 else 0),s,z,.004) for z in seq(.33,crown(x)-.04,16)],.004,5)
    for x in [-.753,-.135]:
        curve("Flush handle",black,[edge(t,s,.897-.042*t,.007) for t in seq(x-.074,x+.074,5)],.014)
        curve("Handle satin edge",alloy,[edge(t,s,.899-.042*t,.021) for t in seq(x-.063,x+.063,4)],.004)
    for k in [-1,1]:
        strip("Corner return",trim,[[edge(x,s,.191,-.005),edge(x,s,.184,.008),edge(x,s,.229,.019),edge(x,s,.289,.018),edge(x,s,.304,.003)] for x in seq(k*1.966,k*L,12)],rev=k*s>0)
    curve("Hood crease",blue,[(bend(x,y),s*y,top(x,y)+.001) for x in seq(1.19,2.29,20) for y in [.55+.12*(x-1.22)]],.006)

# Daylight opening, curved canopy and glazed roof. A single continuous skin
# runs from the windscreen cowl to the integrated rear spoiler.
profile=[(-2.23,1.12),(-2.085,1.306),(-1.72,1.535),(-1.44,1.61),(-.97,1.647),(-.35,1.657),(.02,1.623),(.277,1.546),(.63,1.372),(1.18,1.062)]
def roof(x):return interp(profile,x)
def base(x):return crown(x)-.052
def horizon(x):return .872-.02*cos(x*2)+.007*x
def width(x,t):return horizon(x)-(.149*t+.022*t*t)*unit((roof(x)-base(x))/.528)
def window(x,t,s,dist=0):return (x,s*(width(x,t)+dist),mix(base(x),roof(x)-.054,t))
def skylight(x,t,s,dz=0):
    y=width(x,1)
    return x,s*y*t,roof(x)-.054*t**5+dz
cab=seq(-2.23,1.18,36)
for s in [-1,1]:
    strip("Canopy",glass,[[window(x,t,s) for t in (-.075,0,.14,.4,.69,.9,1)]+[skylight(x,t,s) for t in (.96,.89,.77,.59,.39,.2,0)] for x in cab],rev=s>0)
    strip("Swept roof rail",blue,[[window(x,.889,s,.007),window(x,.99,s,.014),skylight(x,.976,s,.012),skylight(x,.86,s,.008),skylight(x,.826,s,.003)] for x in cab],rev=s>0)
    curve("Blade surround",alloy,[window(x,.886,s,.009) for x in seq(-1.92,.963,34)],.008)
    curve("Beltline",black,[window(x,.028,s,.012) for x in cab],.021)
    curve("Window ledge",alloy,[edge(x,s,crown(x)-.043,.008) for x in cab],.006)
    for name,a,b,w,m in [("A pillar",1.108,.267,.083,blue),("B pillar",-.286,-.435,.06,black),("C pillar",-1.238,-1.128,.041,black),("Sail panel",-2.04,-1.576,.133,blue)]:
        strip(name,m,[[window(x,t,s,.017) for x in seq(mix(a,b,t)-w,mix(a,b,t)+w,4)] for t in seq(.009,.889 if m==black else .961,14)],rev=s<0)
    strip("Mirror arm",trim,[[(x,y*s,z) for x,y,z in pts] for pts in [[(.71,.855,1.054),(.638,.86,1.089),(.54,.849,1.075),(.615,.852,1.045)],[(.67,1.026,1.14),(.632,1.02,1.153),(.588,1.018,1.149),(.618,1.01,1.115)]]] ,True,True)
    box("Mirror shell",blue,(.613,s*1.018,1.166),(.163,.252,.116),.052,(0,-.03,s*.12))
    box("Mirror insert",gun,(.535,s*1.01,1.167),(.018,.181,.076),.006,(0,-.03,s*.12))
    box("Turn signal",driving,(.678,s*1.055,1.154),(.014,.151,.009),.004,(0,-.03,s*.12))
    for x in (-1.47,.114):
        curve("Roof surround",trim,[skylight(x,t,s,.003) for t in seq(0,.859,18)],.019)
    curve("Cowl",black,[skylight(1.172,t,s,.004) for t in seq(0,1,16)],.019)
box("Air blade",black,(-1.863,0,1.554),(.294,1.474,.052),.024,(0,.119,0))
box("Center stop lamp",rear,(-2.011,0,1.572),(.016,.58,.012),.005)
# Front and rear light signatures follow the compound bumper radius.
for k in [1,-1]:
    b=L*k
    def fascia(y,z,offset=0):return (bend(b,y)+offset*k,y,z)
    strip("Fascia",blue,[[fascia(u*side(b,z),z) for u in seq(-1,1,36)] for z in [.19,.23,.361,.51,.684,crown(b)-.09,crown(b)-.045,crown(b)-.006]],rev=k>0)
    strip("Header",blue,[[fascia(u*side(b,crown(b)-.006),mix(crown(b)-.006,top(b,u*side(b,crown(b)-.006)),v)) for u in seq(-1,1,36)] for v in (0,1)],rev=k>0)
    strip("Lower valance",trim,[[fascia(u*side(b,z),z,offset) for u in seq(-1,1,36)] for z,offset in ((.181,-.05),(.201,.014),(.244,.013),(.295,.002))],rev=k>0)
    def bar(name,m,ystart,yend,func,h,d=0):
        strip(name,m,[[fascia(y,func(y)+t,d+f) for y in seq(ystart,yend,24 if yend-ystart>.25 else 2)] for t,f in [(-h,-.004),(-h*.84,.001),(h*.88,.001),(h,-.004)]],rev=k>0)
    band=(lambda y:.732+.065*y*y) if k==1 else (lambda y:.929+.093*y*y)
    bar("Optical housing",black,-.821,.821,band,.049,.011)
    bar("Light ribbon",driving if k==1 else rear,-.816,.816,band,.008 if k==1 else .012,.018)
    for s in (-1,1):
        for i in range(5):
            y=(.50+i*.065)*s
            bar("Matrix LED",driving if k==1 else rear,y-.023,y+.023,lambda a:band(a)-.028,.008,.017)
        if k==1:
            # Dual vertical air curtains and running light.
            strip("Cooling duct",black,[[fascia(s*mix(.597-.072*t,.747+.053*t,u),.34+.329*t,.018) for u in seq(0,1,6)] for t in seq(0,1,6)],rev=s>0)
            for i in range(4):
                z=.383+.074*i
                curve("Intake fin",gun,[fascia(y*s,z,.022) for y in seq(.608,.73,6)],.007)
            curve("Running lamp",driving,[fascia(s*y,z,.022) for z,y in [(.392,.751),(.631,.789),(.682,.799),(.709,.787),(.724,.752),(.730,.7)]],.011)
            curve("Front split lip",alloy,[fascia(s*y,.228+.077*(y/.78)**3,.018) for y in seq(.012,.777,14)],.012)
        else:
            curve("Rear reflector",rear,[fascia(s*y,.397,.012) for y in seq(.57,.745,12)],.012)
    if k==1:
        strip("Lower intake",seal,[[fascia(u*(.581-.102*t),.278+.185*t,.012) for u in seq(-1,1,24)] for t in [0,1]],rev=True)
        for i in range(4):
            curve("Grille vane",trim,[fascia(y,.302+i*.039,.021) for y in seq(-.507,.507,16)],.008)
        box("Front registration",black,(2.423,0,.379),(.024,.51,.118),.009)
        curve("Aurora badge",alloy,[fascia(y,z,.0065) for y,z in [(-.058,.592),(0,.663),(.058,.592)]],.008)
        curve("Aurora badge",driving,[fascia(y,z,.004) for y,z in [(-.02,.602),(0,.624),(.02,.602)]],.005)
    else:
        box("Rear registration",black,(-2.402,0,.584),(.024,.498,.125),.011)
        for y in seq(-.554,.554,6):
            box("Diffuser",black,(-2.316,y,.204),(.226,.029,.126),.013,(0,.12,0))
    # Lettering is modeled geometry and has no external font dependency.
    cu=bpy.data.curves.new("Nameplate","FONT")
    cu.body="A U R O R A";cu.size=.071;cu.extrude=.0015;cu.align_x="CENTER";cu.align_y="CENTER"
    ob=bpy.data.objects.new("Nameplate",cu);sc.collection.objects.link(ob);cu.materials.append(driving if k==1 else alloy)
    ob.location=(2.436,0,.381) if k==1 else (-2.401,0,.762)
    ob.rotation_euler=(pi/2,0,k*pi/2)
    meshlist.append(ob)

body=list(meshlist)
meshlist.clear()
# One wheel assembly in local space. +Y is outboard, centre on the hub.
def lathe(name,m,section,n=44):
    pts=[(r*cos(a),y,r*sin(a)) for r,y in section for a in seq(0,2*pi,n)[:-1]]
    faces=[(j*n+i,j*n+(i+1)%n,((j+1)%len(section))*n+(i+1)%n,((j+1)%len(section))*n+i) for j in range(len(section)) for i in range(n)]
    return mesh(name,m,pts,faces)
lathe("Tyre",rubber,[(.287,-.121),(.344,-.13),(.383,-.119),(.398,-.095),(.4,-.069),(.4,.069),(.398,.098),(.389,.114),(.371,.124),(.363,.127),(.317,.129),(.3,.124),(.287,.122)],64)
lathe("Sidewall",trim,[(.349,.128),(.351,.13),(.355,.129),(.355,.127)])
lathe("Rim",alloy,[(.286,.097),(.285,.123),(.292,.131),(.304,.132),(.308,.121),(.307,.104)])
lathe("Barrel",black,[(.269,-.097),(.269,.122),(.286,.126),(.29,-.097)])
lathe("Ventilated rotor",gun,[(.037,.05),(.041,.079),(.219,.079),(.225,.074),(.225,.047)])
lathe("Rotor edge",alloy,[(.193,.078),(.193,.08),(.204,.08),(.204,.078)])
box("Brake caliper",accent,(-.173,.085,0),(.085,.046,.204),.017)
for j in range(5):
    a=2*pi*j/5
    def spoke(name,m,outline,y,depth):
        rows=[]
        for offset in (0,depth):
            rows.append([(x*cos(a)-z*sin(a),y+offset+.022*x,x*sin(a)+z*cos(a)) for x,z in outline])
        ob=strip(name,m,rows,True,True,smooth=False)
        mod=ob.modifiers.new("Rim chamfer","BEVEL");mod.width=.0025;mod.segments=2;mod.harden_normals=True
    spoke("Aero web",trim,[(.025,-.046),(.287,-.059),(.281,.078),(.101,.058),(.039,.035)],.095,.021)
    spoke("Machined blade",alloy,[(.044,-.021),(.278,-.061),(.293,-.022),(.141,.004),(.061,.019)],.117,.01)
    spoke("Machined fork",alloy,[(.113,.003),(.285,.053),(.28,.078),(.16,.031)],.117,.009)
lathe("Centre lock",alloy,[(.011,.083),(.011,.128),(.061,.132),(.072,.13),(.074,.104)],32)
lathe("Hub cap",black,[(.005,.123),(.005,.137),(.052,.137),(.054,.123)],32)
curve("Hub badge",alloy,[(-.024,.14,-.015),(0,.14,.021),(.024,.14,-.015)],.004)
wheel=list(meshlist)
bpy.context.view_layer.update()
def select(objects):
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects:ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
def assemble(name,items):
    select(items)
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.join()
    obj=bpy.context.object
    obj.name=name
    obj.data.name=name
    for uv in list(obj.data.uv_layers):obj.data.uv_layers.remove(uv)
    return obj
# Keep editable construction in the source. Do final joins only in a disposable session.
def place(obj,i,j):
    obj.location=(axles[i],j*.862,.4)
    obj.rotation_euler.z=pi if j<0 else 0
    obj.name=("Front" if i else "Rear")+("Left" if j>0 else "Right")
tire=assemble('Wheel',wheel)
wheels=[]
for i,j in [(0,-1),(0,1),(1,-1),(1,1)]:
    ob=tire if i==1 and j==1 else tire.copy()
    if ob!=tire:sc.collection.objects.link(ob)
    place(ob,i,j)
    wheels.append(ob)
# Selectable studio rig, excluded from the GLB.
def aim(ob,p):
    ob.rotation_euler=(Vector(p)-ob.location).to_track_quat('-Z','Y').to_euler()
def softbox(name,location,size,height,energy,color):
    light=bpy.data.lights.new(name,'AREA');light.shape='RECTANGLE'
    light.size=size;light.size_y=height;light.energy=energy;light.color=color
    ob=bpy.data.objects.new(name,light);sc.collection.objects.link(ob)
    ob.location=location;aim(ob,(0,0,.86))
softbox('Key',(2,-4,6),6,2.1,850,(.92,.955,1))
softbox('Rim',(-3,3,4),5,1.1,1050,(.69,.8,1))
softbox('Strip',(-3,-4,3.5),3,.6,210,(.78,.9,1))
softbox('Front',(5,1,3),4,2,600,(1,.96,.92))
sc.world=bpy.data.worlds.new('Pearl')
sc.world.color=(.45,.5,.57)
meshlist.clear()
floor=box("Cyclorama",material("Studio",(.51,.57,.66),.04,.42),(0,0,-.055),(200,200,.1))
cam=bpy.data.objects.new("Hero",bpy.data.cameras.new('Hero'))
sc.collection.objects.link(cam)
cam.location=(6.95,-8.75,3.05)
cam.data.lens=62
aim(cam,(.13,0,.8))
sc.camera=cam
sc.render.engine='CYCLES'
sc.cycles.samples=12;sc.cycles.use_denoising=True
sc.render.resolution_percentage=100
sc.render.resolution_x=1200;sc.render.resolution_y=630
sc.render.image_settings.file_format="PNG"
sc.render.filepath="//Aurora-preview.png"
bpy.context.preferences.filepaths.save_version=0
select(body)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active
            sp.overlay.show_overlays=False
            sp.region_3d.view_perspective='CAMERA'
            sp.shading.color_type='MATERIAL'
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Aurora.blend"),compress=True)
hull=assemble('Body',body)
select([hull]+wheels)
bpy.ops.wm.save_as_mainfile(filepath=str(out/"Aurora-delivery.blend"),compress=True)
target=out/'aurora.glb'
bpy.ops.export_scene.gltf(filepath=str(target),export_format="GLB",use_selection=True,export_animations=False,export_texcoords=False,export_yup=True,export_cameras=False,export_lights=False)
print("DELIVERY",target.stat().st_size,"bytes",sum(len(o.data.loop_triangles) for o in [hull]+wheels),"triangles")
print("@@JSON@@"+json.dumps(dict(ok=True,triangles=sum(len(o.data.loop_triangles) for o in [hull]+wheels),bytes=target.stat().st_size)))
