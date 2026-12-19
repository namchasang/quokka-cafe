# WO-4: the three Brick Town group bosses (contract 11d). Run: /opt/bvenv/bin/python tools/blender/bosses.py [platycrab|goanna|strider] [previews 1]
# -> assets/monsters/<id>.glb (one rig, one mesh, vertex colours, materials Body + Glow, shared clip names of contract section 8)
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from boss_lib import *
import bpy
R = lambda d: math.radians(d)
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'monsters')
NAMES = ['idle','walk','run','attack1','attack2','attack3','heavy','telegraph','hit','knockback','defeat']
Z3 = (0,0,0)

def hit_clips(arm, body, back=.35):
    """hit / knockback / defeat common to a body bone (recoil along +Y = backwards)"""
    clip(arm,'hit',10,{body:[(0,Z3,None),(3,(-back*.5,0,R(6)),L(0,.25,0)),(10,Z3,None)]},False)
    clip(arm,'knockback',26,{body:[(0,Z3,None),(5,(-back,0,R(10)),L(0,1.1,.1)),(16,(-back*.6,0,R(4)),L(0,1.4,0)),(26,Z3,L(0,.6,0))]},False)

# ------------------------------------------------------------------ Coral-Shell Platycrab (Salt Lake)
def platycrab():
    reset()
    CORAL,CORAL2,CREAM,SALT,BILL,DARK = 0xe2705c,0xf29a78,0xf3dfc2,0xfff1ec,0x7d5d4a,0x3a2a30
    bone('root',None,(0,0,0),.3); bone('body','root',(0,0,.9),.4); bone('head','body',(0,-1.2,1.05),.3)
    for s,n in ((-1,'L'),(1,'R')):
        bone('claw'+n,'body',(s*1.55,-1.0,1.0),.3); bone('jaw'+n,'claw'+n,(s*2.35,-1.75,1.05),.2)
        for i,y in enumerate((-.55,.1,.75)): bone('leg%s%d'%(n,i+1),'body',(s*1.25,y,.85),.3)
    # shell + belly
    ell((0,.05,1.2),(1.85,1.5,.82),'body',CORAL,seg=16,rings=10); ell((0,.05,.8),(1.6,1.3,.42),'body',CREAM,seg=14,rings=8)
    for i,(x,y) in enumerate([(-1,-.6),(0,-.8),(1,-.6),(-1.2,.2),(0,.1),(1.2,.2),(-.8,.9),(.8,.9),(0,.95)]):
        cone((x,y,1.7-abs(x)*.12),(x*1.25,y*1.2,2.35-abs(x)*.15+(i%3)*.12),.2,'body',CORAL2 if i%2 else CORAL,verts=6)
    for i,(x,y,h) in enumerate([(-.5,.4,1.0),(.45,.55,1.25),(.1,-.1,.8),(-.9,-.1,.7),(.95,-.2,.75)]):
        cone((x,y,1.95),(x*1.1,y*1.1,1.95+h),.13,'body',SALT,verts=5,glow=(i==1))
    # bill (the "platy" part) + eye stalks
    ell((0,-1.75,.9),(.55,.78,.13),'head',BILL,seg=12,rings=6); ell((0,-2.4,.88),(.42,.18,.1),'head',BILL,seg=10,rings=6)
    for s in (-1,1):
        ell((s*.2,-2.3,.95),(.05,.05,.03),'head',DARK,seg=6,rings=4)
        tube((s*.5,-1.3,1.45),(s*.55,-1.7,2.0),.07,.06,'head',CORAL2); ell((s*.55,-1.72,2.08),(.2,.2,.2),'head',0xffffff,seg=10,rings=7); ell((s*.55,-1.9,2.09),(.1,.08,.1),'head',DARK,seg=8,rings=6)
    for s,n in ((-1,'L'),(1,'R')):
        tube((s*1.45,-.9,1.0),(s*2.15,-1.5,1.05),.24,.2,'claw'+n,CORAL); ell((s*1.45,-.9,1.0),(.3,.3,.3),'claw'+n,CORAL2,seg=10,rings=7)
        ell((s*2.45,-1.95,1.05),(.8,.95,.5),'claw'+n,CORAL,seg=14,rings=9)                    # big pincer palm
        cone((s*2.2,-2.6,1.3),(s*2.05,-3.7,1.3),.3,'claw'+n,CREAM,verts=6)                       # fixed finger
        cone((s*2.75,-2.6,.85),(s*2.7,-3.6,.9),.26,'jaw'+n,CREAM,verts=6)                       # moving finger
        for k in range(3): cone((s*2.45,-1.6-k*.35,1.4),(s*2.5,-1.6-k*.35,1.75),.1,'claw'+n,SALT,verts=5)
        for i,y in enumerate((-.55,.1,.75)):
            hip=(s*1.25,y,.85); knee=(s*2.15,y-.15+i*.1,1.15); foot=(s*2.65,y-.3+i*.2,0.05)
            tube(hip,knee,.15,.12,'leg%s%d'%(n,i+1),CORAL); tube(knee,foot,.12,.05,'leg%s%d'%(n,i+1),CORAL2); ell(knee,(.17,.17,.17),'leg%s%d'%(n,i+1),CORAL,seg=8,rings=6)
    arm,mesh,tris = build('platycrab')
    clip(arm,'idle',48,{'body':W(48,lambda a:((math.sin(a)*R(1.2),0,0),L(0,0,math.sin(a)*.05))),
        'clawL':W(48,lambda a:(0,math.sin(a)*R(5),math.sin(a)*R(3))),'clawR':W(48,lambda a:(0,-math.sin(a)*R(5),-math.sin(a)*R(3))),
        'head':W(48,lambda a:(math.sin(a)*R(2),math.sin(a*2)*R(4),0)),'jawL':W(48,lambda a:(0,0,max(0,math.sin(a*2))*R(8))),'jawR':W(48,lambda a:(0,0,-max(0,math.sin(a*2))*R(8)))})
    def scuttle(n,amp,lift):
        t={'body':W(n,lambda a:((0,0,math.sin(a)*R(2.5)),L(math.sin(a)*.12,0,abs(math.sin(a*2))*.07))),'head':W(n,lambda a:(0,math.sin(a)*R(3),0))}
        for s,nm in ((-1,'L'),(1,'R')):
            for i in range(3):
                ph=i*2.1+(0 if s<0 else math.pi)
                t['leg%s%d'%(nm,i+1)]=W(n,lambda a,ph=ph,s=s:((0,math.sin(a+ph)*amp,s*max(0,math.cos(a+ph))*lift),None))
        return t
    clip(arm,'walk',24,scuttle(24,R(14),R(18))); clip(arm,'run',16,scuttle(16,R(22),R(26)))
    # telegraph: crouch, claws wide and up, jaws open, salt crystals shiver (body shake)
    clip(arm,'telegraph',30,{'body':[(0,Z3,None),(12,(R(-6),0,0),L(0,0,-.2)),(30,(R(-8),0,0),L(0,0,-.22))],
        'clawL':[(0,Z3,None),(12,(R(-40),R(25),R(-30)),L(-.2,0,.3)),(30,(R(-45),R(28),R(-34)),L(-.2,0,.35))],
        'clawR':[(0,Z3,None),(12,(R(-40),R(-25),R(30)),L(.2,0,.3)),(30,(R(-45),R(-28),R(34)),L(.2,0,.35))],
        'jawL':[(0,Z3,None),(12,(0,0,R(35)),None),(30,(0,0,R(38)),None)],'jawR':[(0,Z3,None),(12,(0,0,R(-35)),None),(30,(0,0,R(-38)),None)]},False)
    clip(arm,'attack1',20,{'body':[(0,Z3,None),(6,(0,R(18),0),None),(11,(R(6),R(-22),0),L(0,-.25,0)),(20,Z3,None)],
        'clawR':[(0,Z3,None),(6,(R(-25),R(40),R(-20)),L(.3,0,.2)),(11,(R(15),R(-70),R(10)),L(-.5,-.3,0)),(20,Z3,None)],
        'jawR':[(0,Z3,None),(6,(0,0,R(-40)),None),(11,(0,0,R(-5)),None),(20,Z3,None)]},False)
    clip(arm,'attack2',18,{'body':[(0,Z3,None),(6,(0,R(-18),0),None),(11,(R(6),R(22),0),L(0,-.25,0)),(18,Z3,None)],
        'clawL':[(0,Z3,None),(6,(R(-25),R(-40),R(20)),L(-.3,0,.2)),(11,(R(15),R(70),R(-10)),L(.5,-.3,0)),(18,Z3,None)],
        'jawL':[(0,Z3,None),(6,(0,0,R(40)),None),(11,(0,0,R(5)),None),(18,Z3,None)]},False)
    clip(arm,'attack3',34,{'body':[(0,Z3,None),(8,(R(-5),0,0),L(0,.1,-.1)),(16,(R(8),0,0),L(0,-.4,0)),(34,Z3,None)],
        'clawL':[(0,Z3,None),(8,(R(-20),R(25),0),None),(16,(R(10),R(-25),0),L(.5,-.5,0)),(34,Z3,None)],'clawR':[(0,Z3,None),(8,(R(-20),R(-25),0),None),(16,(R(10),R(25),0),L(-.5,-.5,0)),(34,Z3,None)],
        'jawL':[(0,Z3,None),(5,(0,0,R(40)),None),(9,(0,0,R(2)),None),(13,(0,0,R(40)),None),(17,(0,0,R(2)),None),(34,Z3,None)],
        'jawR':[(0,Z3,None),(5,(0,0,R(-40)),None),(9,(0,0,R(-2)),None),(13,(0,0,R(-40)),None),(17,(0,0,R(-2)),None),(34,Z3,None)]},False)
    # heavy: rear up, slam both claws (shockwave on the contact frame, f 22)
    clip(arm,'heavy',44,{'body':[(0,Z3,None),(16,(R(-22),0,0),L(0,.5,.2)),(22,(R(14),0,0),L(0,-.8,-.25)),(44,Z3,None)],
        'clawL':[(0,Z3,None),(16,(R(-70),R(20),R(-20)),L(-.2,.1,.4)),(22,(R(40),0,0),L(.1,-.5,-.3)),(44,Z3,None)],'clawR':[(0,Z3,None),(16,(R(-70),R(-20),R(20)),L(.2,.1,.4)),(22,(R(40),0,0),L(-.1,-.5,-.3)),(44,Z3,None)],
        'jawL':[(0,Z3,None),(16,(0,0,R(45)),None),(22,(0,0,0),None),(44,Z3,None)],'jawR':[(0,Z3,None),(16,(0,0,R(-45)),None),(22,(0,0,0),None),(44,Z3,None)]},False)
    clip(arm,'special_salt_burst',60,{'body':W(60,lambda a:((0,math.sin(a*6)*R(4),0),L(0,0,.35+math.sin(a*3)*.05)),12)[:] ,
        'clawL':[(0,Z3,None),(15,(R(-60),R(25),R(-30)),L(-.2,0,.5)),(60,Z3,None)],'clawR':[(0,Z3,None),(15,(R(-60),R(-25),R(30)),L(.2,0,.5)),(60,Z3,None)]},False)
    hit_clips(arm,'body')
    # defeat: shell sinks, legs fold, claws drop, tips onto its side and stays down
    t={'body':[(0,Z3,None),(14,(R(6),0,R(18)),L(0,-.1,-.35)),(34,(R(8),0,R(52)),L(.2,0,-.62)),(48,(R(8),0,R(58)),L(.2,0,-.66))],
       'clawL':[(0,Z3,None),(20,(R(30),R(15),R(15)),L(0,0,-.3)),(48,(R(45),R(25),R(20)),L(0,0,-.5))],'clawR':[(0,Z3,None),(20,(R(30),R(-15),R(-15)),L(0,0,-.3)),(48,(R(45),R(-25),R(-20)),L(0,0,-.5))]}
    for s,nm in ((-1,'L'),(1,'R')):
        for i in range(3): t['leg%s%d'%(nm,i+1)]=[(0,Z3,None),(34,(0,R(8)*(i-1),s*R(50)+R(8)),None),(48,(0,R(8)*(i-1),s*R(58)),None)]
    clip(arm,'defeat',48,t,False)
    return arm,mesh,tris

