"""Render the year-end miniature archipelago.
blender -b -t 6 --factory-startup --python scripts/render-islets.py -- [name ...]
"""
import bpy, bmesh, sys, random, time
from mathutils import Matrix, Vector
from pathlib import Path
from math import pi, sin, cos, radians, atan2, sqrt
from functools import lru_cache

DEST = Path(__file__).resolve().parents[1] / "web" / "assets" / "islets"
DEST.mkdir(exist_ok=True, parents=True)
TAU=pi*2
R=random.uniform
pick=random.choice
Z=Vector((0,0,1))
I=Matrix.Identity(4)
scene=None
palette={
    'spruce':'14605c','fir':'288774','juniper':'253e56','mint':'7aaf76','pine':'134748',
    'moss':'346a59','sage':'83b38b','bark':'633b39','lemon':'ffc345','ginger':'e17826',
    'brick':'b34232','berry':'832845','apricot':'ffa547','rose':'cf5052',
    'maple':'b95629','wine':'6c2440','oak':'854533','cedar':'bc7443','honey':'e7aa63',
    'beam':'562a2a','walnut':'351f2a','ivory':'ffe3a5','cream':'ffeccc','stone':'606789',
    'basalt':'3c455e','flint':'89919d','slate':'334460','cobalt':'2c4567','steel':'5c7890',
    'ocean':'1c3848','ink':'182035','roof':'b43433','copper':'dc7443','brass':'f8b557',
    'gold':'ffcf73','patina':'307171','teal':'39a79a','silver':'cad3cd','ruby':'dc2e2d',
    'window':'ff9439','amber':'ffaf3a','glow':'ffc859','light':'ffda79','fire':'fa5206','flame':'ff8807',
    'glass':'6ccab9','smoke':'bdb4b2','blue':'6eaccc'
}
def color(name):
    c=palette.get(name,name)
    return tuple((int(c[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)

@lru_cache(None)
def mat(name):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    co=color(name)
    p.inputs['Base Color'].default_value=co
    metal=name in ('brass','gold','copper','patina','steel','silver')
    p.inputs['Roughness'].default_value=.31 if metal else .55
    p.inputs['Metallic'].default_value=.47 if metal else .025
    lum={'window':2.6,'amber':3.5,'glow':6,'light':12,'fire':1.73,'flame':2.49}.get(name,0)
    if name=='glass':
        p.inputs['Roughness'].default_value=.165
        p.inputs['Alpha'].default_value=.194
    if name in ('fire','flame'):
        p.inputs['Base Color'].default_value=(.29,.042,.006,1)
        p.inputs['Specular IOR Level'].default_value=.43
    if lum:
        p.inputs['Emission Color'].default_value=co
        p.inputs['Emission Strength'].default_value=lum
    return m

@lru_cache(None)
def shape(kind, dims, n, m):
    mesh=bpy.data.meshes.new(kind)
    bm=bmesh.new()
    if kind=='ball':
        bmesh.ops.create_icosphere(bm,subdivisions=n,radius=1)
    if kind=='box':
        bmesh.ops.create_cube(bm,size=1)
    if kind=='cone':
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=dims[0],radius2=dims[1],depth=dims[2])
    if kind=='ring':
        for a in range(n):
            angle=a*TAU/n
            for b in range(8):
                r=dims[0]+dims[1]*cos(b*pi/4)
                bm.verts.new((r*cos(angle),r*sin(angle),dims[1]*sin(b*pi/4)))
        bm.verts.ensure_lookup_table()
        for a in range(n):
            for b in range(8):
                bm.faces.new([bm.verts[(i%n)*8+j%8] for i,j in ((a,b),(a+1,b),(a+1,b+1),(a,b+1))])
    if kind=='box':
        bmesh.ops.scale(bm,vec=dims,verts=list(bm.verts))
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat(m))
    for face in mesh.polygons:
        face.use_smooth=kind in ('ball','ring') or (kind=='cone' and abs(face.normal.z)<.99 and n>=16)
    return mesh

def place(mesh,at,rot=(0,0,0),bev=0,scale=(1,1,1)):
    o=bpy.data.objects.new(mesh.name,mesh)
    scene.collection.objects.link(o)
    o.location=at
    if isinstance(rot,tuple):
        o.rotation_euler=rot
    else:
        o.rotation_euler=rot.to_euler()
    o.scale=scale
    if bev:
        mod=o.modifiers.new('Soft edges','BEVEL')
        mod.width=bev
        mod.segments=3
        mod.harden_normals=True
        mod.limit_method='ANGLE'
        mod.angle_limit=.54
    o.matrix_world=frame @ o.matrix_basis
    return o

def box(at,d,m,bev=.035,rot=(0,0,0)):
    return place(shape('box',tuple(d),0,m),at,rot,min(bev,min(d)*.45))

def ball(at,r,m,n=2,rot=(0,0,0)):
    if isinstance(r,(float,int)): r=(r,r,r)
    return place(shape('ball',(),n,m),at,rot,0,r)

def cone(at,r1,r2,h,m,bev=.025,n=32,rot=(0,0,0),scale=(1,1,1)):
    return place(shape('cone',(r1,r2,h),n,m),at,rot,min(h*.4,bev),scale)

def disk(at,r,h,m,bev=.025,n=32,rot=(0,0,0),scale=(1,1,1)):
    return cone(at,r,r,h,m,bev,n,rot,scale)

def ring(at,r,w,m,rot=(0,0,0),n=40,scale=(1,1,1)):
    return place(shape('ring',(r,w),n,m),at,rot,0,scale)

def rod(a,b,r,m,r2=None,n=12):
    v=Vector(b)-Vector(a)
    if v.length<.0001:return
    return cone((Vector(a)+Vector(b))*.5,r,r if r2 is None else r2,v.length,m,min(r*.3,.025),n,Z.rotation_difference(v))

class group:
    def __init__(self,x=0,y=0,z=0,a=0,scale=1):
        self.m=Matrix.Translation((x,y,z)) @ Matrix.Rotation(radians(a),4,'Z') @ Matrix.Scale(scale,4)
    def __enter__(self):
        global frame
        self.prev=frame
        frame=frame @ self.m
    def __exit__(self,*a):
        global frame
        frame=self.prev

def lamp(at,power,col='ff8c3e',radius=.45,target=None):
    light=bpy.data.lights.new('Lamp','AREA' if target else 'POINT')
    light.energy=power
    light.color=color(col)[:3]
    if target:
        light.shape='DISK'
        light.size=radius
    else: light.shadow_soft_size=radius
    obj=bpy.data.objects.new('Lamp',light)
    scene.collection.objects.link(obj)
    obj.location=frame @ Vector(at)
    if target:obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()

def setup():
    global scene,frame
    mat.cache_clear()
    shape.cache_clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    frame=I
    scene.render.engine='CYCLES'
    scene.cycles.device='CPU'
    scene.cycles.samples=36
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=4
    scene.cycles.diffuse_bounces=2
    scene.cycles.glossy_bounces=2
    scene.cycles.sample_clamp_indirect=4
    scene.render.threads_mode='FIXED'
    scene.render.threads=6
    scene.render.resolution_x=720
    scene.render.resolution_y=620
    scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='WEBP'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.quality=97
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=bpy.data.worlds.new('Moonlit sky')
    scene.world.color=color('778bc6')[:3]
    cam=bpy.data.cameras.new('Island')
    cam.type='ORTHO'
    cam.ortho_scale=12.4
    camera=bpy.data.objects.new('Camera',cam)
    scene.collection.objects.link(camera)
    alt=radians(29)
    camera.location=(0,-30*cos(alt),2.69+30*sin(alt))
    camera.rotation_euler=(pi/2-alt,0,0)
    scene.camera=camera
    lamp((-7,-6,12),1250,'ffe1b5',7,(0,0,1))
    lamp((5,-3,9),850,'879fff',7,(0,0,1))
    lamp((-3,6,7),1650,'97ceff',5,(0,0,1))
    lamp((7,3,5),600,'ffac66',4,(0,0,1))
    tree=bpy.data.node_groups.new('Lantern glow','CompositorNodeTree')
    scene.compositing_node_group=tree
    tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    rl=tree.nodes.new('CompositorNodeRLayers')
    g=tree.nodes.new('CompositorNodeGlare')
    g.inputs['Type'].default_value='Fog Glow'
    g.inputs['Quality'].default_value='High'
    g.inputs['Threshold'].default_value=1.1
    g.inputs['Strength'].default_value=.53
    g.inputs['Size'].default_value=.48
    output=tree.nodes.new('NodeGroupOutput')
    tree.links.new(rl.outputs['Image'],g.inputs['Image'])
    tree.links.new(g.outputs['Image'],output.inputs[0])

def ground(rx=4.8,ry=3.0,mat='moss',skip=()):
    disk((0,0,.24),rx,.56,'basalt',.21,64,scale=(1,ry/rx,1))
    disk((0,0,.48),rx-.06,.32,mat,.14,64,scale=(1,ry/rx,1))
    for i in range(50):
        a=TAU*(i+R(-.2,.2))/50
        x,y=(rx+R(-.15,.08))*cos(a),(ry+R(-.12,.04))*sin(a)
        if any(x1<x<x2 and y<y2 for x1,x2,y2 in skip):continue
        h=R(.27,.58)
        ball((x,y,h*.48),(R(.34,.61),R(.26,.48),h),pick(['slate','stone','basalt','steel','flint']),2,(R(-.2,.2),R(-.2,.2),a+pi/2))
        if i%3:
            ball((x*1.098,y*1.16,.055),(R(.12,.32),R(.13,.28),R(.09,.28)),pick(['stone','slate','flint']))
        if i%2 and (y>-.2 or abs(x)>2.55):
            bush(x*.945,y*.938,.61,R(.24,.48))
    for _ in range(18):
        a=R(pi,TAU)
        x=(rx+.58)*cos(a)
        y=(ry+.72)*sin(a)
        if any(x1<x<x2 and y<y2 for x1,x2,y2 in skip):continue
        ball((x,y,.045),(R(.06,.21),R(.06,.15),R(.05,.14)),pick(['slate','flint','stone']))

def bush(x,y,z,s,m=None):
    m=m or pick(['spruce','mint','fir','sage','moss','lemon','brick'])
    for i in range(5):
        a=i*TAU/5
        ball((x+s*cos(a)*.55,y+s*sin(a)*.48,z+s*R(.15,.52)),(s*.56,s*.57,s*R(.53,.98)),m)
    if R(0,1)<.45:
        for i in range(4):
            ball((x+R(-.55,.55)*s,y-s*.7,z+s*R(.65,1)),s*.115,pick(['lemon','ivory']))

def tree(x,y,h,kind=0,z=.56):
    with group(x,y,z,scale=h):
        cone((0,0,.22),.048,.022,.46,'bark',.008,12)
        if kind<4:
            ms=[('pine','spruce','fir'),('juniper','pine','spruce'),('ginger','apricot','lemon'),('spruce','fir','mint')][kind]
            for i in range(3):
                cone((0,0,.41+i*.192),.246-i*.045,.008,.425,ms[i],.028,28)
        else:
            ms=[('maple','ginger','lemon'),('wine','brick','rose'),('pine','spruce','fir'),('ginger','lemon','apricot')][kind-4]
            for i in range(8):
                a=i*TAU/6
                xx=.157*cos(a) if i<6 else 0
                yy=.157*sin(a) if i<6 else 0
                zz=R(.47,.64) if i<6 else .74
                rod((0,0,.22),(xx,yy,zz),.026,'bark',.01)
                ball((xx,yy,zz),(.16,.162,R(.19,.256)),ms[pick([0,1])] if i<6 else ms[2],3)
            rod((0,0,.23),(.13,-.15,.5),.018,'bark',.007)

def woods(rows):
    for args in rows:tree(*args)

def pier(x,y,a,length=2.7,w=1.25,z=.637):
    with group(x,y,0,a):
        for side in (-1,1):
            box((side*w*.36,0,z-.13),(.13,length,.15),'beam')
            for yy in (-length*.41,0,length*.41):
                xx=side*(w*.5+.032)
                disk((xx,yy,.38),.098,.87,'oak')
                disk((xx,yy,.816),.097,.065,'honey')
                for hh in (.62,.676):
                    ring((xx,yy,hh),.102,.022,'ivory',n=16)
        count=round(length/.285)
        for j in range(count):
            yy=length*((j+.5)/count-.5)
            box((0,yy,z),(w+R(-.012,.035),length/count*.935,.126),pick(['oak','cedar','cedar','honey']),.025)
            for side in (-1,1):
                disk((side*w*.394,yy,z+.061),.022,.018,'beam',.005,8)

def lantern(x,y,z,size=1,power=9):
    with group(x,y,z,scale=size):
        disk((0,0,.046),.16,.09,'brass')
        disk((0,0,.24),.122,.32,'glow')
        cone((0,0,.452),.18,.068,.13,'copper')
        ball((0,0,.535),.05,'brass')
        for j in range(4):
            a=j*pi/2+.6
            rod((cos(a)*.125,sin(a)*.125,.07),(cos(a)*.125,sin(a)*.125,.43),.015,'beam')
        if power:lamp((0,-.155,.3),power,radius=.25)

def beacon():
    ground(skip=[(.8,3.5,-1.7)])
    woods([(-3.85,.47,2.65,5),(-3.1,1.25,3.85,1),(-2.52,2,3.1,0),
           (-1.72,2.04,3.6,4),(.69,2.0,3.6,0),(1.84,1.8,2.95,2),(2.8,1,3.9,1),
           (3.85,.52,2.95,0),(4.2,-.43,1.84,4),(-4.2,-.66,1.83,3),(-3.33,-1.27,2.48,0)])
    pier(2.18,-3.12,26,3.05,1.35)
    for i in range(5):
        p=i/4
        disk((-.03+p*1.42,-.81-p*1.11,.67),.28,.097,'flint',.036,8,scale=(1.32,.65,1))
    lantern(3.377,-3.96,.854,.9)
    lantern(1.481,-2.745,.854,.76)
    for x,y,m in [(-2.47,-1.67,'lemon'),(-1.96,-2.23,'brick'),(-.91,-2.6,'mint'),(.21,-2.41,'fir'),(3.15,-1.35,'spruce'),(3.66,-1.23,'berry')]:
        bush(x,y,.65,.38,m)
    with group(-.7,.28,.64,23):
        disk((0,0,.14),1.29,.31,'slate',.08)
        disk((0,0,.29),1.2,.155,'flint',.052)
        base=1.035
        for i,m in enumerate(('cream','roof','cream','roof','cream')):
            r=base-i*.083
            cone((0,0,.36+(i+.5)*.76),r,r-.083,.76,m,.013,48)
        ring((0,0,.43),1.034,.055,'brass')
        box((0,-1.002,.886),(.72,.15,1.11),'beam',.06)
        box((0,-1.085,.868),(.536,.09,.98),'patina')
        box((0,-1.14,1.061),(.36,.045,.393),'amber')
        for xx in (-.2,0,.2):
            box((xx,-1.176,1.061),(.035,.035,.425),'beam')
        ball((.169,-1.196,.748),.043,'brass')
        box((0,-1.137,1.489),(.95,.53,.122),'roof',rot=(.24,0,0))
        box((0,-1.23,.237),(.95,.33,.29),'stone')
        box((0,-1.502,.124),(1.022,.292,.185),'flint')
        lamp((0,-1.48,1),19)
        for height,ang in [(1.12,-66),(2.22,-27),(3.64,0),(3.64,-87)]:
            with group(0,0,height,ang):
                r=base-(height-.36)*.11
                disk((0,-r,0),.254,.122,'beam',.034,24,(pi/2,0,0))
                disk((0,-r-.066,0),.181,.04,'amber',.01,24,(pi/2,0,0))
                ring((0,-r-.08,0),.201,.033,'brass',(pi/2,0,0))
                for a in (0,pi/2):
                    box((0,-r-.108,0),(.374,.036,.036),'beam',.009,(0,a,0))
        cone((0,0,4.212),.67,1.045,.264,'beam')
        disk((0,0,4.369),1.157,.18,'copper',.052)
        disk((0,0,4.47),1.13,.115,'ink')
        for j in range(16):
            a=j*TAU/16
            x,y=1.06*cos(a),1.06*sin(a)
            disk((x,y,4.741),.027,.5,'brass',.008,10)
        ring((0,0,4.988),1.069,.038,'brass')
        ring((0,0,4.723),1.069,.019,'copper')
        disk((0,0,4.62),.69,.199,'roof')
        disk((0,0,5.158),.527,.98,'glow')
        for j in range(8):
            a=(j+.5)*TAU/8
            x,y=.576*cos(a),.576*sin(a)
            disk((x,y,5.164),.052,1.12,'beam',.015,12)
        for h in (4.721,5.167,5.621):
            ring((0,0,h),.58,.032,'brass')
        for side in (-1,1):
            lamp((side*.69,-.32,5.14),32)
        disk((0,0,5.781),.858,.166,'beam')
        cone((0,0,6.136),.889,.128,.638,'roof',.04)
        ring((0,0,5.84),.866,.039,'brass')
        disk((0,0,6.481),.178,.241,'brass')
        ball((0,0,6.679),.132,'gold')
        rod((0,0,6.74),(0,0,7.18),.055,'brass',.008)
    with group(1.78,.018,.62,-25,.85):
        cottage_body()
    fence([(-2.94,-1.32),(-2.06,-1.936),(-.93,-2.232)],rope=True)
    flowerpot(.558,-1.471,.66,.732)
    crate(2.236,-4.091,.705,.463,-14)
    with group(1.78,.018,.62,-25,.85):
        catenary((-1.13,-1.193,1.686),(1.2,-1.193,1.667),.209,8)
    lantern(-2.68,-1,.68)
    lantern(-.35,-2.49,.66,.78)

def window(x,y,z,w=.64,h=.81,bottom=True):
    box((x,y,z),(w+.166,.14,h+.176),'beam')
    box((x,y-.066,z),(w,.08,h),'window')
    box((x,y-.124,z),(.051,.048,h+.03),'cedar')
    box((x,y-.124,z+.042),(w,.048,.051),'cedar')
    if bottom:box((x,y-.088,z-h/2-.09),(w+.28,.282,.098),'honey')

def gable(w,d,h,rise,m='roof',beam='beam',boards=True):
    angle=atan2(rise,w/2)
    for s in (-1,1):
        slant=sqrt((w/2)**2+rise**2)
        ori=(0,s*angle,0)
        box((s*w/4,0,h+rise/2),(slant+.15,d,.169),m,.042,ori)
        if boards:
            for j in range(6):
                fraction=(j+.5)/6
                box((s*(w*fraction/2+.036),0,h+rise*(1-fraction)+.088),(slant/6+.056,d+.01,.112),m,.036,(0,s*(angle-.09),0))
        for y in (-d/2,d/2):
            box((s*w/4,y,h+rise/2),(slant+.173,.152,.228),beam,.047,ori)
        box((s*w/2,0,h),(.13,d+.122,.17),beam)
    rod((0,-d/2-.079,h+rise+.11),(0,d/2+.079,h+rise+.11),.104,beam,n=20)

def cottage_body():
    box((0,0,.81),(2.04,1.73,1.62),'oak',.069)
    for i in range(14):
        w=min(2.04,2.56*(1-(i-8)*.17/1.04))
        box((0,-.864,.09+i*.17),(w,.094,.169),'cedar',.015)
    for side in (-1,1):
        box((side*.95,-.938,.8),(.15,.14,1.64),'beam')
        with group(side*1.009,.04,.94,side*90):
            window(0,0,0,.758,.7)
    window(-.425,-.948,.899,.57,.64)
    box((.431,-.918,.66),(.694,.15,1.35),'beam')
    box((.431,-1.005,.646),(.541,.082,1.23),'patina')
    window(.431,-1.048,.973,.314,.308,False)
    ball((.266,-1.087,.534),.056,'gold')
    gable(2.58,2.17,1.497,1.06)
    box((.64,.31,2.338),(.402,.448,.968),'brick')
    box((.64,.31,2.871),(.511,.544,.161),'beam')
    lamp((-.31,-1.32,1),21)
    lamp((1.28,.044,1),11)

def render(name):
    start=time.monotonic()
    setup()
    random.seed(613)
    table[name]()
    print('Miniature',name,len(scene.objects),'objects',flush=True)
    scene.render.filepath=str(DEST/(name+'.webp'))
    bpy.ops.render.render(write_still=True)
    print('Finished',name,round(time.monotonic()-start,2),'s',flush=True)

def catenary(start,end,sag,lights=0,m='beam',width=.017):
    a,b=Vector(start),Vector(end)
    last=a
    for i in range(1,17):
        f=i/16
        pt=a.lerp(b,f)-Z*sag*4*f*(1-f)
        rod(last,pt,width,m,n=8)
        last=pt
    for i in range(lights):
        f=(i+.5)/lights
        pt=a.lerp(b,f)-Z*(sag*4*f*(1-f)+.046)
        disk(pt,.037,.115,'brass',.005,n=8)
        ball(pt-Z*.088,(.065,.065,.085),'light' if i%3 else 'amber')
        if i%3==1:
            lamp(pt-Z*.22,3.9,'ff923e',.15)

def flowerpot(x,y,z,s=1,m='lemon'):
    with group(x,y,z,scale=s):
        cone((0,0,.203),.196,.295,.406,'maple')
        disk((0,0,.384),.322,.11,'copper')
        disk((0,0,.447),.282,.042,'bark')
        for i in range(8):
            a=TAU*i/8
            ball((.192*cos(a),.192*sin(a),.611),(.096,.082,.274),pick(['mint','spruce','fir']),2,(0,.92,a))
        for i in range(4):
            a=TAU*i/4
            x,y=.166*cos(a),.166*sin(a)
            h=R(.73,.933)
            rod((0,0,.421),(x,y,h),.022,'spruce')
            for j in range(5):
                b=TAU*j/5
                ball((x+.085*cos(b),y+.055*sin(b),h+.064*sin(b)),.073,m)
            ball((x,y-.032,h+.039),.061,'ginger')

def fence(points,z=.621,h=.664,m='cedar',rope=False):
    last=None
    for x,y in points:
        disk((x,y,z+h*.5),.088,h,m,.024,12)
        disk((x,y,z+h),.09,.066,'honey',.021,12)
        if last:
            for f in (.32,.82):
                a,b=(*last,z+f*h),(x,y,z+f*h)
                if rope:catenary(a,b,.098,0,'ivory',.026)
                else:rod(a,b,.054,m)
        last=(x,y)

def path(a,b,count=6,z=.658):
    for i in range(count):
        pt=Vector(a).lerp(Vector(b),i/(count-1))
        disk((*pt,z),R(.268,.343),.085,pick(['steel','flint','stone']),.027,9,(0,0,R(-.13,.13)),scale=(1.3,.76,1))

def crate(x,y,z,s=.6,a=0):
    with group(x,y,z,a,s):
        box((0,0,.49),(.93,.93,.933),'oak',.075)
        for angle in (0,90,180,270):
            with group(a=angle):
                for side in (-1,1):
                    box((side*.425,-.47,.48),(.12,.112,.97),'cedar')
                    box((0,-.47,.483+side*.418),(.87,.111,.111),'cedar')
                box((0,-.469,.492),(.112,.09,1.03),'cedar',.017,(0,.781,0))
        for side in (-1,1):
            box((side*.23,0,.97),(.433,.955,.09),'cedar')

def railway():
    ground()
    woods([(-4.002,.9,2.36,0),(-3.388,1.297,3.74,4),(-2.644,1.723,4.947,1),
           (-1.156,2.01,4.213,0),(1.504,2.137,4.942,3),(2.887,1.777,4.303,1),
           (3.611,1.064,3.331,5),(4.238,.323,2.364,0)])
    with group(.037,1.108,.641,-9):
        box((0,0,.122),(5.748,2.302,.238),'flint',.076)
        box((0,0,1.447),(4.696,1.584,2.48),'maple',.045)
        for x in (-2.254,-.839,.839,2.254):
            box((x,-.804,1.519),(.135,.146,2.541),'beam')
        for x in (-1.528,1.528):
            window(x,-.846,1.629,.838,1.186)
        box((0,-.878,1.309),(1.295,.139,2.157),'beam')
        for x in (-.295,.295):
            window(x,-.976,1.53,.355,1.16)
        with group(a=90):
            gable(2.307,5.339,2.538,.993,'patina')
        box((0,0,3.283),(1.768,1.976,2.05),'cedar')
        for xx in (-.784,.784):
            box((xx,-1.023,3.458),(.11,.101,1.804),'beam')
        gable(2.227,2.21,4.022,1.134,'roof')
        clockface(0,-1.097,3.772,.637)
        rod((0,.056,5.264),(0,.056,5.893),.066,'brass',.021)
        ball((0,.056,5.877),.112,'gold')
        for x in (-2.331,2.331):
            catenary((x,-1.312,2.653),(0,-1.314,2.828),.217,7)
        crate(-2.501,-1.042,.237,.506)
    with group(.032,-.892,.641,-10):
        for i in range(-10,11):
            box((i*.399,0,.082),(.205,1.456,.134),'oak')
        for y in (-.478,.478):
            box((0,y,.207),(8.283,.093,.126),'steel')
        with group(.073,0,.277,scale=1.04):
            box((0,0,.716),(4.348,1.5,.296),'ruby',.073)
            box((.045,0,.891),(4.258,1.531,.081),'brass')
            for side in (-1,1):
                for x,r in [(-1.54,.472),(-.504,.472),(.586,.4),(1.481,.4)]:
                    yy=side*.645
                    orient=(pi/2,0,0)
                    disk((x,yy,r),r,.179,'ink',.045,32,orient)
                    disk((x,yy+side*.092,r),r*.786,.094,'roof',.033,32,orient)
                    ring((x,yy+side*.149,r),r*.792,.044,'brass',orient)
                    disk((x,yy+side*.18,r),r*.296,.093,'gold',.022,16,orient)
                rod((-1.54,side*.853,.414),(1.481,side*.853,.316),.053,'silver')
            box((-1.308,0,1.786),(1.625,1.448,1.837),'roof',.083)
            for side in (-1,1):
                with group(-1.316,side*.728,1.979,0 if side==-1 else 180):
                    window(0,0,0,1.088,.913,False)
            box((-1.332,0,2.717),(1.947,1.766,.184),'ink',.086)
            box((-1.332,0,2.823),(1.936,1.724,.085),'brass')
            orient=(0,pi/2,0)
            disk((.781,0,1.497),.656,2.686,'ruby',.106,40,orient)
            for x in (-.167,.704,1.85,2.119):
                disk((x,0,1.497),.679,.115,'brass',.028,40,orient)
            disk((2.165,0,1.497),.615,.196,'ink',.038,36,orient)
            disk((2.281,0,1.497),.39,.14,'brass',.027,32,orient)
            disk((2.357,0,1.497),.279,.087,'light',.037,32,orient)
            lamp((2.692,-.152,1.458),42)
            box((2.258,0,.655),(.31,1.794,.315),'roof',.073)
            for y in (-.615,.615):
                disk((2.439,y,.663),.176,.235,'ink',.034,24,orient)
            disk((1.398,0,2.357),.245,.671,'ink')
            cone((1.398,0,2.734),.25,.394,.333,'ink')
            disk((1.398,0,2.908),.402,.136,'brass')
            disk((1.398,0,2.986),.31,.054,'ink')
            disk((.289,0,2.165),.24,.288,'brass')
            ball((.289,0,2.304),(.241,.241,.162),'brass')
            for i in range(4):
                r=.134+i*.046
                ball((1.394-.123*i**1.48,.014,3.374+i*.437),(r*1.414,r,r*1.15),'smoke',3)
        with group(-3.202,0,.292):
            box((0,0,.614),(1.752,1.4,.861),'roof')
            box((0,0,1.042),(1.889,1.516,.176),'brass')
            for i in range(16):
                ball((R(-.697,.697),R(-.517,.517),1.171),(.23,.213,R(.129,.296)),'slate')
            for x in (-.539,.539):
                disk((x,-.636,.367),.354,.192,'ink',.032,24,(pi/2,0,0))
                disk((x,-.738,.367),.175,.074,'brass',.026,24,(pi/2,0,0))
    lantern(-3.02,-1.747,.658,1.175)
    lantern(1.686,-2.561,.682,1.056)
    fence([(-2.436,-2.041),(-1.557,-2.373),(-.55,-2.615),(.553,-2.614)])
    bush(-.847,-2.68,.661,.333,'lemon')
    bush(-3.76,-1.398,.657,.457,'fir')
    bush(-2.085,-2.206,.664,.386,'brick')
    bush(3.757,-.33,.671,.567,'mint')
def shelves(x,y,width,rows=3):
    with group(x,y,0):
        box((0,.14,1.31),(width,.139,2.66),'walnut')
        for i in range(rows):
            z=.248+i*.814
            box((0,0,z),(width,.55,.116),'cedar')
            pt=-width/2+.106
            while pt<width/2-.168:
                span=R(.125,.238)
                h=R(.483,.688)
                xx=pt+span/2
                yy=R(-.049,.032)
                box((xx,yy,z+.071+h/2),(span,.421,h),pick(['pine','roof','wine','cobalt','maple','patina','lemon','brick']),.019)
                for zz in (.145,h-.017):
                    box((xx,yy-.208,z+zz),(span*.86,.028,.026),'gold',.008)
                pt+=span+.01
        for sign in (-1,1):
            box((sign*(width/2-.044),0,1.321),(.088,.569,2.656),'beam')

def standing_book():
    box((0,.083,.241),(1.723,.832,.463),'oak',.105)
    box((0,.061,.597),(.654,.554,.71),'cedar')
    box((0,0,1.048),(2.477,1.529,.176),'beam',.065,(.349,0,0))
    angle=.349
    for side in (-1,1):
        for i,m in enumerate(['roof','honey','ivory','cream','ivory','cream']):
            slope=.144+i*.046
            xx=side*(.632-i*.012)
            zz=1.154+.039*i+.062*i/2
            orient=(Matrix.Rotation(angle,3,'X')@Matrix.Rotation(-side*slope,3,'Y')).to_quaternion()
            box((xx,-.02,zz),(1.253-i*.016,1.352-i*.02,.107 if not i else .058),m,.032,orient)
    rod((0,-.714,.928),(0,.612,1.401),.078,'brass')
    box((.672,-.345,1.399),(.116,1.031,.035),'roof',.015,(.349,-.342,0))
    box((.672,-.847,1.119),(.116,.032,.264),'roof',.017)

def studio():
    ground(mat='pine')
    woods([(-3.932,.554,3.394,5),(-3.139,1.353,4.539,3),(-2.036,1.956,4.457,0),
           (.704,2.335,5.453,1),(2.433,1.798,4.809,4),(3.47,.791,3.943,0),
           (4.108,-.26,2.541,3),(-4.123,-.563,1.739,0)])
    with group(-.29,.543,.641,14):
        box((0,0,.163),(5.477,3.181,.284),'cedar',.088)
        box((0,1.143,1.699),(4.938,.131,3.113),'oak')
        for side in (-1,1):
            box((side*2.489,0,1.693),(.169,2.506,3.056),'beam')
            with group(side*2.582,0,1.733,side*90):
                window(0,0,0,1.26,1.576)
                lamp((0,-.421,0),36)
            with group(side*1.649,.865,.062):
                shelves(0,0,1.584)
            box((side*2.379,-1.281,1.672),(.236,.183,3.07),'cedar')
            for z in (.435,2.88):
                box((side*2.379,-1.281,z),(.342,.274,.168),'brass')
            with group(side*1.709,-.639,0):
                shelves(0,0,1.192)
        window(0,1.042,1.514,1.243,1.942)
        lamp((0,.331,1.842),98)
        box((0,0,2.96),(5.22,2.72,.314),'beam')
        for j in range(10):
            box((0,-1.052,3.127+j*.151),(5.359*(1-j*.091),.317,.174),'cedar')
        gable(5.714,3.177,2.957,1.847,'cobalt','beam')
        disk((0,-1.243,3.791),.595,.16,'beam',.066,40,(pi/2,0,0))
        disk((0,-1.345,3.791),.494,.123,'glow',.052,40,(pi/2,0,0))
        ring((0,-1.432,3.791),.542,.058,'brass',(pi/2,0,0))
        for j in range(4):
            angle=j*pi/4
            box((0,-1.412,3.791),(.998,.078,.066),'beam',.025,(0,angle,0))
        for side in (-1,1):
            catenary((side*2.548,-1.533,3.026),(0,-1.533,3.067),.282,8)
        with group(.473,-1.889,.194,-12,1.065):
            standing_book()
        box((.503,-1.662,.082),(3.206,1.966,.178),'oak')
        for i in range(4):
            with group(-1.539,-1.523,.267+i*.174,i*17):
                box((0,0,.07),(1.05,.671,.16),pick(['roof','pine','cobalt','brick']))
                box((0,-.232,.063),(.951,.239,.096),'ivory')
        lantern(-1.533,-1.532,.963,1.401)
        lantern(2.383,-1.434,.321,1.763)
    with group(3.254,-.934,.63):
        disk((0,0,.387),.164,.779,'brass')
        disk((0,0,.819),.626,.156,'cedar')
        disk((.042,0,1.014),.211,.288,'cream')
        ring((.042,0,1.154),.176,.037,'ivory')
        disk((.042,0,1.147),.169,.024,'bark')
        ring((.249,0,1.029),.114,.028,'cream',(pi/2,0,0))
    flowerpot(-2.757,-1.29,.664,1.153,'rose')
    flowerpot(-2.066,-1.895,.659,.779,'lemon')
    lantern(-3.689,-1.218,.658,1.142)
    lantern(2.496,-2.111,.685,1.022)
    bush(-1.322,-2.492,.612,.444,'fir')
    bush(1.613,-2.575,.642,.321,'berry')
def star(x,y,z,r,m='brass',a=0):
    with group(x,y,z,a,r):
        verts=[]
        for yy in (-.134,.134):
            for i in range(10):
                t=i*pi/5
                f=.512 if i%2 else 1
                verts.append((sin(t)*f,yy,cos(t)*f))
        faces=[tuple(range(9,-1,-1)),tuple(range(10,20))]
        for i in range(10):
            j=(i+1)%10
            faces.append((i,j,j+10,i+10))
        mesh=bpy.data.meshes.new('Star')
        mesh.from_pydata(verts,[],faces)
        mesh.materials.append(mat(m))
        place(mesh,(0,0,0),bev=.059)

def observatory():
    ground()
    woods([(-3.804,.589,3.564,0),(-2.835,1.307,4.403,1),(-1.641,1.937,3.862,4),
           (.976,2.319,3.973,1),(2.199,1.704,4.031,0),(3.098,1.187,2.902,5),
           (4.132,.404,2.57,3),(-3.912,-.722,2.015,5),(4.15,-.737,1.563,0)])
    with group(-.633,.423,.65,-7):
        disk((0,0,.222),2.336,.441,'slate',.117,56)
        disk((0,0,.471),2.246,.206,'brass',.064,56)
        disk((0,0,1.638),2.024,2.229,'ivory',.044,64)
        for j in range(10):
            with group(a=j*36):
                if j:
                    window(0,-2.014,1.555,.499,1.137,False)
                    box((0,-2.102,.833),(.976,.236,.156),'cobalt')
                    box((0,-2.102,2.248),(.976,.236,.156),'cobalt')
                else:
                    box((0,-2.017,1.373),(1.061,.207,1.874),'beam')
                    box((0,-2.119,1.357),(.842,.104,1.673),'patina')
                    window(0,-2.176,1.732,.498,.553,False)
                    ball((.301,-2.262,1.27),.081,'gold')
                    for i in range(3):
                        box((0,-2.206-.249*i,.416-i*.15),(1.292+i*.184,.478,.177),'flint')
                    lamp((0,-2.56,1.514),25)
                with group(a=18):
                    box((0,-2.017,1.588),(.137,.183,2.124),'copper')
        disk((0,0,2.695),2.329,.287,'cobalt',.066,56)
        ring((0,0,2.855),2.265,.089,'brass',n=64)
        disk((0,0,3.021),2.101,.361,'steel',.051,56)
        ball((0,0,3.068),(2.044,2.044,2.054),'223469',5)
        for a in range(0,180,30):
            ring((0,0,3.068),2.035,.043,'brass',(pi/2,0,radians(a)),n=56)
        for h in (3.163,3.334):
            ring((0,0,h),2.037,.071,'brass',n=64)
        for i in range(10):
            a=i*TAU/10
            star(1.876*sin(a),-1.876*cos(a),3.912,.161,'gold',i*36)
        disk((0,0,5.154),.312,.236,'brass')
        rod((0,0,5.156),(0,0,5.78),.067,'brass')
        star(0,0,5.921,.397,'gold')
        base=Vector((0,0,3.309))
        axis=Vector((.756,-.36,.593)).normalized()
        orient=Z.rotation_difference(axis)
        for f,r,h,m in [(1.675,.899,.719,'ink'),(2.043,.853,.227,'brass'),(2.891,.573,1.958,'cobalt'),
                        (2.329,.655,.226,'copper'),(2.725,.642,.153,'brass'),(3.495,.669,.311,'brass'),(3.912,.764,.659,'copper'),
                        (4.204,.803,.194,'brass'),(4.306,.679,.126,'ink'),(4.376,.539,.069,'teal')]:
            disk(base+axis*f,r,h,m,.046,48,orient)
        ring(base+axis*4.396,.534,.039,'silver',orient)
        ball(base+axis*4.427+Vector((0,0,.216)),.122,'cream')
        ball(base+axis*4.443+Vector((.044,-.136,.034)),.059,'ivory')
    with group(2.747,-1.075,.644):
        disk((0,0,.132),.657,.241,'steel')
        cone((0,0,.586),.413,.248,.766,'brass')
        ball((0,0,1.608),.524,'copper',4)
        ring((0,0,1.628),.723,.058,'gold',(.323,.454,0))
        ring((0,0,1.628),.839,.044,'brass',(pi/2,.204,.284))
        ball((.73,-.153,1.318),.122,'teal')
    for x,y in [(-2.931,-1.577),(1.359,-1.971),(3.454,-1.214)]:
        lantern(x,y,.677,1.107)
    bush(-2.092,-2.076,.665,.42,'brick')
    bush(.947,-2.453,.619,.42,'mint')
    bush(1.971,-1.456,.631,.361,'ginger')
def cottage():
    ground()
    woods([(-4.032,.522,2.821,0),(-3.326,1.234,4.05,5),(-2.353,1.674,5.263,1),
           (-1.036,2.276,5.026,0),(.608,2.341,4.709,2),(1.762,2.051,4.19,3),
           (2.89,1.209,5.383,1),(3.97,.763,3.241,0),(4.137,-.644,2.182,4),(-3.902,-.971,2.087,3)])
    with group(.113,.391,.634,-19):
        box((0,0,.169),(4.115,3.173,.387),'slate',.103)
        for j in range(9):
            h=.493+.251*j
            for side in (-1,1):
                rod((-2.016,side*1.291,h),(2.016,side*1.291,h),.148,'oak' if j%2 else 'cedar',n=16)
                rod((side*1.784,-1.491,h),(side*1.784,1.49,h),.148,'cedar',n=16)
                disk((side*1.784,-1.501,h),.112,.021,'honey',.015,16,(pi/2,0,0))
        for j in range(13):
            span=1.776-.155*j
            h=2.68+.238*j
            rod((-span,-1.294,h),(span,-1.294,h),.147,'cedar' if j%2 else 'oak',n=16)
        gable(4.727,3.711,2.122,3.409,'roof','beam')
        disk((0,-1.506,3.617),.651,.16,'beam',.055,36,(pi/2,0,0))
        disk((0,-1.611,3.617),.508,.139,'amber',.035,36,(pi/2,0,0))
        ring((0,-1.676,3.617),.549,.047,'brass',(pi/2,0,0))
        for angle in (0,pi/2):
            box((0,-1.727,3.617),(.098,.086,1.061),'beam',.027,(0,angle,0))
        for side in (-1,1):
            window(1.104*side,-1.472,1.567,.7,.899)
            with group(1.926*side,.016,1.488,90*side):
                window(0,0,0,1.056,1.216)
                lamp((0,-.405,0),22)
            catenary((side*2.291,-1.988,2.178),(0,-1.981,5.579),.19,13)
            catenary((side*1.797,-1.637,2.479),(0,-1.664,2.726),.241,6)
        box((0,-1.53,1.46),(1.079,.165,2.242),'beam')
        box((0,-1.62,1.441),(.823,.109,1.953),'pine')
        ring((0,-1.774,1.87),.285,.102,'fir',(pi/2,0,0))
        for j in range(8):
            ball((.289*sin(j*pi/4),-1.864,1.87+.289*cos(j*pi/4)),.071,'ruby' if j%2 else 'lemon')
        ball((.254,-1.722,1.22),.057,'gold')
        box((0,-1.814,.277),(3.484,.759,.302),'cedar')
        box((0,-2.324,.122),(1.667,.451,.226),'honey')
        lantern(-1.411,-1.926,.456,1.131)
        lantern(1.403,-1.926,.456,1.131)
        lamp((0,-2.306,2),39)
        box((-1.337,.341,4.186),(.566,.71,2.097),'brick')
        for j in range(5):
            box((-1.337,.341,4.272+.217*j),(.572,.727,.048),'cedar')
        box((-1.337,.341,5.296),(.728,.858,.229),'beam')
        box((-1.337,.341,5.395),(.45,.614,.065),'slate')
        for j in range(3):
            r=.118+j*.066
            ball((-1.337+j*.178,.343,5.663+j*.408),(r*1.394,r,r*1.085),'smoke',3)
    with group(2.631,-1.054,.644,-21):
        for j in range(3):
            for k in range(3-j):
                x=-.362*(2-j)/2+k*.362
                z=.19+j*.306
                rod((x,-.541,z),(x,.545,z),.181,'beam',n=16)
                disk((x,-.546,z),.129,.033,'honey',.016,16,(pi/2,0,0))
                disk((x,-.57,z),.054,.02,'cedar',.006,16,(pi/2,0,0))
    path((-.741,-2.151),(-.814,-2.917),3)
    fence([(1.041,-2.608),(2.195,-2.301),(3.051,-1.909)])
    bush(-2.554,-1.868,.645,.423,'rose')
    bush(.492,-2.562,.638,.349,'fir')
    lantern(1.493,-2.174,.644,1.158)
    flowerpot(-3.097,-1.392,.642,1.161,'lemon')
def loft(rows,material,closed=False,bev=.022):
    verts=[v for row in rows for v in row]
    n=len(rows[0])
    faces=[]
    for i in range(len(rows)-1):
        for j in range(n if closed else n-1):
            u=i*n+j
            v=i*n+(j+1)%n
            faces.append((u,v,v+n,u+n))
    if closed:
        faces.extend([tuple(range(n-1,-1,-1)),tuple(range(len(verts)-n,len(verts)))])
    mesh=bpy.data.meshes.new('Loft')
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(mat(material))
    for f in mesh.polygons:
        f.use_smooth=len(f.vertices)==4
    o=place(mesh,(0,0,0),bev=bev)
    if not closed:
        mod=o.modifiers.new('Cloth','SOLIDIFY')
        mod.thickness=.041

def sail(side,width,height,z,m):
    def panel(u,v):
        x=.154+width*(1-v*.98)*u
        y=-.486*sin(pi*u)*(1-v)**.613
        return (side*x,y,z+height*v+.26*u*(1-v))
    rows=[[panel(j/14,i/24) for j in range(15)] for i in range(25)]
    loft(rows,m)
    for edge in (rows[0],[row[0] for row in rows],[row[-1] for row in rows]):
        for a,b in zip(edge,edge[1:]):
            rod(a,b,.037,'honey',n=10)
    for i in (6,12,18):
        edge=rows[i]
        for a,b in zip(edge,edge[1:]):
            rod(a,b,.011,'ivory' if side<0 else 'cedar',n=8)
    rod((0,0,z-.054),(side*(width+.239),0,z+.182),.067,'cedar')

def boat():
    cross=[(-2.619,.498),(-2.246,.833),(-1.59,.977),(-.787,1.05),
           (.017,1.058),(.85,1.014),(1.556,.867),(2.338,.598),(3.088,.031)]
    rows=[]
    for x,w in cross:
        off=.037*x*x
        rows.append([(x,-w,1.017+off),(x,-w*.932,.66+off),(x,-w*.661,.071+off),
                     (x,w*.661,.071+off),(x,w*.932,.66+off),(x,w,1.017+off)])
    loft(rows,'cobalt',True,.048)
    deck=[]
    for x,w in cross:
        z=1.063+.037*x*x
        deck.append([(x,-w,z),(x,-w,z-.102),(x,w,z-.102),(x,w,z)])
    loft(deck,'cedar',True)
    for side in (-1,1):
        for z,offset,r,m in [(.487,.858,.076,'roof'),(1.043,1,.086,'brass'),(1.482,1,.035,'ivory')]:
            edge=[(x,w*side*offset,z+.037*x*x) for x,w in cross]
            for a,b in zip(edge,edge[1:]):
                rod(a,b,r,m,n=12)
                ball(a,r,m)
        for x,w in cross:
            rod((x,w*side,1.05+.037*x*x),(x,w*side,1.488+.037*x*x),.034,'brass')
            ball((x,w*side,1.494+.037*x*x),.053,'gold')
    for x,w in cross[1:-1]:
        z=.739+.037*x*x
        disk((x,-w*.96,z),.141,.089,'window',.021,24,(pi/2,0,0))
        ring((x,-w-.022,z),.146,.036,'brass',(pi/2,0,0),n=24)
    box((-.969,0,1.513),(1.903,1.208,.823),'oak',.09)
    box((-.969,0,1.94),(2.085,1.329,.156),'cream',.066)
    window(-.976,-.608,1.559,1.33,.381,False)
    disk((0,0,4.267),.112,6.428,'cedar')
    for z in (2.453,4.234,6.843,7.374):
        disk((0,0,z),.146,.098,'brass')
    ball((0,0,7.56),.142,'gold')
    sail(-1,2.198,4.178,2.384,'roof')
    sail(1,2.403,4.428,2.027,'cream')
    loft([[(0,0,7.291),(0,0,6.791)],[(-.582,.119,7.295),(-.581,.117,6.897)],
          [(-1.195,-.093,7.165),(-1.196,-.092,7.099)]],'ruby')
    catenary((0,0,6.931),(-2.588,-.207,1.679),.326,9,'beam',.021)
    catenary((0,0,6.822),(3.078,.018,1.661),.246,9,'beam',.021)
    lantern(1.527,-.228,1.223,1.107)
    ring((-1.821,-1.06,1.245),.276,.084,'ruby',(pi/2,0,0))
    for angle in (0,pi/2,pi,3*pi/2):
        ball((-1.821+.272*cos(angle),-1.063,1.245+.272*sin(angle)),.095,'ivory')

def harbor():
    with group(0,1.17):
        ground(4.852,2.026,'pine',skip=[(-4,-2,-.667)])
        woods([(-4.031,.041,2.205,0),(-3.211,.89,3.483,4),(-2.327,1.126,4.032,1),
               (-1.304,1.051,3.617,0),(.998,1.181,3.872,6),(2.281,.939,4.518,0),
               (3.321,.563,3.335,5),(4.122,.14,2.731,1),(4.027,-.639,1.661,3)])
        with group(-2.166,-.147,.634,16,1.119):
            cottage_body()
        lantern(3.104,-1.151,.662,1.083)
        fence([(1.611,-1.528),(2.569,-1.422),(3.609,-1.019)],rope=True)
    pier(-3.087,-1.306,-10,4.185,1.636)
    lantern(-4.163,-2.899,.817,1.145)
    lantern(-3.556,.513,.817,1.067)
    crate(-3.121,-1.56,.724,.697,0)
    crate(-3.24,-2.326,.718,.51,21)
    with group(.776,-2.257,.046,7,1.067):
        boat()
def chair(x,y,z,a,m,s=1):
    with group(x,y,z,a,s):
        for side in (-1,1):
            for end in (-1,1):
                box((side*.491,end*.389,.333),(.118,.135,.729),'oak',.031,(.083*end,0,0))
            box((side*.496,-.032,.779),(.173,1.212,.119),'honey',.039)
            box((side*.496,-.012,.437),(.134,1.024,.14),'cedar')
        for j in range(5):
            x=(j-2)*.192
            h=1.062-.042*(j-2)**2
            box((x,.496,.47+h*.448),(.186,.129,h),'cedar',.052,(-.209,0,0))
        box((0,.592,.94),(1.012,.143,.139),'oak')
        box((0,-.024,.47),(.981,.961,.152),'cedar',.042)
        box((0,-.036,.609),(.89,.894,.196),m,.092)
        box((0,.268,.953),(.842,.23,.632),m,.11,(-.241,0,0))
        for side in (-1,1):
            ball((side*.233,.131,.963),.034,'brass')

def flame(x,y,z,s,h,bend,m):
    rows=[]
    for r,f,offset in [(.485,0,0),(.909,.143,.024),(1,.322,-.081),
                       (.774,.536,-.151),(.531,.715,-.084),(.344,.846,.164),
                       (.156,.943,.512),(.015,1,1)]:
        rows.append([(x+offset*bend+cos(i*TAU/20)*s*r,y+sin(i*TAU/20)*s*r,z+f*h) for i in range(20)])
    loft(rows,m,True,.013)

def bonfire():
    ground(4.893,3.427,'pine')
    woods([(x, y+.712, h*.93, kind, .284) for x,y,h,kind in [(-4.126,.466,3.143,0),(-3.932,1.364,3.687,5),(-3.157,1.907,4.898,1),
           (-2.171,2.375,4.092,0),(-1.451,2.713,5.299,3),(-.297,2.823,4.696,1),
           (.767,2.629,5.347,0),(2.102,2.433,4.312,4),(2.752,2.013,5.124,1),
           (3.52,1.268,4.17,0),(4.083,.544,3.367,3),(-4.269,-.593,1.827,3),(4.312,-.467,2.067,5)]])
    disk((0,0,.647),3.773,.086,"cedar",.033,60,scale=(1,.776,1))
    for j in range(12):
        ring((0,0,.68),3.721-j*.258,.018,"oak",n=64,scale=(1,.776,1))
    for side in (-1,1):
        pole=(side*3.863,.246,4.736)
        rod((pole[0],pole[1],.637),pole,.088,'cedar',.071)
        disk(pole,.149,.18,'brass')
        star(pole[0],pole[1],5.078,.328,'amber')
        catenary(pole,(0,2.081,5.641),.989,10,'beam',.025)
        catenary((pole[0],pole[1],4.372),(0,1.721,4.642),.681,9,'beam',.023)
        catenary((pole[0],pole[1],4.684),(side*4.189,-1.812,1.664),.291,6)
        rod((side*4.189,-1.812,.291),(side*4.189,-1.812,1.701),.083,'cedar')
        lantern(side*4.189,-1.812,1.684,.871)
        lamp((side*2,1.02,3.684),44,'ffab54')
    rod((0,2.081,.633),(0,2.081,5.716),.087,'cedar',.056)
    rod((0,2.081,4.618),(0,1.721,4.642),.069,'brass')
    star(0,2.081,5.941,.457,'glow')
    for x,y,a,m in [(-2.961,.366,76,'brick'),(-1.252,1.562,32,'teal'),
                    (1.256,1.562,-32,'berry'),(2.961,.366,-76,'lemon'),
                    (-2.329,-1.482,129,'lemon'),(2.329,-1.482,-129,'teal')]:
        chair(x,y,.689,a,m,1.189)
    chair(0,-2.277,.683,180,'brick',.981)
    with group(0,-.083,.699):
        disk((0,0,.061),1.153,.131,'slate')
        for j in range(15):
            a=j*TAU/15
            ball((1.096*cos(a),1.096*sin(a),.171),(.314,.261,.248),pick(['steel','basalt','flint','stone']),2,(0,0,a+pi/2))
        disk((0,0,.151),.997,.17,'fire')
        for j in range(8):
            a=j*TAU/8
            p=(.868*cos(a),.868*sin(a),.374)
            q=(-.274*cos(a),-.274*sin(a),.934)
            rod(p,q,.153,'bark')
            rod((p[0]*1.025,p[1]*1.025,p[2]-.047),p,.114,'cedar')
        flame(0,.018,.715,.562,2.173,.379,'fire')
        flame(-.507,.093,.567,.324,1.522,-.214,'flame')
        flame(.49,.049,.553,.391,1.73,.268,'fire')
        flame(-.204,-.397,.614,.366,1.751,-.326,'flame')
        flame(.302,-.402,.526,.336,1.169,.233,'flame')
        flame(.02,-.581,.531,.258,1.072,-.113,'glow')
        lamp((0,-.233,1.533),89,'ff7725',.79)
        lamp((0,.476,1.633),84,'ff792e',.816)
        for j in range(23):
            x,y,z=R(-.79,.87),R(-.424,.418),R(2.04,3.482)
            r=R(.018,.046)
            ball((x,y,z),(r,r,r*1.62),pick(['amber','light','fire']))
    lantern(-1.379,-2.363,.687,1.154,17)
    lantern(1.379,-2.363,.687,1.154,17)
    for side in (-1,1):
        bush(side*3.53,-1.507,.649,.453,'rose' if side==1 else 'fir')
        bush(side*2.153,-2.352,.617,.37,'mint')
        lantern(side*2.331,1.398,.689,1.073)
        bush(side*.946,-2.931,.626,.312,'brick')
        lantern(side*3.626,-.588,.672,1.043)

def glasshouse():
    ground()
    woods([(-3.84,.75,3.38,4),(-2.84,1.32,4.2,0),(-2.03,1.98,4.83,1),(-.43,2.15,3.62,5),
           (.715,2.21,4.85,3),(1.79,2.06,4.11,1),(3.29,.986,3.873,4),
           (4.02,.32,2.256,0),(-4.12,-.717,2.4,6),(3.773,-.992,2.02,5)])
    with group(-.111,.039,.64,19):
        box((0,0,.197),(5.065,3.164,.392),'oak',.107)
        box((0,0,.392),(5.166,3.211,.116),'brass')
        for side in (-1,1):
            for j in range(5):
                x=side*(1.37+.52*(j%2))
                y=-.893+.461*j
                h=R(.77,1.52)
                flowerpot(x,y,.456,h,pick(['rose','ivory','lemon']))
            tree(side*.786,.883,2.388,3,.433)
            lamp((side*1.489,-.466,1.875),52,'ffab51')
            lamp((side*1.194,.622,2.748),32,'afe783')
        for a,w,depth,num in [(0,4.86,2.944,6),(180,4.86,2.944,6),(90,2.944,4.86,4),(-90,2.944,4.86,4)]:
            with group(a=a):
                yy=-depth/2
                box((0,yy,1.65),(w,.028,2.423),'glass',0)
                for j in range(num+1):
                    x=w*(j/num-.5)
                    box((x,yy,1.625),(.102,.109,2.47),'patina')
                    box((x,yy-.052,1.634),(.038,.038,2.41),'gold')
                    box((x,yy,2.642),(.163,.162,.282),'brass')
                for h in (.536,2.116,2.739):
                    box((0,yy,h),(w+.122,.123,.096),'brass' if h==2.116 else 'patina')
                for j in range(num):
                    x=w*((j+.5)/num-.5)
                    box((x,yy-.048,2.41),(.376,.059,.376),'brass',.021,(0,pi/4,0))
                    box((x,yy-.092,2.41),(.265,.044,.265),'teal',.017,(0,pi/4,0))
                if a==0:
                    for side in (-1,1):
                        x=side*.397
                        box((x,yy-.066,1.286),(.756,.156,1.69),'pine')
                        window(x,yy-.169,1.431,.474,.922,False)
                        ball((.133*side,yy-.212,1.099),.065,'gold')
                    box((0,yy-.188,.175),(1.845,.683,.341),'stone')
                    box((0,yy-.541,.102),(2.029,.484,.221),'flint')
                    lamp((0,yy-.612,1.342),22)
        for side in (-1,1):
            rise=1.232
            slope=atan2(rise,1.611)
            box((0,side*.806,3.39),(5.034,2.039,.036),'glass',0,(-side*slope,0,0))
            for j in range(7):
                x=(j-3)*.81
                rod((x,side*1.622,2.769),(x,0,4.015),.067,'patina',n=16)
                rod((x,side*1.633,2.845),(x,0,4.091),.034,'brass')
            for x in (-2.43,2.43):
                for j in range(1,5):
                    y=side*1.624*j/5
                    rod((x,y,2.752),(x,y,4.007-1.246*j/5),.041,'patina')
            for f in (0,.5,1):
                y=side*1.622*f
                h=4.021-1.246*f
                rod((-2.557,y,h),(2.557,y,h),.048 if f==.5 else .096,'brass',n=16)
            ball((side*2.54,0,4.066),.138,'gold')
        disk((0,0,4.008),.692,.174,'patina')
        disk((0,0,4.373),.468,.676,'amber',.041,12)
        for j in range(8):
            a=j*pi/4
            disk((.504*cos(a),.504*sin(a),4.398),.048,.721,'patina',.015,10)
        cone((0,0,4.98),.75,.105,.641,'patina')
        ring((0,0,4.696),.707,.052,'brass')
        ball((0,0,5.355),.143,'gold')
        rod((0,0,5.356),(0,0,5.82),.043,'brass',.016)
        for side in (-1,1):
            catenary((side*2.433,-1.655,2.833),(0,-1.691,2.932),.361,7)
    for i,(x,y) in enumerate([(-2.7,-1.668),(-1.98,-1.998),(-1.35,-2.275),(-.67,-2.41),(2.177,-1.728),(2.97,-1.402)]):
        flowerpot(x,y,.64,R(.676,1.057),['ivory','rose','lemon'][i%3])
    lantern(.158,-2.661,.698)
    lantern(1.87,-2.234,.696)
    path((.982,-1.931),(1.28,-2.843),3)
    fence([(-4.049,-1.201),(-3.01,-1.9),(-2.22,-2.319)])

def clockface(x,y,z,r=.5):
    with group(x,y,z,scale=r):
        disk((0,0,0),1,.212,'beam',.076,48,(pi/2,0,0))
        disk((0,-.11,0),.873,.082,'amber',.034,48,(pi/2,0,0))
        ring((0,-.167,0),.92,.068,'brass',(pi/2,0,0))
        for j in range(12):
            angle=j*pi/6
            box((.718*sin(angle),-.175,.718*cos(angle)),(.063,.073,.132),'ink',.017,(0,angle,0))
        ball((0,-.209,0),.092,'beam')
        rod((0,-.205,0),(-.44,-.205,.558),.046,'beam')
        rod((0,-.211,0),(.428,-.211,.216),.051,'beam')

table={'lighthouse':beacon,'greenhouse':glasshouse,'rail':railway,'atelier':studio,'observatory':observatory,'cottage':cottage,'harbor':harbor,'fire':bonfire}
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for name in args or table:
    render(name)
