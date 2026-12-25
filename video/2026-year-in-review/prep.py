import subprocess,os,shutil,glob
O='/tmp/yir/clips'; shutil.rmtree(O,ignore_errors=True); os.makedirs(O); F='/tmp/yir/foot/'
def clip(n,src,ss,d,vf):
    os.makedirs(f'{O}/{n}'); subprocess.run(['ffmpeg','-v','error','-ss',str(ss),'-t',str(d),'-i',F+src+'.mp4','-an','-vf',vf+',fps=30','-q:v','3',f'{O}/{n}/%04d.jpg'],check=True)
def rec(n,src,vf):
    os.makedirs(f'{O}/{n}'); subprocess.run(['ffmpeg','-v','error','-framerate','30','-i',f'/tmp/yir/rec/{src}/%04d.jpg','-vf',vf,'-q:v','3',f'{O}/{n}/%04d.jpg'],check=True)
rec('ditto','ditto','crop=1600:580:0:0,scale=1400:-2'); rec('themes','themes','scale=1200:-2')
clip('feed','a6eec26e',9,9,'crop=700:900:240:40'); clip('blobbi','L_ditto_sq',31,4,'crop=1026:690:27:330')
clip('knight','034ba8a8',0,9.5,'crop=720:1480:0:60,scale=500:-2'); clip('gm','cdee6f63',1.2,5.5,'crop=1080:2060:0:180,scale=500:-2')
clip('badge','900ca7ef',12.3,7,'crop=592:398:0:0')
clip('sail','01354f3f',13,7,'scale=1280:-2'); clip('wave','01354f3f',57,10,'scale=1280:-2')
clip('call','01354f3f',31,4.4,'crop=826:525:51:97'); clip('colors','01354f3f',35.2,4,'crop=832:525:403:97')
rec('agora','agora','scale=1200:-2'); clip('agoraphone','L_agora_scr',27,10.5,'crop=1080:2200:0:170,scale=500:-2')
clip('din','L_din3',0,17.7,'scale=1500:-2')
rec('relay','relay','scale=1920:-2'); rec('shake','shakespeare','scale=1200:-2')
clip('tr1','e95c4829',7,5,'crop=1440:1080:240:0,scale=800:-2'); clip('tr2','e95c4829',44,8,'crop=1440:1080:240:0,scale=800:-2')
rec('trmap','treasures','scale=900:-2'); rec('polaroids','polaroids','scale=900:-2'); rec('surveil','surveil','scale=900:-2'); rec('rangerstar','rangerstar','scale=900:-2')
clip('birds','809ec0fd',0,4,'crop=720:1370:0:110,scale=450:-2'); clip('lief','4020df6c',84,8,'scale=900:-2'); clip('oota','35b23014',40,8,'scale=900:-2')
clip('espy','78dcdd50',0,8,'crop=1080:2100:0:120,scale=450:-2'); clip('mario','03382f5d',5,9,'crop=560:420:80:480')
for d in sorted(glob.glob(O+'/*')): print(os.path.basename(d),len(os.listdir(d)),end=' | ')
S='/tmp/yir/still'; shutil.rmtree(S,ignore_errors=True); os.makedirs(S)
def im(a,b,vf): subprocess.run(['ffmpeg','-v','error','-y','-i',a,'-vf',vf,'-frames:v','1','-q:v','3',f'{S}/{b}.jpg'],check=True)
for i in (0,2,3,5,6,7,8): im(f'/tmp/yir/camp/{i:02d}.img',f'camp{i}','scale=900:600:force_original_aspect_ratio=increase,crop=900:600')
P='/home/din/Projects/.worktrees/soapbox-network-yir/public/assets/'
im(P+'media-kit/forbes-bitcoin-crisis-coverage.png','forbes','scale=1100:-2')
skip={'sol','stashstr','clawchat','seedmon','floral-cipher','cartridgeqr'}
for f in glob.glob('/tmp/yir/wall/*.jpg'):
    n=os.path.basename(f)[:-4]
    if n not in skip: im(f,'w_'+n,'scale=640:-2')
im('/tmp/yir/live/bookstr.jpg','bookstr','scale=900:-2')
print('\nstills',len(os.listdir(S)))