# ------------------------------------------------------------------ Ironbark Goanna-Fiend (Old Diggings)
def goanna():
    reset()
    BARK,BARK2,PLATE,BELLY,EMBER,TOOTH,DARK = 0x6e553a,0x55402b,0x8a6c4a,0xc2a77a,0xff8a2a,0xf0e8d0,0x2a1e18
    bone('root',None,(0,0,0),.3); bone('body','root',(0,0,1.15),.4); bone('neck','body',(0,-1.45,1.3),.3); bone('head','neck',(0,-2.15,1.3),.3); bone('jaw','head',(0,-2.45,1.15),.2)
    bone('tail1','body',(0,1.55,1.1),.4); bone('tail2','tail1',(0,2.85,1.05),.4); bone('tail3','tail2',(0,4.1,1.0),.4)
    for s,n in ((-1,'L'),(1,'R')):
        bone('legF'+n,'body',(s*.95,-1.0,1.0),.3); bone('legB'+n,'body',(s*.95,1.0,1.0),.3)
    ell((0,0,1.2),(.95,1.85,.78),'body',BARK,seg=16,rings=10); ell((0,-.05,.85),(.8,1.7,.45),'body',BELLY,seg=12,rings=8)
    for r in range(8):
        y=-1.3+r*.37
        for s in (-1,1): box((s*.36,y,1.85-abs(r-3.5)*.04),(.3,.34,.14),'body',PLATE if r%2 else BARK2,rot=(0,s*.35,0))
        box((0,y,1.98-abs(r-3.5)*.03),(.28,.32,.16),'body',PLATE)
        ell((0,y+.03,1.9),(.13,.1,.04),'body',EMBER,seg=6,rings=4,glow=True)       # ember cracks between the plates
    ell((0,-1.7,1.32),(.55,.8,.5),'neck',BARK,seg=12,rings=8)
    ell((0,-2.45,1.35),(.55,.75,.42),'head',BARK,seg=14,rings=9); ell((0,-3.0,1.3),(.34,.55,.26),'head',BARK2,seg=10,rings=7)
    for s in (-1,1):
        ell((s*.32,-2.5,1.62),(.15,.15,.15),'head',EMBER,seg=8,rings=6,glow=True); ell((s*.32,-2.62,1.62),(.05,.1,.08),'head',DARK,seg=6,rings=4)
        cone((s*.3,-2.3,1.75),(s*.4,-2.0,2.25),.1,'head',PLATE,verts=5)                  # brow horns
        cone((s*.12,-3.5,1.4),(s*.12,-3.6,1.5),.04,'head',DARK,verts=4)
    ell((0,-2.95,1.0),(.3,.65,.14),'jaw',BELLY,seg=10,rings=6)
    for i in range(5):
        for s in (-1,1):
            cone((s*.26,-2.65-i*.17,1.15),(s*.26,-2.65-i*.17,1.4),.045,'head',TOOTH,verts=4); cone((s*.22,-2.65-i*.17,1.1),(s*.22,-2.65-i*.17,.88),.04,'jaw',TOOTH,verts=4)
    for k,(a,b,r1,r2) in enumerate([((0,1.55,1.1),(0,2.9,1.05),.62,.36),((0,2.85,1.05),(0,4.15,1.0),.4,.22),((0,4.1,1.0),(0,5.4,.95),.25,.06)]):
        bn='tail%d'%(k+1); tube(a,b,r1,r2,bn,BARK); ell(a,(r1,r1,r1*.9),bn,BARK2,seg=8,rings=6)
        for j in range(3): cone((a[0],a[1]+.15+j*.4,a[2]+r1*.8),(a[0],a[1]+.3+j*.4,a[2]+r1*.8+.3-k*.05),.12-k*.02,bn,PLATE,verts=5)
    cone((0,5.3,.98),(0,5.9,.95),.1,'tail3',EMBER,verts=6,glow=True)
    for s,n in ((-1,'L'),(1,'R')):
        for fb,y in (('F',-1.0),('B',1.0)):
            bn='leg'+fb+n; hip=(s*.95,y,1.0); knee=(s*1.5,y+(-.2 if fb=='F' else .25),.65); foot=(s*1.65,y+(-.55 if fb=='F' else .15),.08)
            ell(hip,(.38,.45,.42),bn,BARK2,seg=8,rings=6); tube(hip,knee,.26,.2,bn,BARK); tube(knee,foot,.2,.13,bn,BARK2); ell((foot[0],foot[1]-.2,.1),(.28,.42,.1),bn,BARK,seg=8,rings=6)
            for c in (-1,0,1): cone((foot[0]+c*.12,foot[1]-.55,.1),(foot[0]+c*.14,foot[1]-.82,.08),.06,bn,TOOTH,verts=4)
    arm,mesh,tris = build('goanna')
    def gait(n,amp):
        t={'body':W(n,lambda a:((0,math.sin(a)*R(4),math.sin(a)*R(1.5)),L(0,0,abs(math.sin(a))*.06))),'neck':W(n,lambda a:(0,-math.sin(a)*R(5),0)),
           'tail1':W(n,lambda a:(0,-math.sin(a)*R(14),0)),'tail2':W(n,lambda a:(0,-math.sin(a-.8)*R(20),0)),'tail3':W(n,lambda a:(0,-math.sin(a-1.6)*R(26),0))}
        for key,ph in (('legFL',0),('legBR',0),('legFR',math.pi),('legBL',math.pi)):
            t[key]=W(n,lambda a,ph=ph:((math.sin(a+ph)*amp,0,0),L(0,0,max(0,math.cos(a+ph))*.12)))
        return t
    clip(arm,'idle',54,{'body':W(54,lambda a:((math.sin(a)*R(.8),0,0),L(0,0,math.sin(a)*.04))),'neck':W(54,lambda a:(math.sin(a+1)*R(2),math.sin(a*.5)*R(5),0)),
        'jaw':W(54,lambda a:(max(0,math.sin(a*2))*R(5),0,0)),'tail1':W(54,lambda a:(0,math.sin(a)*R(9),0)),'tail2':W(54,lambda a:(0,math.sin(a-.8)*R(12),0)),'tail3':W(54,lambda a:(0,math.sin(a-1.6)*R(15),0))})
    clip(arm,'walk',30,gait(30,R(22))); clip(arm,'run',18,gait(18,R(34)))
    clip(arm,'telegraph',30,{'body':[(0,Z3,None),(12,(R(-6),0,0),L(0,.15,-.25)),(30,(R(-7),0,0),L(0,.15,-.28))],'neck':[(0,Z3,None),(12,(R(-26),0,0),None),(30,(R(-30),0,0),None)],
        'head':[(0,Z3,None),(12,(R(-12),0,0),None),(30,(R(-14),0,0),None)],'jaw':[(0,Z3,None),(12,(R(32),0,0),None),(30,(R(36),0,0),None)],
        'tail1':[(0,Z3,None),(12,(R(-12),0,0),None),(30,(R(-14),0,0),None)]},False)
    clip(arm,'attack1',20,{'body':[(0,Z3,None),(7,(R(-3),0,0),L(0,.2,0)),(11,(R(5),0,0),L(0,-.8,0)),(20,Z3,None)],'neck':[(0,Z3,None),(7,(R(-18),0,0),None),(11,(R(16),0,0),None),(20,Z3,None)],
        'jaw':[(0,Z3,None),(7,(R(40),0,0),None),(11,(R(-3),0,0),None),(14,(R(28),0,0),None),(20,Z3,None)]},False)
    clip(arm,'attack2',20,{'body':[(0,Z3,None),(7,(0,R(-14),0),None),(12,(R(4),R(18),0),L(0,-.35,0)),(20,Z3,None)],'legFR':[(0,Z3,None),(7,(R(-55),0,R(-10)),L(.1,-.3,.45)),(12,(R(30),0,R(8)),L(-.2,-.6,-.1)),(20,Z3,None)],
        'neck':[(0,Z3,None),(12,(0,R(14),0),None),(20,Z3,None)]},False)
    clip(arm,'attack3',30,{'body':[(0,Z3,None),(10,(0,R(14),0),None),(16,(0,R(-22),0),None),(30,Z3,None)],'tail1':[(0,Z3,None),(10,(0,R(-55),0),None),(16,(0,R(60),0),None),(30,Z3,None)],
        'tail2':[(0,Z3,None),(10,(0,R(-50),0),None),(16,(0,R(60),0),None),(30,Z3,None)],'tail3':[(0,Z3,None),(10,(0,R(-60),0),None),(16,(0,R(75),0),None),(30,Z3,None)]},False)
    clip(arm,'heavy',46,{'body':[(0,Z3,None),(18,(R(-26),0,0),L(0,.5,.35)),(24,(R(18),0,0),L(0,-.9,-.3)),(46,Z3,None)],'neck':[(0,Z3,None),(18,(R(-24),0,0),None),(24,(R(30),0,0),None),(46,Z3,None)],
        'jaw':[(0,Z3,None),(18,(R(46),0,0),None),(24,(R(-2),0,0),None),(46,Z3,None)],'legFL':[(0,Z3,None),(18,(R(-40),0,0),L(0,0,.5)),(24,(R(20),0,0),None),(46,Z3,None)],'legFR':[(0,Z3,None),(18,(R(-40),0,0),L(0,0,.5)),(24,(R(20),0,0),None),(46,Z3,None)],
        'tail1':[(0,Z3,None),(18,(R(20),0,0),None),(24,(R(-10),0,0),None),(46,Z3,None)]},False)
    clip(arm,'special_ember_spit',40,{'body':[(0,Z3,None),(14,(R(-8),0,0),L(0,.2,-.1)),(22,(R(4),0,0),L(0,-.3,0)),(40,Z3,None)],'neck':[(0,Z3,None),(14,(R(-32),0,0),None),(22,(R(10),0,0),None),(40,Z3,None)],
        'jaw':[(0,Z3,None),(14,(R(50),0,0),None),(30,(R(50),0,0),None),(40,Z3,None)]},False)
    hit_clips(arm,'body')
    t={'body':[(0,Z3,None),(12,(R(5),0,R(10)),L(0,0,-.3)),(36,(R(8),0,R(78)),L(.3,0,-.85)),(50,(R(8),0,R(84)),L(.3,0,-.9))],'neck':[(0,Z3,None),(30,(R(18),R(20),0),None),(50,(R(24),R(26),0),None)],'jaw':[(0,Z3,None),(30,(R(20),0,0),None),(50,(R(24),0,0),None)],
       'tail1':[(0,Z3,None),(36,(0,R(20),0),None),(50,(0,R(24),0),None)]}
    for key in ('legFL','legFR','legBL','legBR'): t[key]=[(0,Z3,None),(36,(R(10),0,R(-30) if key[-1]=='L' else R(30)),None),(50,(R(12),0,R(-34) if key[-1]=='L' else R(34)),None)]
    clip(arm,'defeat',50,t,False)
    return arm,mesh,tris

