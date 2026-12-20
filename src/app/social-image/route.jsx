import { ImageResponse } from 'next/og'
import sharp from 'sharp'
import { profile } from '@/data/profile'
import Mark from '@/components/layout/Mark'

export const dynamic = 'force-static'
export async function GET() {
  const headshot = await sharp(process.cwd() + '/public' + profile.portraits.social).resize(560,630,{position:'top'}).png().toBuffer()
  return new ImageResponse(
    <div style={{display:'flex', width:'100%', height:'100%', background:'#09090b', color:'white'}}>
      <div style={{display:'flex',flexDirection:'column',justifyContent:'space-between',width:640,padding:64}}>
        <Mark width={96}/>
        <div style={{display:'flex',flexDirection:'column'}}>
          <div style={{fontSize:86,letterSpacing:-4,fontWeight:700}}>{profile.name}</div>
          <div style={{fontSize:27,color:'#ff5166'}}>{profile.motto.join(' ')}</div>
        </div>
        <div style={{fontSize:23}}>{profile.identity}</div>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires an inline image. */}
      <img width={560} height={630} alt="" src={'data:image/png;base64,'+headshot.toString('base64')}/>
    </div>, {width:1200,height:630}
  )
}
