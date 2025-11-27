import { useEffect, useMemo, useState } from 'react'
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts'

type PricePoint = {
  time: string
  price: number
}

// Базовые mock-данные
const baseData: PricePoint[] = [
  { time: '16:15', price: 15010 },
  { time: '16:20', price: 15005 },
  { time: '16:25', price: 15020 },
  { time: '16:30', price: 15035 },
  { time: '16:35', price: 15025 },
  { time: '16:40', price: 15040 },
  { time: '16:45', price: 15055 },
  { time: '16:50', price: 15048 },
  { time: '16:55', price: 15060 },
  { time: '17:00', price: 15069.12 },
]

const formatPrice = (value: number) => value.toFixed(2)

// Форматирование цены: основная часть и десятичная отдельно
const formatPriceWithDecimal = (value: number) => {
  const formatted = value.toFixed(2)
  const parts = formatted.split('.')
  const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return {
    integer: integerPart,
    decimal: `.${parts[1]}`,
  }
}

// Кастомный Tooltip для отображения цены справа и горизонтальной линии
const CustomTooltip = ({ active, payload, coordinate, viewBox }: any) => {
  if (active && payload && payload.length && coordinate && coordinate.y !== undefined) {
    const price = payload[0].value as number
    const formattedPrice = formatPrice(price)
    
    // Получаем ширину графика из viewBox или coordinate
    const chartWidth = viewBox?.width || coordinate.xAxis?.width || 1000
    
    // Позиционируем tooltip справа от графика
    const xPosition = coordinate.xAxis?.width || chartWidth
    
    return (
      <g>
        {/* Горизонтальная линия через весь график */}
        <line
          x1={0}
          y1={coordinate.y}
          x2={chartWidth}
          y2={coordinate.y}
          stroke="#2ed573"
          strokeWidth={1}
          strokeDasharray="4 4"
          opacity={0.6}
        />
        {/* Текст с ценой справа */}
        <foreignObject
          x={xPosition - 60}
          y={coordinate.y - 10}
          width={60}
          height={20}
        >
          <div className="chart-tooltip">
            {formattedPrice}
          </div>
        </foreignObject>
      </g>
    )
  }
  return null
}

export const PriceChart = () => {
  const [data, setData] = useState<PricePoint[]>(baseData)
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  // Имитация real-time обновления цен
  useEffect(() => {
    const intervalId = setInterval(() => {
      setData((current) => {
        const last = current[current.length - 1]
        if (!last) return current

        const drift = (Math.random() - 0.5) * 4 // плавные колебания
        const nextPrice = Number((last.price + drift).toFixed(2))

        const nextTimeIndex = current.length + 1
        const nextLabel = `${17 + Math.floor(nextTimeIndex / 6)}:${String(
          (nextTimeIndex * 5) % 60,
        ).padStart(2, '0')}`

        const nextPoint: PricePoint = {
          time: nextLabel,
          price: nextPrice,
        }

        const updated = [...current, nextPoint]

        // Храним последние 30 точек для плавной анимации
        const sliced = updated.slice(-30)
        
        // Если активный индекс выходит за границы, сбрасываем его
        if (activeIndex !== null && activeIndex >= sliced.length) {
          setActiveIndex(null)
        }
        
        return sliced
      })
    }, 1500)

    return () => clearInterval(intervalId)
  }, [activeIndex])

  const latestPrice = data[data.length - 1]?.price ?? baseData[baseData.length - 1].price
  const performance = useMemo(() => {
    const first = data[0]?.price ?? latestPrice
    const diff = latestPrice - first
    const pct = (diff / first) * 100
    return {
      diff,
      pct,
      sign: diff >= 0 ? '+' : '−',
    }
  }, [data, latestPrice])

  // Вычисление диапазона цен для Y-axis
  const priceRange = useMemo(() => {
    const prices = data.map((d) => d.price)
    const min = Math.min(...prices)
    const max = Math.max(...prices)
    const range = max - min
    const padding = range * 0.1 // 10% padding
    return {
      min: Math.floor(min - padding),
      max: Math.ceil(max + padding),
    }
  }, [data])

  // Генерация тиков для Y-axis с адаптивным шагом
  const yAxisTicks = useMemo(() => {
    const range = priceRange.max - priceRange.min
    const targetTicks = 5 // желаемое количество тиков
    const rawStep = range / targetTicks
    
    // Округляем шаг до числа (10, 20 и т.д.)
    const magnitude = Math.pow(10, Math.floor(Math.log10(rawStep)))
    const normalized = rawStep / magnitude
    let step: number
    if (normalized <= 1) step = magnitude
    else if (normalized <= 2) step = 2 * magnitude
    else if (normalized <= 5) step = 5 * magnitude
    else step = 10 * magnitude
    
    // Начинаем с округленного значения
    const start = Math.floor(priceRange.min / step) * step
    const ticks: number[] = []
    for (let i = start; i <= priceRange.max; i += step) {
      if (i >= priceRange.min) {
        ticks.push(i)
      }
    }
    return ticks
  }, [priceRange])

  const totalValue = latestPrice * 7.54
  const formattedValue = formatPriceWithDecimal(totalValue)

  return (
    <div className="chart-card">
      <div className="chart-card__header">
        <div>
          <div className="chart-card__value">
            <span className="chart-card__value-integer">{formattedValue.integer}</span>
            <span className="chart-card__value-decimal">{formattedValue.decimal}</span>
          </div>
          <div
            className={`chart-card__change ${
              performance.diff >= 0 ? 'chart-card__change--positive' : 'chart-card__change--negative'
            }`}
          >
            {performance.sign}
            {performance.pct.toFixed(1).replace('.', ',')}%
          </div>
        </div>

        <div className="chart-card__price-tag">
          <span>{formatPrice(latestPrice)}</span>
        </div>
      </div>

      <div className="chart-card__body">
        <div className="chart-card__midline" />
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={data}
            margin={{ top: 16, right: 40, bottom: 8, left: 0 }}
            onMouseMove={(state) => {
              if (state?.activeTooltipIndex !== undefined && typeof state.activeTooltipIndex === 'number') {
                setActiveIndex(state.activeTooltipIndex)
              }
            }}
            onMouseLeave={() => setActiveIndex(null)}
          >
            <XAxis dataKey="time" hide />
            <YAxis
              domain={[priceRange.min, priceRange.max]}
              orientation="right"
              ticks={yAxisTicks}
              tickFormatter={(value) => formatPrice(value)}
              tick={{ fill: '#868686', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={50}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={false}
            />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#ffb451"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#2ed573', stroke: '#2ed573', strokeWidth: 2 }}
            />
            {/* Горизонтальная линия на уровне текущей цены - после Line, чтобы быть поверх */}
            {activeIndex !== null && data[activeIndex] && (
              <ReferenceLine
                key={`hline-${activeIndex}-${data[activeIndex].price}`}
                y={data[activeIndex].price}
                stroke="#2ed573"
                strokeWidth={1}
                strokeDasharray="4 4"
                opacity={0.6}
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default PriceChart