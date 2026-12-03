'use client'

// Превью гардероба без аккаунта: кошелёк и покупки только в этом окне.
import { Wardrobe } from '@/components/wardrobe'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#151F23] pt-[58px]">
            <Wardrobe preview avatar="/api/avatar/w_g-3_c-apron-1_e-broom-3_b-wheat-2" owned={['apron-1', 'broom-3', 'wheat-2']} points={900} gems={80} />
        </div>
    )
}
