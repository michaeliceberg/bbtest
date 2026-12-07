// Макет сюрприза и зала славы без входа в аккаунт (?view=hall — зал). Код и имена выдуманные.
import { PizzaHall } from '@/components/pizza-hall'
import { PizzaSurprise } from '@/components/pizza-surprise'

export default function TestPizzaLegend({ searchParams }: { searchParams: { view?: string } }) {
    if (searchParams.view === 'hall') {
        return (
            <div className="min-h-screen bg-[#161F23] pt-6">
                <PizzaHall slices={5} max={8} my={{ code: 'TEST123456', validUntil: '2027-12-01' }}
                    cards={[{ id: 0, number: 1, name: 'Тестовый ученик', avatar: '/api/avatar/test', wonAt: '2026-12-07', photoStatus: 'none', photoVersion: 0, mine: true }]} />
            </div>
        )
    }
    return <PizzaSurprise demo number={1} name="Тест" code="TEST123456" validUntil="2027-12-01" />
}