# ------------------------------------------------------------------ Spinifex Thorny-Strider (Wildflower Plains)
def strider():
    reset()
    BODY,BODY2,SPIN,SPIN2,THORN,EYE,DARK = 0xb09a55,0x8d7a40,0xd9c460,0x8fa03e,0xe9dcb0,0xff5a3a,0x2c2418
    bone('root',None,(0,0,0),.3); bone('body','root',(0,0,3.35),.4); bone('neck','body',(0,-1.0,3.65),.4); bone('head','neck',(0,-1.55,4.35),.3); bone('beak','head',(0,-1.95,4.2),.2)
    bone('tuft','body',(0,.3,3.9),.4); bone('tail','body',(0,1.2,3.4),.4)
    for s,n in ((-1,'L'),(1,'R')):
        for fb,y in (('F',-.7),('B',.8)):
            bone('hip'+fb+n,'body',(s*.75,y,3.2),.3); bone('shin'+fb+n,'hip'+fb+n,(s*1.5,y+(-.35 if fb=='F' else .35),1.9),.3)
    ell((0,.1,3.45),(.85,1.35,.75),'body',BODY,seg=14,rings=9); ell((0,0,3.15),(.7,1.15,.45),'body',BODY2,seg=10,rings=6)
    for i in range(26):                                                       # spinifex tuft: dense spiky grass crown on the back
        a=i*2.399; r=.15+(i%6)*.07; x=math.cos(a)*r*1.1; y=.25+math.sin(a)*r*2.2
        cone((x*.5,y*.5+.05,3.95),(x*2.2,y*2.0,4.9+(i%5)*.18),.1,'tuft',SPIN if i%2 else SPIN2,verts=4)
    ell((0,.3,3.95),(.5,.8,.25),'tuft',SPIN2,seg=8,rings=6)
    tube((0,-.8,3.55),(0,-1.4,4.4),.3,.2,'neck',BODY); ell((0,-1.0,3.65),(.34,.34,.34),'neck',BODY2,seg=8,rings=6)
    ell((0,-1.7,4.45),(.3,.5,.26),'head',BODY,seg=12,rings=8); tube((0,-2.0,4.35),(0,-2.9,4.15),.18,.03,'beak',THORN)
    for s in (-1,1):
        ell((s*.25,-1.75,4.6),(.11,.11,.11),'head',EYE,seg=8,rings=6,glow=True)
        for k in range(3): cone((s*.22,-1.5+k*.28,4.62+k*.05),(s*.55,-1.4+k*.3,5.05+k*.1),.07,'head',THORN,verts=4)
    tube((0,1.0,3.5),(0,2.4,3.0),.3,.06,'tail',BODY); 
    for k in range(5): cone((0,1.3+k*.28,3.5-k*.1),(0,1.4+k*.3,3.9-k*.05),.08,'tail',THORN,verts=4)
    for s,n in ((-1,'L'),(1,'R')):
        for fb,y in (('F',-.7),('B',.8)):
            hip=(s*.75,y,3.2); knee=(s*1.5,y+(-.35 if fb=='F' else .35),1.9); foot=(s*1.75,y+(-.6 if fb=='F' else .6),.05)
            tube(hip,knee,.17,.12,'hip'+fb+n,BODY); ell(hip,(.28,.28,.28),'hip'+fb+n,BODY2,seg=8,rings=6)
            ell(knee,(.2,.2,.2),'shin'+fb+n,BODY2,seg=8,rings=6); tube(knee,foot,.12,.05,'shin'+fb+n,BODY2); ell((foot[0],foot[1]-.15,.08),(.22,.34,.08),'shin'+fb+n,BODY,seg=8,rings=5)
            for k in range(3): 
                f=.25+k*.2; p=(knee[0]+(foot[0]-knee[0])*f, knee[1]+(foot[1]-knee[1])*f, knee[2]+(foot[2]-knee[2])*f)
                cone(p,(p[0]+s*.3,p[1],p[2]+.12),.05,'shin'+fb+n,THORN,verts=4)
    arm,mesh,tris = build('strider')
    def stride(n,amp):
        t={'body':W(n,lambda a:((math.sin(a)*R(2),0,math.sin(a*2)*R(2)),L(0,0,abs(math.sin(a))*.12))),'neck':W(n,lambda a:(math.sin(a*2)*R(5),0,0)),'tuft':W(n,lambda a:(0,0,math.sin(a-.5)*R(8)))}
        for key,ph in (('F',0),('B',math.pi)):
            for s,nm in ((-1,'L'),(1,'R')):
                p=ph+(0 if nm=='L' else math.pi)
                t['hip'+key+nm]=W(n,lambda a,p=p:((math.sin(a+p)*amp,0,0),None)); t['shin'+key+nm]=W(n,lambda a,p=p:((max(0,-math.sin(a+p))*amp*1.8,0,0),None))
        return t
    clip(arm,'idle',60,{'body':W(60,lambda a:((0,0,math.sin(a)*R(1.5)),L(0,0,math.sin(a)*.05))),'neck':W(60,lambda a:(math.sin(a+1)*R(4),math.sin(a*.5)*R(8),0)),'head':W(60,lambda a:(0,math.sin(a*.5+1)*R(10),0)),
        'tuft':W(60,lambda a:(math.sin(a)*R(3),0,math.sin(a*2)*R(4))),'tail':W(60,lambda a:(0,math.sin(a)*R(10),0))})
    clip(arm,'walk',32,stride(32,R(16))); clip(arm,'run',20,stride(20,R(26)))
    clip(arm,'telegraph',30,{'body':[(0,Z3,None),(14,(R(8),0,0),L(0,-.1,-.6)),(30,(R(9),0,0),L(0,-.1,-.65))],'neck':[(0,Z3,None),(14,(R(-20),0,0),None),(30,(R(-24),0,0),None)],
        'tuft':[(0,Z3,None),(14,(R(-25),0,0),L(0,0,.3)),(30,(R(-28),0,0),L(0,0,.35))],'tail':[(0,Z3,None),(14,(R(-30),0,0),None),(30,(R(-34),0,0),None)]},False)
    clip(arm,'attack1',18,{'neck':[(0,Z3,None),(6,(R(-22),0,0),None),(10,(R(38),0,0),L(0,-.8,-.2)),(18,Z3,None)],'head':[(0,Z3,None),(10,(R(10),0,0),None),(18,Z3,None)],'body':[(0,Z3,None),(10,(R(6),0,0),L(0,-.35,-.1)),(18,Z3,None)]},False)
    clip(arm,'attack2',22,{'hipFR':[(0,Z3,None),(8,(R(-70),0,R(-12)),L(0,-.3,.4)),(13,(R(36),0,R(6)),L(0,-1.0,-.2)),(22,Z3,None)],'shinFR':[(0,Z3,None),(8,(R(50),0,0),None),(13,(R(-12),0,0),None),(22,Z3,None)],'body':[(0,Z3,None),(13,(R(5),R(10),0),L(0,-.3,0)),(22,Z3,None)]},False)
    clip(arm,'attack3',28,{'tuft':[(0,Z3,None),(8,(R(-30),0,0),L(0,0,.25)),(14,(R(25),0,0),L(0,0,-.1)),(28,Z3,None)],'tail':[(0,Z3,None),(8,(0,R(-50),0),None),(14,(0,R(55),0),None),(28,Z3,None)],'body':[(0,Z3,None),(10,(0,R(-12),0),None),(15,(0,R(14),0),None),(28,Z3,None)]},False)
    t={'body':[(0,Z3,None),(18,(R(-24),0,0),L(0,.9,.2)),(25,(R(16),0,0),L(0,-1.0,-.5)),(48,Z3,None)],'neck':[(0,Z3,None),(18,(R(10),0,0),None),(25,(R(14),0,0),None),(48,Z3,None)],'tuft':[(0,Z3,None),(18,(R(-20),0,0),None),(25,(R(30),0,0),None),(48,Z3,None)]}
    for s,nm in ((-1,'L'),(1,'R')):
        t['hipF'+nm]=[(0,Z3,None),(18,(R(-60),0,s*R(8)),L(0,0,.7)),(25,(R(20),0,0),L(0,-.4,-.6)),(48,Z3,None)]; t['shinF'+nm]=[(0,Z3,None),(18,(R(40),0,0),None),(25,(R(-6),0,0),None),(48,Z3,None)]
    clip(arm,'heavy',48,t,False)
    clip(arm,'special_thorn_volley',40,{'tuft':W(40,lambda a:((math.sin(a*4)*R(14),0,math.sin(a*3)*R(8)),L(0,0,.3)),10),'body':[(0,Z3,None),(12,(R(-8),0,0),L(0,0,-.3)),(40,Z3,None)],'neck':[(0,Z3,None),(12,(R(-26),0,0),None),(40,Z3,None)]},False)
    hit_clips(arm,'body')
    t={'body':[(0,Z3,None),(14,(R(-6),0,R(8)),L(0,0,-.8)),(40,(R(-10),0,R(70)),L(.2,0,-2.7)),(54,(R(-10),0,R(76)),L(.2,0,-2.85))],'neck':[(0,Z3,None),(30,(R(22),R(18),0),None),(54,(R(28),R(22),0),None)],'tuft':[(0,Z3,None),(40,(0,0,R(10)),None),(54,(0,0,R(14)),None)]}
    for key in [k for k in BONES if k.startswith('hip')]: t[key]=[(0,Z3,None),(34,(R(-12)*(1 if 'F' in key else -1),0,(-1 if key[-1]=='L' else 1)*R(22)),None),(54,(R(-14),0,(-1 if key[-1]=='L' else 1)*R(30)),None)]
    for key in [k for k in BONES if k.startswith('shin')]: t[key]=[(0,Z3,None),(34,(R(60),0,0),None),(54,(R(80),0,0),None)]
    clip(arm,'defeat',54,t,False)
    return arm,mesh,tris

MAKERS = {'platycrab':platycrab,'goanna':goanna,'strider':strider}
FILES = {'platycrab':'platycrab','goanna':'goanna-fiend','strider':'thorny-strider'}
if __name__ == '__main__':
    which = sys.argv[1:2] or list(MAKERS)
    for k in which:
        arm, mesh, tris = MAKERS[k]()
        os.makedirs(OUT, exist_ok=True)
        path = os.path.abspath(os.path.join(OUT, FILES[k] + '.glb'))
        export(arm, mesh, path)
        print(k, 'tris', tris, 'clips', sorted(ACTS), 'kB', os.path.getsize(path)//1024)
