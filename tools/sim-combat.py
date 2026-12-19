#!/usr/bin/env python3
"""Rough combat balance table for fixed monster levels (reads the same numbers as scene.js).
Kip attack = base * (1 + .09*(lv-1)); basic Cup 21 per .68 s; Double 24x2/3 s; Bounce 30/5 s; Mocha 47/8 s.
Uptime 70 %, no gear/ranks/talents. Run: python3 tools/sim-combat.py [boss_hp_multiplier]"""
import sys
M=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
dps=21/.68+48/3+30/5+47/8
print("lv  mon_hp  hits_to_kill  elite_hits | boss(lv,hp,secs)")
bosses={8:3600,26:7500,34:9100,44:11000}
for lv in (1,5,10,20,30,40,42,50):
    f=1+.09*(lv-1); hp=40+14*lv; hit=21*f
    row=f"{lv:2d} {hp:7d} {hp/hit:12.1f} {hp*2.6/(hit*.91):10.1f} |"
    if lv in bosses:
        b=bosses[lv]*M; row+=f" Lv{lv} {b:.0f} {b/(dps*.7*f*100/115):.0f}s"
    print(row)
for lv,b in bosses.items():
    if lv not in (1,5,10,20,30,40,42,50):
        f=1+.09*(lv-1); print(f"boss Lv{lv} hp {b*M:.0f}: {b*M/(dps*.7*f*100/115):.0f}s (uptime 70%, no gear)")
