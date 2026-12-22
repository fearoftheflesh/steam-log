from datetime import datetime, timezone
import json
import urllib.request as net
query="""query { Page(perPage: 4) { mediaList(userName:"deflower",status:CURRENT,sort:UPDATED_TIME_DESC) { progress media { type title { romaji } } } } }"""
req=net.Request("https://graphql.anilist.co",json.dumps({"query":query}).encode(),{"Content-Type":"application/json","User-Agent":"NickMediaLog/1.0","Accept":"application/json"})
with net.urlopen(req,timeout=25) as response:
    entries=json.load(response)["data"]["Page"]["mediaList"]


import os, urllib.request as net, xml.etree.ElementTree as ET
from PIL import Image, ImageDraw, ImageFont
with net.urlopen("https://steamcommunity.com/profiles/76561198386265661/?xml=1",timeout=30) as response:
    root=ET.parse(response)
games=root.findall(".//mostPlayedGame")[:3]
if not games: raise ValueError("No public Steam activity. Keeping previous image.")
font=ImageFont.truetype("consola.ttf" if os.name=="nt" else "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf",26)
rows=[]
for entry in entries:
    media=entry["media"]
    rows.append((media["title"]["romaji"],("Ep. " if media["type"]=="ANIME" else "Ch. ")+str(entry["progress"])))
steam=[(g.findtext("gameName"),g.findtext("hoursOnRecord")+" h total" if g.findtext("hoursOnRecord") else "") for g in games]
sections=[("Watch/Read: Now","deflower / AniList",rows or [("No current entries","")]),("Games: Recent","Nick / Steam",steam)]
im=Image.new("RGB",(800,sum(78+60*len(items) for _,_,items in sections)+44),"#000000")
d=ImageDraw.Draw(im)
y=12
for heading,account,items in sections:
    d.rectangle((12,y,787,y+52),"#6726a6")
    d.text((28,y+26),heading,font=font,anchor="lm",fill="#ffffff")
    d.text((770,y+26),account,font=font,anchor="rm",fill="#f3e5ff")
    y+=62
    for name,detail in items:
        limit=max(5,44-len(detail))
        if len(name)>limit: name=name[:limit-1]+"…"
        d.text((30,y+26),name,font=font,anchor="lm",fill="#f7efff")
        d.text((770,y+26),detail,font=font,anchor="rm",fill="#cf9aff")
        d.line((28,y+55,770,y+55),"#823ac4")
        y+=60
    y+=16
stamp = datetime.now(tz=timezone.utc).strftime("Last updated: %Y-%m-%d %H:%M UTC")
d.text((770, im.height-25), stamp, font=font.font_variant(size=21), anchor="rm", fill="#cf9aff")
im.save("log.png")


with open("activity.json", "w", encoding="utf-8") as out:
    json.dump({"time": datetime.now(timezone.utc).isoformat(), "rows": rows}, out)
