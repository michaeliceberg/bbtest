'use client'

// Превью гардероба без аккаунта: кошелёк и покупки только в этом окне.
import { Wardrobe } from '@/components/wardrobe'
import { WardrobeLink } from '@/components/wardrobe-link'

export default function Page() {
    return (
        <div className="min-h-screen bg-[#151F23] pt-[58px]">
            <Wardrobe preview avatar="/api/avatar/w_g-3_c-apron-1_e-broom-3_b-wheat-2" owned={['apron-1', 'broom-3', 'wheat-2', 'pizza', 'pizza-tower', 'windows', 'giant-bubble']} points={900} gems={80} />
            {/* карточка входа со страницы аккаунта */}
            <div className="mx-auto max-w-md px-3 pb-40"><WardrobeLink /></div>
        </div>
    )
}
